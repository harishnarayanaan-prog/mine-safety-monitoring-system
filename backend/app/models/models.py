"""
SQLAlchemy models for the Smart Underground Mine Safety System.
"""
from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.connection import Base


class ZoneModel(Base):
    __tablename__ = "zones"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(String(255))
    depth_m = Column(Float, default=100.0)
    base_volume_m3 = Column(Float, default=5000.0)
    center_x = Column(Float, default=0.0)
    center_y = Column(Float, default=0.0)
    center_z = Column(Float, default=0.0)
    color = Column(String(30), default="#00e5ff")
    is_active = Column(Boolean, default=True)

    sensors = relationship("SensorModel", back_populates="zone", cascade="all, delete-orphan")
    readings = relationship("SensorReadingModel", back_populates="zone", cascade="all, delete-orphan")
    workers = relationship("WorkerModel", back_populates="zone", foreign_keys="WorkerModel.current_zone_id")
    fans = relationship("FanModel", back_populates="zone")
    alerts = relationship("AlertModel", back_populates="zone")


class SensorModel(Base):
    __tablename__ = "sensors"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    sensor_type = Column(String(50), index=True, nullable=False)  # CH4, CO, CO2, O2, TEMP, HUMIDITY, AIRFLOW, PRESSURE, DUST, WATER
    unit = Column(String(20), nullable=False)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=False)
    pos_x = Column(Float, default=0.0)
    pos_y = Column(Float, default=0.0)
    pos_z = Column(Float, default=0.0)
    min_range = Column(Float, default=0.0)
    max_range = Column(Float, default=100.0)
    accuracy = Column(Float, default=0.02)
    uncertainty = Column(Float, default=0.01)
    status = Column(String(30), default="NORMAL")  # NORMAL, FAULT, DISCONNECTED, STUCK, DRIFTING
    communication_status = Column(String(30), default="ONLINE")  # ONLINE, OFFLINE
    calibration_offset = Column(Float, default=0.0)
    calibration_date = Column(DateTime, default=datetime.utcnow)
    last_reading_value = Column(Float, default=0.0)
    last_reading_time = Column(DateTime, default=datetime.utcnow)

    zone = relationship("ZoneModel", back_populates="sensors")
    readings = relationship("SensorReadingModel", back_populates="sensor", cascade="all, delete-orphan")
    alerts = relationship("AlertModel", back_populates="sensor")


class SensorReadingModel(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    sensor_id = Column(Integer, ForeignKey("sensors.id"), index=True, nullable=False)
    zone_id = Column(Integer, ForeignKey("zones.id"), index=True, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    raw_value = Column(Float, nullable=False)
    calibrated_value = Column(Float, nullable=False)
    status = Column(String(30), default="NORMAL")
    alert_level = Column(String(30), default="NORMAL")  # NORMAL, INFO, WARNING, CRITICAL, EMERGENCY

    sensor = relationship("SensorModel", back_populates="readings")
    zone = relationship("ZoneModel", back_populates="readings")


class WorkerModel(Base):
    __tablename__ = "workers"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    role = Column(String(50), nullable=False)
    assigned_zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    current_zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    pos_x = Column(Float, default=0.0)
    pos_y = Column(Float, default=0.0)
    pos_z = Column(Float, default=0.0)
    movement_status = Column(String(30), default="STATIONARY")  # STATIONARY, MOVING, EVACUATING, TRAPPED, EVACUATED
    safety_status = Column(String(30), default="SAFE")  # SAFE, WARNING, CRITICAL
    heart_rate = Column(Integer, default=75)
    last_update = Column(DateTime, default=datetime.utcnow)

    zone = relationship("ZoneModel", back_populates="workers", foreign_keys=[current_zone_id])
    location_events = relationship("WorkerLocationEventModel", back_populates="worker", cascade="all, delete-orphan")


class WorkerLocationEventModel(Base):
    __tablename__ = "worker_location_events"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), index=True, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    from_zone_id = Column(Integer, nullable=True)
    to_zone_id = Column(Integer, nullable=True)
    pos_x = Column(Float, default=0.0)
    pos_y = Column(Float, default=0.0)
    pos_z = Column(Float, default=0.0)
    event_type = Column(String(50), default="MOVE")  # ENTER, EXIT, MOVE, EVAC_START, EVAC_SAFE, ALARM

    worker = relationship("WorkerModel", back_populates="location_events")


class FanModel(Base):
    __tablename__ = "fans"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    fan_type = Column(String(50), default="MAIN")  # MAIN, AUXILIARY, BOOSTER
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    is_running = Column(Boolean, default=True)
    speed_percent = Column(Float, default=75.0)
    power_kw = Column(Float, default=120.0)
    airflow_capacity_m3s = Column(Float, default=150.0)
    current_airflow_m3s = Column(Float, default=112.5)
    status = Column(String(30), default="NORMAL")  # NORMAL, FAULT, TRIPPED, MAINTENANCE
    fault_type = Column(String(50), default="NONE")
    last_maintenance = Column(DateTime, default=datetime.utcnow)

    zone = relationship("ZoneModel", back_populates="fans")


class DamperModel(Base):
    __tablename__ = "dampers"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    tunnel_code = Column(String(50), nullable=False)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    opening_percent = Column(Float, default=80.0)
    is_auto = Column(Boolean, default=True)
    status = Column(String(30), default="NORMAL")


class AlertModel(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_code = Column(String(50), index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    sensor_id = Column(Integer, ForeignKey("sensors.id"), nullable=True)
    parameter = Column(String(50), nullable=False)
    current_value = Column(Float, default=0.0)
    threshold_value = Column(Float, default=0.0)
    severity = Column(String(30), default="WARNING")  # INFO, WARNING, CRITICAL, EMERGENCY
    description = Column(String(255), nullable=False)
    recommended_action = Column(String(255))
    is_acknowledged = Column(Boolean, default=False)
    acknowledged_at = Column(DateTime, nullable=True)
    is_resolved = Column(Boolean, default=False)
    resolved_at = Column(DateTime, nullable=True)

    zone = relationship("ZoneModel", back_populates="alerts")
    sensor = relationship("SensorModel", back_populates="alerts")


class EmergencyScenarioRecordModel(Base):
    __tablename__ = "emergency_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    scenario_type = Column(String(100), nullable=False)
    target_zone_id = Column(Integer, nullable=True)
    severity = Column(Float, default=1.0)
    duration_sec = Column(Integer, default=300)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    parameters_json = Column(Text, default="{}")
    actions_taken_json = Column(Text, default="[]")


class SimulationSessionModel(Base):
    __tablename__ = "simulation_sessions"

    id = Column(Integer, primary_key=True, index=True)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    is_running = Column(Boolean, default=True)
    speed_multiplier = Column(Float, default=1.0)
    tick_interval_sec = Column(Float, default=1.0)
    total_ticks = Column(Integer, default=0)
    initial_config_json = Column(Text, default="{}")


class EquipmentEventModel(Base):
    __tablename__ = "equipment_events"

    id = Column(Integer, primary_key=True, index=True)
    equipment_type = Column(String(50), nullable=False)  # FAN, DAMPER, PUMP, SENSOR
    equipment_id = Column(String(50), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    event_type = Column(String(50), nullable=False)
    details = Column(String(255))


class SystemEventModel(Base):
    __tablename__ = "system_events"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    category = Column(String(50), nullable=False)  # VENTILATION, SAFETY, SIMULATION, EVACUATION, NETWORK
    level = Column(String(30), default="INFO")
    message = Column(String(255), nullable=False)
    details_json = Column(Text, default="{}")
