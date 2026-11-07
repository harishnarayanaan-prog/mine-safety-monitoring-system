"""
Master Simulation State & Centralized Safety Monitoring Engine.
Orchestrates environment, sensors, ventilation, workers, scenarios, safety alerts, and WebSocket broadcasting.
"""
import random
import time
from datetime import datetime
from typing import Dict, List, Optional, Any, Set
from app.simulation.mine_model import MINE_ZONES, MINE_NODES, MINE_BRANCHES
from app.simulation.ventilation import VentilationNetwork
from app.simulation.environmental_engine import EnvironmentalSimulationEngine
from app.simulation.sensors import create_default_sensor_suite, SensorSimulator
from app.simulation.workers import create_default_worker_roster, WorkerSimulator
from app.simulation.scenarios import ScenarioManager
from app.simulation.evacuation import MinePathfinder
from app.controllers.ventilation_controller import VentilationController


class AlertItem:
    def __init__(
        self,
        alert_id: int,
        alert_code: str,
        zone_id: Optional[int],
        sensor_id: Optional[int],
        parameter: str,
        current_val: float,
        threshold_val: float,
        severity: str,
        description: str,
        recommended_action: str
    ):
        self.id = alert_id
        self.alert_code = alert_code
        self.timestamp = datetime.utcnow()
        self.zone_id = zone_id
        self.sensor_id = sensor_id
        self.parameter = parameter
        self.current_value = round(current_val, 2)
        self.threshold_value = round(threshold_val, 2)
        self.severity = severity
        self.description = description
        self.recommended_action = recommended_action
        self.is_acknowledged = False
        self.acknowledged_at = None
        self.is_resolved = False
        self.resolved_at = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "alert_code": self.alert_code,
            "timestamp": self.timestamp.isoformat(),
            "zone_id": self.zone_id,
            "sensor_id": self.sensor_id,
            "parameter": self.parameter,
            "current_value": self.current_value,
            "threshold_value": self.threshold_value,
            "severity": self.severity,
            "description": self.description,
            "recommended_action": self.recommended_action,
            "is_acknowledged": self.is_acknowledged,
            "acknowledged_at": self.acknowledged_at.isoformat() if self.acknowledged_at else None,
            "is_resolved": self.is_resolved,
            "resolved_at": self.resolved_at.isoformat() if self.resolved_at else None,
        }


