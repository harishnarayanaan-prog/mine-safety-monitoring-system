"""
Pydantic schemas for request and response validation.
"""
from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


# --- Zone Schemas ---
class ZoneBase(BaseModel):
    code: str
    name: str
    description: Optional[str] = None
    depth_m: float = 100.0
    base_volume_m3: float = 5000.0
    center_x: float = 0.0
    center_y: float = 0.0
    center_z: float = 0.0
    color: str = "#00e5ff"
    is_active: bool = True

class ZoneOut(ZoneBase):
    id: int
    worker_count: int = 0
    active_alerts_count: int = 0
    current_temp: float = 22.0
    current_ch4: float = 0.1
    current_co: float = 2.0
    current_co2: float = 0.05
    current_o2: float = 20.9
    current_airflow: float = 2.5
    current_humidity: float = 65.0
    current_dust: float = 2.0
    current_water: float = 0.2
    current_pressure: float = 102.5
    status: str = "NORMAL"

    class Config:
        from_attributes = True


# --- Sensor Schemas ---
class SensorBase(BaseModel):
    code: str
    name: str
    sensor_type: str
    unit: str
    zone_id: int
    pos_x: float = 0.0
    pos_y: float = 0.0
    pos_z: float = 0.0
    min_range: float = 0.0
    max_range: float = 100.0
    accuracy: float = 0.02
    uncertainty: float = 0.01

class SensorOut(SensorBase):
    id: int
    status: str = "NORMAL"
    communication_status: str = "ONLINE"
    calibration_offset: float = 0.0
    calibration_date: Optional[datetime] = None
    last_reading_value: float = 0.0
    last_reading_time: Optional[datetime] = None
    zone_name: Optional[str] = None

    class Config:
        from_attributes = True

class SensorFaultRequest(BaseModel):
    sensor_id: int
    fault_type: str  # NORMAL, FAULT, DISCONNECTED, STUCK, DRIFTING, SPIKE
    stuck_value: Optional[float] = None
    drift_rate: Optional[float] = None

class SensorCalibrateRequest(BaseModel):
    sensor_id: int
    offset: float = 0.0


# --- Reading Schemas ---
class SensorReadingOut(BaseModel):
    id: int
    sensor_id: int
    zone_id: int
    timestamp: datetime
    raw_value: float
    calibrated_value: float
    status: str
    alert_level: str

    class Config:
        from_attributes = True


# --- Worker Schemas ---
class WorkerBase(BaseModel):
    code: str
    name: str
    role: str
    assigned_zone_id: Optional[int] = None
    current_zone_id: Optional[int] = None
    pos_x: float = 0.0
    pos_y: float = 0.0
    pos_z: float = 0.0

class WorkerOut(WorkerBase):
    id: int
    movement_status: str = "STATIONARY"
    safety_status: str = "SAFE"
    heart_rate: int = 75
    last_update: Optional[datetime] = None
    current_zone_name: Optional[str] = None
    assigned_zone_name: Optional[str] = None
    evacuation_route: Optional[List[List[float]]] = None

    class Config:
        from_attributes = True

class WorkerAssignRequest(BaseModel):
    worker_id: int
    zone_id: int


# --- Fan & Damper Schemas ---
class FanBase(BaseModel):
    code: str
    name: str
    fan_type: str = "MAIN"
    zone_id: Optional[int] = None
    is_running: bool = True
    speed_percent: float = 75.0
    power_kw: float = 120.0
    airflow_capacity_m3s: float = 150.0
    current_airflow_m3s: float = 112.5

class FanOut(FanBase):
    id: int
    status: str = "NORMAL"
    fault_type: str = "NONE"
    last_maintenance: Optional[datetime] = None
    zone_name: Optional[str] = None

    class Config:
        from_attributes = True

class FanControlRequest(BaseModel):
    fan_id: int
    is_running: Optional[bool] = None
    speed_percent: Optional[float] = None
    fault_type: Optional[str] = None

