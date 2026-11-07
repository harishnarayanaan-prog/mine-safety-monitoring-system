"""
Virtual Environmental Sensor Network Models.
Implements realistic sensor behaviors: measurement noise, lag, drift, faults, calibration.
"""
import random
import math
from typing import Dict, Any, Optional, Tuple


class SensorSimulator:
    """
    Virtual sensor simulating an industrial mining telemetry transducer.
    """
    def __init__(
        self,
        sensor_id: int,
        code: str,
        name: str,
        sensor_type: str,
        unit: str,
        zone_id: int,
        min_range: float,
        max_range: float,
        accuracy: float = 0.02,
        uncertainty: float = 0.01,
        lag_factor: float = 0.15
    ):
        self.sensor_id = sensor_id
        self.code = code
        self.name = name
        self.sensor_type = sensor_type
        self.unit = unit
        self.zone_id = zone_id
        self.min_range = min_range
        self.max_range = max_range
        self.accuracy = accuracy
        self.uncertainty = uncertainty
        self.lag_factor = lag_factor  # First order lag coefficient (0 = slow response, 1 = instant)

        # Operational state
        self.status = "NORMAL"  # NORMAL, FAULT, DISCONNECTED, STUCK, DRIFTING, SPIKE
        self.communication_status = "ONLINE"  # ONLINE, OFFLINE
        self.calibration_offset = 0.0
        self.accumulated_drift = 0.0
        self.drift_rate_per_sec = 0.0
        self.stuck_value = 0.0
        self.last_reading = 0.0
        self.current_filtered_value = 0.0
        self.fault_duration_remaining = 0

    def inject_fault(self, fault_type: str, stuck_val: Optional[float] = None, drift_rate: Optional[float] = None, duration_sec: int = 300):
        self.status = fault_type
        self.fault_duration_remaining = duration_sec
        if fault_type == "DISCONNECTED":
            self.communication_status = "OFFLINE"
        elif fault_type == "STUCK":
            self.communication_status = "ONLINE"
            self.stuck_value = stuck_val if stuck_val is not None else self.last_reading
        elif fault_type == "DRIFTING":
            self.communication_status = "ONLINE"
            self.drift_rate_per_sec = drift_rate if drift_rate is not None else 0.02
        else:
            self.communication_status = "ONLINE"

    def restore_normal(self):
        self.status = "NORMAL"
        self.communication_status = "ONLINE"
        self.accumulated_drift = 0.0
        self.drift_rate_per_sec = 0.0
        self.stuck_value = 0.0
        self.fault_duration_remaining = 0

    def calibrate(self, offset: float):
        self.calibration_offset = offset
        self.accumulated_drift = 0.0

    def step(self, true_environmental_value: float, dt: float) -> Tuple[float, float, str, str]:
        """
        Calculates sensor reading given the true physical environmental parameter.
        Returns: (raw_value, calibrated_value, status, alert_level)
        """
        if self.fault_duration_remaining > 0:
            self.fault_duration_remaining -= dt
            if self.fault_duration_remaining <= 0:
                self.restore_normal()

        # Check offline / disconnected
        if self.status == "DISCONNECTED" or self.communication_status == "OFFLINE":
            return (-999.0, -999.0, "DISCONNECTED", "CRITICAL")

        # Stuck reading
        if self.status == "STUCK":
            calibrated = max(self.min_range, min(self.max_range, self.stuck_value + self.calibration_offset))
            self.last_reading = calibrated
            alert_level = self.evaluate_threshold(calibrated)
            return (round(self.stuck_value, 3), round(calibrated, 3), "STUCK", alert_level)

        # Dynamic lag filter: value[t] = value[t-1] + alpha * (target - value[t-1])
        alpha = min(1.0, max(0.01, self.lag_factor * dt))
        self.current_filtered_value += alpha * (true_environmental_value - self.current_filtered_value)

        # Realistic Gaussian noise: sigma proportional to sensor span & uncertainty
        span = self.max_range - self.min_range
        noise = random.gauss(0, span * self.uncertainty * 0.5)

        # Drifting fault
        if self.status == "DRIFTING":
            self.accumulated_drift += self.drift_rate_per_sec * dt
            noise += self.accumulated_drift

        # Spike fault
        if self.status == "SPIKE" and random.random() < 0.2:
            noise += span * 0.45 * (1 if random.random() > 0.5 else -0.3)

        # General fault (jittery erratic data)
        if self.status == "FAULT":
            noise += span * random.uniform(-0.15, 0.15)

        raw_val = self.current_filtered_value + noise
        calibrated_val = raw_val - self.calibration_offset

        # Physical clamping to sensor range
        raw_val = max(self.min_range, min(self.max_range, raw_val))
        calibrated_val = max(self.min_range, min(self.max_range, calibrated_val))

        self.last_reading = calibrated_val
        alert_level = self.evaluate_threshold(calibrated_val)

        return (round(raw_val, 3), round(calibrated_val, 3), self.status, alert_level)

    def evaluate_threshold(self, value: float) -> str:
        """
        Evaluates industrial safety demonstration thresholds.
        """
        st = self.sensor_type.upper()
        if st == "CH4":  # Methane (%)
            if value >= 2.0: return "EMERGENCY"
            if value >= 1.5: return "CRITICAL"
            if value >= 1.0: return "WARNING"
            if value >= 0.5: return "INFO"
            return "NORMAL"
        elif st == "CO":  # Carbon Monoxide (ppm)
            if value >= 100.0: return "EMERGENCY"
            if value >= 50.0: return "CRITICAL"
            if value >= 25.0: return "WARNING"
            if value >= 10.0: return "INFO"
            return "NORMAL"
        elif st == "CO2":  # Carbon Dioxide (%)
            if value >= 2.0: return "EMERGENCY"
            if value >= 1.0: return "CRITICAL"
            if value >= 0.5: return "WARNING"
            return "NORMAL"
        elif st == "O2":  # Oxygen (%)
            if value <= 16.0: return "EMERGENCY"
            if value <= 18.0: return "CRITICAL"
            if value <= 19.5: return "WARNING"
            return "NORMAL"
        elif st == "TEMP":  # Temperature (°C)
            if value >= 38.0: return "EMERGENCY"
            if value >= 32.0: return "CRITICAL"
            if value >= 28.0: return "WARNING"
            return "NORMAL"
        elif st == "HUMIDITY":  # Humidity (%)
            if value >= 95.0: return "CRITICAL"
            if value >= 85.0: return "WARNING"
            return "NORMAL"
        elif st == "AIRFLOW":  # Airflow (m/s)
            if value <= 0.3: return "EMERGENCY"
            if value <= 0.6: return "CRITICAL"
            if value <= 1.0: return "WARNING"
            return "NORMAL"
        elif st == "PRESSURE":  # Pressure (kPa)
            if value <= 95.0 or value >= 115.0: return "CRITICAL"
            if value <= 98.0 or value >= 110.0: return "WARNING"
            return "NORMAL"
        elif st == "DUST":  # Dust (mg/m3)
            if value >= 12.0: return "EMERGENCY"
            if value >= 8.0: return "CRITICAL"
            if value >= 4.0: return "WARNING"
            return "NORMAL"
        elif st == "WATER":  # Water level (m)
            if value >= 2.2: return "EMERGENCY"
            if value >= 1.6: return "CRITICAL"
            if value >= 0.9: return "WARNING"
            return "NORMAL"
        return "NORMAL"


