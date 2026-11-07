"""
Intelligent Ventilation Aerodynamic Simulation Engine.
Implements Atkinson's law of mine ventilation resistance, fan characteristic curves,
damper opening adjustments, and power consumption estimation.
"""
import math
from typing import Dict, List, Optional, Tuple


class FanSimulator:
    def __init__(
        self,
        fan_id: int,
        code: str,
        name: str,
        fan_type: str,
        max_capacity_m3s: float,
        rated_power_kw: float,
        zone_id: Optional[int] = None,
        speed_percent: float = 75.0,
        is_running: bool = True
    ):
        self.fan_id = fan_id
        self.code = code
        self.name = name
        self.fan_type = fan_type
        self.max_capacity_m3s = max_capacity_m3s
        self.rated_power_kw = rated_power_kw
        self.zone_id = zone_id
        self.speed_percent = speed_percent
        self.is_running = is_running
        self.status = "NORMAL"  # NORMAL, FAULT, TRIPPED, MAINTENANCE
        self.fault_type = "NONE"
        self.current_airflow_m3s = 0.0
        self.current_power_kw = 0.0

    def set_control(self, is_running: Optional[bool] = None, speed: Optional[float] = None, fault: Optional[str] = None):
        if is_running is not None:
            self.is_running = is_running
        if speed is not None:
            self.speed_percent = max(0.0, min(100.0, speed))
        if fault is not None:
            self.fault_type = fault
            if fault in ["TRIPPED", "MOTOR_BURNOUT", "BLADE_FAILURE"]:
                self.status = "FAULT"
                self.is_running = False
            elif fault == "NONE":
                self.status = "NORMAL"

    def compute_performance(self) -> Tuple[float, float]:
        """
        Calculates airflow and power consumption according to fan affinity laws:
        Airflow ~ RPM
        Power ~ RPM^3
        """
        if not self.is_running or self.status == "FAULT":
            self.current_airflow_m3s = 0.0
            self.current_power_kw = 0.0
            return (0.0, 0.0)

        fraction = self.speed_percent / 100.0
        # Flow delivered
        self.current_airflow_m3s = self.max_capacity_m3s * fraction
        # Fan affinity law: Power ~ speed^3 + base idle power
        self.current_power_kw = self.rated_power_kw * (0.08 + 0.92 * (fraction ** 3))
        return (self.current_airflow_m3s, self.current_power_kw)


class DamperSimulator:
    def __init__(
        self,
        damper_id: int,
        code: str,
        name: str,
        tunnel_code: str,
        zone_id: Optional[int],
        opening_percent: float = 80.0,
        is_auto: bool = True
    ):
        self.damper_id = damper_id
        self.code = code
        self.name = name
        self.tunnel_code = tunnel_code
        self.zone_id = zone_id
        self.opening_percent = opening_percent
        self.is_auto = is_auto
        self.status = "NORMAL"

    def set_opening(self, opening: float):
        self.opening_percent = max(0.0, min(100.0, opening))

    def get_resistance_multiplier(self) -> float:
        """
        Equivalent hydraulic resistance multiplier based on orifice opening.
        R_eff = R_0 / (opening/100 + 0.04)^2
        """
        ratio = max(0.02, self.opening_percent / 100.0)
        return 1.0 / (ratio ** 2)