class DamperBase(BaseModel):
    code: str
    name: str
    tunnel_code: str
    zone_id: Optional[int] = None
    opening_percent: float = 80.0
    is_auto: bool = True

class DamperOut(DamperBase):
    id: int
    status: str = "NORMAL"

    class Config:
        from_attributes = True

class DamperControlRequest(BaseModel):
    damper_id: int
    opening_percent: Optional[float] = None
    is_auto: Optional[bool] = None


# --- Alert Schemas ---
class AlertOut(BaseModel):
    id: int
    alert_code: Optional[str] = None
    timestamp: datetime
    zone_id: Optional[int] = None
    zone_name: Optional[str] = None
    sensor_id: Optional[int] = None
    sensor_code: Optional[str] = None
    parameter: str
    current_value: float
    threshold_value: float
    severity: str
    description: str
    recommended_action: Optional[str] = None
    is_acknowledged: bool = False
    acknowledged_at: Optional[datetime] = None
    is_resolved: bool = False
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class AlertAckRequest(BaseModel):
    alert_id: int

class AlertResolveRequest(BaseModel):
    alert_id: int


# --- Emergency Scenario Schemas ---
class ScenarioTriggerRequest(BaseModel):
    scenario_type: str
    target_zone_id: Optional[int] = None
    severity: float = 1.0  # 0.1 to 2.0
    duration_sec: int = 300

class ScenarioOut(BaseModel):
    id: int
    scenario_type: str
    target_zone_id: Optional[int] = None
    target_zone_name: Optional[str] = None
    severity: float
    duration_sec: int
    start_time: datetime
    end_time: Optional[datetime] = None
    is_active: bool
    parameters_json: Optional[str] = None

    class Config:
        from_attributes = True


# --- Evacuation Schemas ---
class EvacuationPathNode(BaseModel):
    id: str
    name: str
    x: float
    y: float
    z: float

class EvacuationRoute(BaseModel):
    worker_id: int
    worker_name: str
    start_zone_id: int
    exit_node_id: str
    exit_name: str
    is_trapped: bool = False
    path: List[List[float]] = []
    total_distance_m: float = 0.0
    hazard_score: float = 0.0
    estimated_time_sec: float = 0.0

class EvacuationPlanOut(BaseModel):
    active_emergency: bool
    affected_zones: List[int]
    total_workers_underground: int
    workers_safe: int
    workers_evacuating: int
    workers_trapped: int
    routes: List[EvacuationRoute]


# --- Simulation Schemas ---
class SimulationControlRequest(BaseModel):
    action: str  # start, pause, resume, reset, step
    speed_multiplier: Optional[float] = None
    control_mode: Optional[str] = None  # AUTO, MANUAL
    emergency_mode: Optional[bool] = None
    seed: Optional[int] = None

class SimulationStatusOut(BaseModel):
    is_running: bool
    speed_multiplier: float
    control_mode: str
    emergency_mode: bool
    total_ticks: int
    active_scenarios_count: int
    current_time: str
    overall_safety_index: float
    status_summary: str


# --- Dashboard Stats Schemas ---
class ParameterSummary(BaseModel):
    name: str
    value: float
    unit: str
    status: str
    min_safe: Optional[float] = None
    max_safe: Optional[float] = None

class DashboardStatsOut(BaseModel):
    overall_safety_index: float
    active_alerts_count: int
    critical_alerts_count: int
    warnings_count: int
    total_workers: int
    workers_safe: int
    total_fans: int
    fans_running: int
    total_sensors: int
    sensors_online: int
    system_power_kw: float
    mine_airflow_m3s: float
    control_mode: str
    simulation_speed: float
    simulation_running: bool
    parameters: Dict[str, ParameterSummary]
    top_alerts: List[AlertOut]
    zone_summaries: List[Dict[str, Any]]