def create_default_sensor_suite() -> Dict[int, SensorSimulator]:
    """
    Initializes a comprehensive virtual sensor suite across the mine.
    """
    sensors = {}
    sensor_id = 1

    # Standard types per zone
    sensor_configs = [
        # (type, unit, min, max, acc, unc)
        ("CH4", "%", 0.0, 5.0, 0.02, 0.01),
        ("CO", "ppm", 0.0, 200.0, 0.02, 0.015),
        ("CO2", "%", 0.0, 5.0, 0.02, 0.01),
        ("O2", "%", 0.0, 25.0, 0.01, 0.008),
        ("TEMP", "°C", 0.0, 60.0, 0.02, 0.01),
        ("HUMIDITY", "%", 0.0, 100.0, 0.03, 0.02),
        ("AIRFLOW", "m/s", 0.0, 20.0, 0.02, 0.015),
        ("PRESSURE", "kPa", 80.0, 120.0, 0.01, 0.005),
        ("DUST", "mg/m³", 0.0, 25.0, 0.03, 0.02),
        ("WATER", "m", 0.0, 4.0, 0.02, 0.01),
    ]

    nominal_baselines = {
        "CH4": 0.08,
        "CO": 2.0,
        "CO2": 0.05,
        "O2": 20.9,
        "TEMP": 22.5,
        "HUMIDITY": 65.0,
        "AIRFLOW": 2.5,
        "PRESSURE": 102.5,
        "DUST": 1.8,
        "WATER": 0.25
    }

    for zone_id in range(1, 7):
        for s_type, unit, min_r, max_r, acc, unc in sensor_configs:
            code = f"SEN-Z{zone_id}-{s_type}"
            name = f"Zone {zone_id} {s_type} Sensor"
            s = SensorSimulator(
                sensor_id=sensor_id,
                code=code,
                name=name,
                sensor_type=s_type,
                unit=unit,
                zone_id=zone_id,
                min_range=min_r,
                max_range=max_r,
                accuracy=acc,
                uncertainty=unc
            )
            base_val = nominal_baselines.get(s_type, 0.0)
            s.current_filtered_value = base_val
            s.last_reading = base_val
            sensors[sensor_id] = s
            sensor_id += 1

    return sensors
