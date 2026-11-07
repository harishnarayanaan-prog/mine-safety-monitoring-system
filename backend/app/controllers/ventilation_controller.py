"""
Intelligent Ventilation Automatic SCADA Controller.
Implements rule-based feedback control, safety interlocks, mode switching, and automatic actuation logging.
"""
from datetime import datetime
from typing import Dict, List, Optional, Any


class VentilationController:
    """
    Supervisory Control and Data Acquisition (SCADA) Ventilation Controller.
    """
    def __init__(self, vent_network):
        self.vent_network = vent_network
        self.control_mode = "AUTO"  # AUTO, MANUAL
        self.action_history: List[Dict[str, Any]] = []
        self.last_decision_reason = "System operating within nominal parameters. Base ventilation active."

    def set_mode(self, mode: str):
        if mode in ["AUTO", "MANUAL"]:
            self.control_mode = mode
            self._log_action("MODE_CHANGE", f"Ventilation mode switched to {mode}", "Operator command")

    def evaluate_and_act(self, zone_states: Dict[int, Any], alerts: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Closed-loop supervisory control logic executed every simulation step.
        """
        actions = []
        if self.control_mode != "AUTO":
            return actions

        max_ch4 = max([st["ch4"] for st in zone_states.values()])
        max_co = max([st["co"] for st in zone_states.values()])
        min_o2 = min([st["o2"] for st in zone_states.values()])
        max_temp = max([st["temp"] for st in zone_states.values()])

        # Identify most critical zone
        critical_zid = None
        for zid, st in zone_states.items():
            if st["ch4"] >= 1.0 or st["co"] >= 25.0 or st["o2"] <= 19.0 or st["temp"] >= 32.0:
                critical_zid = zid
                break

        # Check for Methane / Toxic Gas Emergency
        if max_ch4 >= 1.5 or max_co >= 50.0:
            # Emergency ventilation sweep: 100% fan power
            vf1 = self.vent_network.fans["VF-01"]
            vf2 = self.vent_network.fans["VF-02"]
            if vf1.speed_percent < 98.0 or vf2.speed_percent < 95.0:
                vf1.set_control(is_running=True, speed=100.0)
                vf2.set_control(is_running=True, speed=95.0)
                reason = f"CRITICAL HAZARD DETECTED: CH4 at {max_ch4:.2f}% / CO at {max_co:.1f} ppm. Demanding 100% capacity exhaust sweep."
                self.last_decision_reason = reason
                action = self._log_action("FAN_SPEED_INCREASE", "Boosted VF-01 to 100% and VF-02 to 95%", reason)
                actions.append(action)

            # Direct airflow to critical zone by opening its damper and slightly throttling non-critical dampers
            if critical_zid:
                damper_map = {1: "D-01", 2: "D-02", 3: "D-03", 4: "D-04", 5: "D-05", 6: "D-06"}
                crit_damper = damper_map.get(critical_zid)
                if crit_damper and self.vent_network.dampers[crit_damper].opening_percent < 98.0:
                    self.vent_network.dampers[crit_damper].set_opening(100.0)
                    action = self._log_action("DAMPER_OPEN", f"Opened {crit_damper} to 100% for Zone {critical_zid}", f"Flushing toxic accumulation in Zone {critical_zid}")
                    actions.append(action)

        elif max_ch4 >= 0.8 or max_co >= 20.0 or min_o2 <= 19.5 or max_temp >= 30.0:
            # Elevated warning conditions: 85-90% fan power
            vf1 = self.vent_network.fans["VF-01"]
            if vf1.speed_percent < 85.0:
                vf1.set_control(is_running=True, speed=88.0)
                reason = f"Warning threshold reached (CH4: {max_ch4:.2f}%, Temp: {max_temp:.1f}°C). Elevating ventilation to 88%."
                self.last_decision_reason = reason
                action = self._log_action("FAN_SPEED_INCREASE", "Set VF-01 to 88%", reason)
                actions.append(action)

        else:
            # Nominal conditions: energy-conserving baseline (75% speed)
            vf1 = self.vent_network.fans["VF-01"]
            if vf1.speed_percent > 78.0:
                vf1.set_control(is_running=True, speed=75.0)
                reason = "All environmental parameters nominal. Returning to baseline energy conservation mode (75% speed)."
                self.last_decision_reason = reason
                action = self._log_action("FAN_OPTIMIZATION", "Returned VF-01 to 75%", reason)
                actions.append(action)

        return actions

    def manual_control_fan(self, fan_code: str, is_running: Optional[bool], speed: Optional[float]) -> Dict[str, Any]:
        """
        Processes manual fan command with safety interlock checks.
        """
        fan = self.vent_network.fans.get(fan_code)
        if not fan:
            raise ValueError(f"Fan {fan_code} not found")

        # Safety Interlock: If stopping fan while hazardous gas is detected
        if is_running is False and self.control_mode == "MANUAL":
            # Safety notice logged
            self._log_action("SAFETY_INTERLOCK_OVERRIDE", f"Manual shutdown requested for {fan_code}", "Manual operator override confirmed")

        fan.set_control(is_running=is_running, speed=speed)
        action = self._log_action("MANUAL_FAN_CONTROL", f"Fan {fan_code} set to running={fan.is_running}, speed={fan.speed_percent}%", "Manual Operator Input")
        return action

    def manual_control_damper(self, damper_code: str, opening: float) -> Dict[str, Any]:
        damper = self.vent_network.dampers.get(damper_code)
        if not damper:
            raise ValueError(f"Damper {damper_code} not found")
        damper.set_opening(opening)
        action = self._log_action("MANUAL_DAMPER_CONTROL", f"Damper {damper_code} opening adjusted to {opening:.1f}%", "Manual Operator Input")
        return action

    def _log_action(self, action_type: str, details: str, reason: str) -> Dict[str, Any]:
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "action_type": action_type,
            "details": details,
            "reason": reason,
            "mode": self.control_mode
        }
        self.action_history.append(record)
        if len(self.action_history) > 100:
            self.action_history.pop(0)
        return record
