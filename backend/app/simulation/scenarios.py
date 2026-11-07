"""
Emergency Scenario Simulator.
Implements the 12 industrial disaster and fault injection scenarios:
1. Methane leakage
2. Carbon monoxide accumulation
3. Oxygen deficiency
4. Main ventilation fan failure
5. Auxiliary ventilation failure
6. Tunnel blockage
7. Underground fire
8. Flooding
9. Excessive dust accumulation
10. Multiple simultaneous sensor failures
11. Communication network failure
12. Complete mine evacuation
"""
from datetime import datetime
from typing import Dict, List, Optional, Any


class EmergencyScenarioInstance:
    def __init__(
        self,
        scenario_id: int,
        scenario_type: str,
        target_zone_id: Optional[int],
        severity: float = 1.0,
        duration_sec: int = 300,
        description: str = ""
    ):
        self.scenario_id = scenario_id
        self.scenario_type = scenario_type
        self.target_zone_id = target_zone_id or 1
        self.severity = max(0.1, min(3.0, severity))
        self.duration_sec = duration_sec
        self.remaining_sec = float(duration_sec)
        self.is_active = True
        self.is_paused = False
        self.start_time = datetime.utcnow()
        self.end_time: Optional[datetime] = None
        self.description = description
        self.event_log: List[str] = [f"Scenario {scenario_type} initiated in Zone {self.target_zone_id} at {self.start_time.isoformat()}"]


class ScenarioManager:
    """
    Manages active emergency scenarios and their physical injection into the simulation.
    """
    def __init__(self):
        self.active_scenarios: Dict[int, EmergencyScenarioInstance] = {}
        self.scenario_counter = 1
        self.is_evacuation_active = False

    def trigger_scenario(
        self,
        scenario_type: str,
        target_zone_id: Optional[int] = 1,
        severity: float = 1.0,
        duration_sec: int = 300
    ) -> EmergencyScenarioInstance:
        inst = EmergencyScenarioInstance(
            scenario_id=self.scenario_counter,
            scenario_type=scenario_type,
            target_zone_id=target_zone_id or 1,
            severity=severity,
            duration_sec=duration_sec,
            description=f"Injected {scenario_type} with severity {severity}"
        )
        self.active_scenarios[self.scenario_counter] = inst
        self.scenario_counter += 1

        if scenario_type == "COMPLETE_MINE_EVACUATION":
            self.is_evacuation_active = True

        return inst

    def stop_scenario(self, scenario_id: int) -> bool:
        if scenario_id in self.active_scenarios:
            inst = self.active_scenarios[scenario_id]
            inst.is_active = False
            inst.end_time = datetime.utcnow()
            inst.event_log.append(f"Scenario terminated by user at {inst.end_time.isoformat()}")
            if inst.scenario_type == "COMPLETE_MINE_EVACUATION":
                self.is_evacuation_active = False
            del self.active_scenarios[scenario_id]
            return True
        return False

    def reset_all(self):
        self.active_scenarios.clear()
        self.is_evacuation_active = False

    def apply_scenarios(self, env_engine, vent_network, sensor_suite, dt: float):
        """
        Applies effects of all active scenarios to the physics engine, ventilation, and sensors.
        """
        # First reset transient modifiers on zones and equipment
        for state in env_engine.states.values():
            state.ch4_leak_rate = 0.0
            state.fire_intensity = 0.0
            state.o2_displacement = 0.0
            state.dust_generation_rate = 0.0
            state.water_inflow_surge = 0.0
        
        vent_network.blocked_tunnels.clear()

        expired = []
        for sid, sc in self.active_scenarios.items():
            if not sc.is_active or sc.is_paused:
                continue

            sc.remaining_sec -= dt
            if sc.remaining_sec <= 0:
                expired.append(sid)
                continue

            zid = sc.target_zone_id
            st = sc.scenario_type
            sev = sc.severity

            # 1. Methane leakage
            if st == "METHANE_LEAKAGE":
                if zid in env_engine.states:
                    env_engine.states[zid].ch4_leak_rate = 3.5 * sev

            # 2. Carbon monoxide accumulation
            elif st == "CO_ACCUMULATION":
                if zid in env_engine.states:
                    env_engine.states[zid].fire_intensity = 0.35 * sev  # smoldering oxidation

            # 3. Oxygen deficiency
            elif st == "OXYGEN_DEFICIENCY":
                if zid in env_engine.states:
                    env_engine.states[zid].o2_displacement = 0.45 * sev

            # 4. Main fan failure
            elif st == "MAIN_FAN_FAILURE":
                vent_network.fans["VF-01"].set_control(is_running=False, fault="MOTOR_BURNOUT")

            # 5. Auxiliary fan failure
            elif st == "AUX_FAN_FAILURE":
                fan_key = "AF-01" if zid == 1 else "AF-02"
                if fan_key in vent_network.fans:
                    vent_network.fans[fan_key].set_control(is_running=False, fault="BLADE_FAILURE")

            # 6. Tunnel blockage
            elif st == "TUNNEL_BLOCKAGE":
                # Block corresponding zone intake drift
                tunnel_map = {1: "T-10", 2: "T-11", 3: "T-06", 4: "T-09", 5: "T-07", 6: "T-14"}
                t_code = tunnel_map.get(zid, "T-10")
                vent_network.blocked_tunnels.add(t_code)

            # 7. Underground fire
            elif st == "UNDERGROUND_FIRE":
                if zid in env_engine.states:
                    env_engine.states[zid].fire_intensity = 0.9 * sev
                    env_engine.states[zid].dust_generation_rate = 6.0 * sev  # smoke particulate

            # 8. Flooding
            elif st == "FLOODING":
                target = zid if zid == 4 else 4  # Default sump zone 4
                if target in env_engine.states:
                    env_engine.states[target].water_inflow_surge = 1.2 * sev

            # 9. Dust accumulation
            elif st == "DUST_ACCUMULATION":
                if zid in env_engine.states:
                    env_engine.states[zid].dust_generation_rate = 8.0 * sev

            # 10. Sensor failures
            elif st == "SENSOR_FAILURES":
                # Inject erratic faults into target zone sensors
                for s in sensor_suite.values():
                    if s.zone_id == zid:
                        s.inject_fault("FAULT", duration_sec=int(sc.remaining_sec))

            # 11. Communication network failure
            elif st == "COMMUNICATION_FAILURE":
                for s in sensor_suite.values():
                    if s.zone_id == zid or sev >= 1.5:
                        s.inject_fault("DISCONNECTED", duration_sec=int(sc.remaining_sec))

            # 12. Complete evacuation
            elif st == "COMPLETE_MINE_EVACUATION":
                self.is_evacuation_active = True

        for exp_id in expired:
            self.stop_scenario(exp_id)