class VentilationNetwork:
    """
    Solves airflow distribution across the mine network based on fan pressure and branch resistance.
    """
    def __init__(self):
        self.fans: Dict[str, FanSimulator] = {
            "VF-01": FanSimulator(1, "VF-01", "Main Surface Upcast Exhaust Fan", "MAIN", 180.0, 200.0, speed_percent=75.0),
            "VF-02": FanSimulator(2, "VF-02", "Intake Downcast Booster Fan", "BOOSTER", 140.0, 130.0, speed_percent=70.0),
            "AF-01": FanSimulator(3, "AF-01", "Zone 101 Auxiliary Face Fan", "AUXILIARY", 45.0, 40.0, zone_id=1, speed_percent=80.0),
            "AF-02": FanSimulator(4, "AF-02", "Zone 606 Deep Stope Auxiliary Fan", "AUXILIARY", 55.0, 50.0, zone_id=6, speed_percent=85.0),
        }
        self.dampers: Dict[str, DamperSimulator] = {
            "D-01": DamperSimulator(1, "D-01", "Zone 101 Intake Damper", "T-10", 1, opening_percent=85.0),
            "D-02": DamperSimulator(2, "D-02", "Zone 202 Drift Damper", "T-11", 2, opening_percent=75.0),
            "D-03": DamperSimulator(3, "D-03", "Zone 303 Substation Damper", "T-06", 3, opening_percent=65.0),
            "D-04": DamperSimulator(4, "D-04", "Zone 404 Sump Damper", "T-09", 4, opening_percent=60.0),
            "D-05": DamperSimulator(5, "D-05", "Zone 505 Belt Drift Damper", "T-07", 5, opening_percent=70.0),
            "D-06": DamperSimulator(6, "D-06", "Zone 606 Deep Intake Damper", "T-14", 6, opening_percent=90.0),
        }
        self.zone_airflows: Dict[int, float] = {1: 32.0, 2: 24.0, 3: 16.0, 4: 14.0, 5: 18.0, 6: 38.0}
        self.zone_velocities: Dict[int, float] = {1: 2.67, 2: 2.0, 3: 1.33, 4: 1.17, 5: 1.38, 6: 3.17}
        self.total_mine_airflow: float = 142.0
        self.total_power_kw: float = 230.0
        self.blocked_tunnels: set = set()

    def solve(self) -> Dict[str, Any]:
        """
        Solves network airflow using Kirchhoff and Atkinson models.
        """
        # Calculate fan performance
        vf1_flow, vf1_pwr = self.fans["VF-01"].compute_performance()
        vf2_flow, vf2_pwr = self.fans["VF-02"].compute_performance()
        af1_flow, af1_pwr = self.fans["AF-01"].compute_performance()
        af2_flow, af2_pwr = self.fans["AF-02"].compute_performance()

        self.total_power_kw = round(vf1_pwr + vf2_pwr + af1_pwr + af2_pwr, 2)

        # Base driving airflow from main fans (series/parallel equivalent)
        base_intake = (vf1_flow * 0.65 + vf2_flow * 0.35)
        if vf1_flow <= 0 and vf2_flow <= 0:
            # Natural ventilation pressure only (very low, ~5-10% of capacity)
            base_intake = 8.0

        # Zone cross-sectional areas
        zone_areas = {1: 12.0, 2: 12.0, 3: 12.0, 4: 12.0, 5: 13.0, 6: 12.0}

        # Branch relative conductances G = 1 / sqrt(R_eff)
        conductances = {}
        damper_map = {1: "D-01", 2: "D-02", 3: "D-03", 4: "D-04", 5: "D-05", 6: "D-06"}
        tunnel_map = {1: "T-10", 2: "T-11", 3: "T-06", 4: "T-09", 5: "T-07", 6: "T-14"}

        for zid in range(1, 7):
            d_code = damper_map[zid]
            t_code = tunnel_map[zid]
            if t_code in self.blocked_tunnels:
                conductances[zid] = 0.001
            else:
                d_mult = self.dampers[d_code].get_resistance_multiplier()
                # Base tunnel resistance ~ 0.06
                r_eff = 0.06 * d_mult
                conductances[zid] = 1.0 / math.sqrt(r_eff)

        total_cond = sum(conductances.values())
        if total_cond <= 0:
            total_cond = 1.0

        # Distribute flow proportionally to conductance, with auxiliary fan boost
        total_delivered = 0.0
        for zid in range(1, 7):
            fraction = conductances[zid] / total_cond
            q = base_intake * fraction

            # Auxiliary fan boost
            if zid == 1 and af1_flow > 0:
                q += af1_flow * 0.45
            elif zid == 6 and af2_flow > 0:
                q += af2_flow * 0.50

            # If tunnel blocked, strictly throttle
            if tunnel_map[zid] in self.blocked_tunnels:
                q = 0.1

            self.zone_airflows[zid] = round(q, 2)
            self.zone_velocities[zid] = round(q / zone_areas[zid], 2)
            total_delivered += q

        self.total_mine_airflow = round(total_delivered, 2)

        return {
            "total_airflow_m3s": self.total_mine_airflow,
            "total_power_kw": self.total_power_kw,
            "zone_airflows": self.zone_airflows,
            "zone_velocities": self.zone_velocities
        }