class SimulationState:
    """
    Central real-time state container.
    """
    def __init__(self):
        self.is_running: bool = True
        self.speed_multiplier: float = 1.0
        self.total_ticks: int = 0
        self.sim_time: float = 0.0

        # Subsystems
        self.vent_network = VentilationNetwork()
        self.env_engine = EnvironmentalSimulationEngine(self.vent_network)
        self.sensors = create_default_sensor_suite()
        self.workers = create_default_worker_roster()
        self.scenarios = ScenarioManager()
        self.pathfinder = MinePathfinder()
        self.controller = VentilationController(self.vent_network)

        # Alerts and Safety Tracking
        self.alerts: Dict[int, AlertItem] = {}
        self.alert_counter = 1
        self.alert_history: List[AlertItem] = []
        self.overall_safety_index: float = 98.5

        # Recent time-series telemetry buffer for fast chart rendering
        self.telemetry_history: List[Dict[str, Any]] = []

        # Latest tick snapshot
        self.latest_zone_results: Dict[int, Dict[str, float]] = {}
        self.latest_sensor_results: Dict[int, Dict[str, Any]] = {}

    def set_speed(self, mult: float):
        self.speed_multiplier = max(0.1, min(10.0, mult))

    def reset_simulation(self):
        self.total_ticks = 0
        self.sim_time = 0.0
        self.vent_network = VentilationNetwork()
        self.env_engine = EnvironmentalSimulationEngine(self.vent_network)
        self.sensors = create_default_sensor_suite()
        self.workers = create_default_worker_roster()
        self.scenarios.reset_all()
        self.controller = VentilationController(self.vent_network)
        self.alerts.clear()
        self.telemetry_history.clear()
        self.overall_safety_index = 98.5

    def tick(self, base_dt: float = 1.0) -> Dict[str, Any]:
        """
        Executes one atomic simulation step.
        """
        if not self.is_running:
            return self.get_summary_packet()

        dt = base_dt * self.speed_multiplier
        self.total_ticks += 1
        self.sim_time += dt

        # 1. Apply scenarios to environment, fans, dampers, and sensors
        self.scenarios.apply_scenarios(self.env_engine, self.vent_network, self.sensors, dt)

        # 2. Integrate environmental physics
        zone_results = self.env_engine.step(dt)
        self.latest_zone_results = zone_results

        # 3. Step sensors with realistic noise/lag/drift
        sensor_results = {}
        zone_worst_alert: Dict[int, str] = {zid: "NORMAL" for zid in MINE_ZONES}

        for sid, sensor in self.sensors.items():
            zid = sensor.zone_id
            stype = sensor.sensor_type.lower()
            true_val = zone_results.get(zid, {}).get(stype, 0.0)

            raw, cal, status, alert_lvl = sensor.step(true_val, dt)
            sensor_results[sid] = {
                "id": sid,
                "code": sensor.code,
                "type": sensor.sensor_type,
                "unit": sensor.unit,
                "zone_id": zid,
                "raw_value": raw,
                "calibrated_value": cal,
                "status": status,
                "alert_level": alert_lvl,
                "last_update": datetime.utcnow().isoformat()
            }

            # Update zone hazard tracking
            if self._severity_rank(alert_lvl) > self._severity_rank(zone_worst_alert[zid]):
                zone_worst_alert[zid] = alert_lvl

            # Evaluate alerts
            self._evaluate_sensor_alert(sensor, cal, alert_lvl, zid)

        self.latest_sensor_results = sensor_results

        # 4. Check Evacuation Routing if emergency active
        danger_zones: Set[int] = {
            zid for zid, lvl in zone_worst_alert.items() if lvl in ["CRITICAL", "EMERGENCY"]
        }
        blocked_branches = self.vent_network.blocked_tunnels

        if self.scenarios.is_evacuation_active or len(danger_zones) > 0:
            w_positions = {
                wid: {"pos_x": w.pos_x, "pos_y": w.pos_y, "pos_z": w.pos_z, "name": w.name, "zone_id": w.current_zone_id}
                for wid, w in self.workers.items()
            }
            evac_routes = self.pathfinder.find_evacuation_routes(w_positions, danger_zones, blocked_branches)
            route_map = {r["worker_id"]: r for r in evac_routes}

            for wid, w in self.workers.items():
                if w.movement_status != "EVACUATED":
                    if wid in route_map:
                        r = route_map[wid]
                        if r["is_trapped"]:
                            w.movement_status = "TRAPPED"
                            w.safety_status = "CRITICAL"
                        elif w.movement_status != "EVACUATING":
                            w.set_evacuation_path(r["path"], r["exit_name"])

        # 5. Step workers
        for wid, worker in self.workers.items():
            worker.step(self.scenarios.is_evacuation_active, zone_worst_alert, dt)

        # 6. Run Ventilation Controller (Closed-loop SCADA)
        auto_actions = self.controller.evaluate_and_act(zone_results, list(self.alerts.values()))

        # 7. Compute Overall Safety Index
        self._calculate_safety_index(zone_worst_alert)

        # 8. Record telemetry history point (every 3 ticks)
        if self.total_ticks % 3 == 0:
            z1 = zone_results.get(1, {})
            z6 = zone_results.get(6, {})
            pt = {
                "timestamp": datetime.utcnow().strftime("%H:%M:%S"),
                "ch4_z1": z1.get("ch4", 0.0),
                "co_z1": z1.get("co", 0.0),
                "temp_z1": z1.get("temp", 0.0),
                "ch4_z6": z6.get("ch4", 0.0),
                "co_z6": z6.get("co", 0.0),
                "temp_z6": z6.get("temp", 0.0),
                "airflow_total": self.vent_network.total_mine_airflow,
                "power_kw": self.vent_network.total_power_kw,
                "safety_index": self.overall_safety_index
            }
            self.telemetry_history.append(pt)
            if len(self.telemetry_history) > 120:
                self.telemetry_history.pop(0)

        return self.get_summary_packet()

    def _evaluate_sensor_alert(self, sensor: SensorSimulator, cal_val: float, alert_lvl: str, zone_id: int):
        if alert_lvl in ["INFO", "WARNING", "CRITICAL", "EMERGENCY"]:
            alert_code = f"ALT-{sensor.sensor_type}-Z{zone_id}"
            # Check if active alert already exists
            existing = None
            for a in self.alerts.values():
                if a.alert_code == alert_code and not a.is_resolved:
                    existing = a
                    break

            if existing:
                existing.current_value = round(cal_val, 2)
                existing.severity = alert_lvl
            else:
                desc = f"Zone {zone_id} {sensor.sensor_type} threshold breach: {cal_val:.2f} {sensor.unit}"
                rec = f"Inspect ventilation in Zone {zone_id} and evacuate personnel if level persists."
                new_alert = AlertItem(
                    alert_id=self.alert_counter,
                    alert_code=alert_code,
                    zone_id=zone_id,
                    sensor_id=sensor.sensor_id,
                    parameter=sensor.sensor_type,
                    current_val=cal_val,
                    threshold_val=sensor.min_range if sensor.sensor_type == "O2" else sensor.max_range * 0.4,
                    severity=alert_lvl,
                    description=desc,
                    recommended_action=rec
                )
                self.alerts[self.alert_counter] = new_alert
                self.alert_history.append(new_alert)
                self.alert_counter += 1
                if len(self.alert_history) > 200:
                    self.alert_history.pop(0)

        elif alert_lvl == "NORMAL":
            # Auto-resolve existing active alert if environmental conditions returned to safe
            alert_code = f"ALT-{sensor.sensor_type}-Z{zone_id}"
            for aid, a in list(self.alerts.items()):
                if a.alert_code == alert_code and not a.is_resolved:
                    a.is_resolved = True
                    a.resolved_at = datetime.utcnow()
                    del self.alerts[aid]

    def _calculate_safety_index(self, zone_worst_alert: Dict[int, str]):
        penalty = 0.0
        for lvl in zone_worst_alert.values():
            if lvl == "EMERGENCY": penalty += 35.0
            elif lvl == "CRITICAL": penalty += 20.0
            elif lvl == "WARNING": penalty += 8.0
            elif lvl == "INFO": penalty += 2.0

        # Also factor trapped workers
        trapped_cnt = sum(1 for w in self.workers.values() if w.movement_status == "TRAPPED")
        penalty += trapped_cnt * 25.0

        # Disconnected sensors
        offline_cnt = sum(1 for s in self.sensors.values() if s.communication_status == "OFFLINE")
        penalty += offline_cnt * 1.5

        self.overall_safety_index = round(max(5.0, min(100.0, 100.0 - penalty)), 1)

    def _severity_rank(self, severity: str) -> int:
        order = {"NORMAL": 0, "INFO": 1, "WARNING": 2, "CRITICAL": 3, "EMERGENCY": 4}
        return order.get(severity, 0)

    def get_summary_packet(self) -> Dict[str, Any]:
        """
        Formats a complete real-time JSON packet for API and WebSocket streaming.
        """
        active_alerts_list = [a.to_dict() for a in self.alerts.values() if not a.is_resolved]
        active_scenarios_list = [
            {
                "id": sc.scenario_id,
                "type": sc.scenario_type,
                "target_zone_id": sc.target_zone_id,
                "severity": sc.severity,
                "remaining_sec": round(sc.remaining_sec, 1)
            }
            for sc in self.scenarios.active_scenarios.values()
        ]

        worker_stats = {
            "total": len(self.workers),
            "safe": sum(1 for w in self.workers.values() if w.safety_status == "SAFE"),
            "warning": sum(1 for w in self.workers.values() if w.safety_status == "WARNING"),
            "critical": sum(1 for w in self.workers.values() if w.safety_status == "CRITICAL"),
            "evacuating": sum(1 for w in self.workers.values() if w.movement_status == "EVACUATING"),
            "evacuated": sum(1 for w in self.workers.values() if w.movement_status == "EVACUATED"),
            "trapped": sum(1 for w in self.workers.values() if w.movement_status == "TRAPPED")
        }

        # Format zone summaries
        zones_out = []
        for zid, cfg in MINE_ZONES.items():
            zr = self.latest_zone_results.get(zid, {})
            w_count = sum(1 for w in self.workers.values() if w.current_zone_id == zid and w.movement_status != "EVACUATED")
            z_alerts = sum(1 for a in self.alerts.values() if a.zone_id == zid and not a.is_resolved)
            zones_out.append({
                "id": zid,
                "code": cfg.code,
                "name": cfg.name,
                "description": cfg.description,
                "depth_m": cfg.depth_m,
                "color": cfg.color,
                "center": list(cfg.center),
                "ch4": zr.get("ch4", 0.08),
                "co": zr.get("co", 2.0),
                "co2": zr.get("co2", 0.05),
                "o2": zr.get("o2", 20.9),
                "temp": zr.get("temp", 22.0),
                "humidity": zr.get("humidity", 65.0),
                "airflow": zr.get("airflow", 2.5),
                "pressure": zr.get("pressure", 102.5),
                "dust": zr.get("dust", 1.8),
                "water": zr.get("water", 0.25),
                "worker_count": w_count,
                "active_alerts_count": z_alerts
            })

        # Format equipment summary
        fans_out = [
            {
                "id": f.fan_id,
                "code": f.code,
                "name": f.name,
                "type": f.fan_type,
                "is_running": f.is_running,
                "speed_percent": f.speed_percent,
                "airflow_m3s": round(f.current_airflow_m3s, 1),
                "power_kw": round(f.current_power_kw, 1),
                "status": f.status,
                "fault_type": f.fault_type
            }
            for f in self.vent_network.fans.values()
        ]

        dampers_out = [
            {
                "id": d.damper_id,
                "code": d.code,
                "name": d.name,
                "tunnel_code": d.tunnel_code,
                "opening_percent": d.opening_percent,
                "is_auto": d.is_auto,
                "status": d.status
            }
            for d in self.vent_network.dampers.values()
        ]

        return {
            "timestamp": datetime.utcnow().isoformat(),
            "sim_time": round(self.sim_time, 1),
            "total_ticks": self.total_ticks,
            "is_running": self.is_running,
            "speed_multiplier": self.speed_multiplier,
            "control_mode": self.controller.control_mode,
            "overall_safety_index": self.overall_safety_index,
            "active_alerts_count": len(active_alerts_list),
            "active_scenarios_count": len(active_scenarios_list),
            "total_mine_airflow_m3s": self.vent_network.total_mine_airflow,
            "total_power_kw": self.vent_network.total_power_kw,
            "worker_stats": worker_stats,
            "zones": zones_out,
            "fans": fans_out,
            "dampers": dampers_out,
            "active_alerts": active_alerts_list,
            "active_scenarios": active_scenarios_list,
            "telemetry_recent": self.telemetry_history[-20:] if self.telemetry_history else [],
            "last_controller_reason": self.controller.last_decision_reason
        }


# Singleton simulation instance
SIMULATION = SimulationState()
