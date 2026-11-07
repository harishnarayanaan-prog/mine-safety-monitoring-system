"""
Database initialization and default seed data population.
"""
from datetime import datetime
from app.database.connection import engine, SessionLocal, Base
from app.models.models import (
    ZoneModel, SensorModel, FanModel, DamperModel, WorkerModel,
    SimulationSessionModel, SystemEventModel
)
from app.simulation.mine_model import MINE_ZONES
from app.simulation.state import SIMULATION


def initialize_database():
    """
    Creates tables and seeds default static entities if not present.
    """
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if zones exist
        if db.query(ZoneModel).count() == 0:
            print("[INFO] Seeding database zones...")
            for zid, cfg in MINE_ZONES.items():
                zone = ZoneModel(
                    id=cfg.id,
                    code=cfg.code,
                    name=cfg.name,
                    description=cfg.description,
                    depth_m=cfg.depth_m,
                    base_volume_m3=cfg.base_volume_m3,
                    center_x=cfg.center[0],
                    center_y=cfg.center[1],
                    center_z=cfg.center[2],
                    color=cfg.color,
                    is_active=True
                )
                db.add(zone)
            db.commit()

        # Seed Sensors
        if db.query(SensorModel).count() == 0:
            print("[INFO] Seeding database virtual sensors...")
            for sid, s in SIMULATION.sensors.items():
                sensor = SensorModel(
                    id=s.sensor_id,
                    code=s.code,
                    name=s.name,
                    sensor_type=s.sensor_type,
                    unit=s.unit,
                    zone_id=s.zone_id,
                    min_range=s.min_range,
                    max_range=s.max_range,
                    accuracy=s.accuracy,
                    uncertainty=s.uncertainty,
                    status=s.status,
                    communication_status=s.communication_status,
                    last_reading_value=0.0,
                    last_reading_time=datetime.utcnow()
                )
                db.add(sensor)
            db.commit()

        # Seed Fans
        if db.query(FanModel).count() == 0:
            print("[INFO] Seeding database ventilation fans...")
            for f in SIMULATION.vent_network.fans.values():
                fan = FanModel(
                    id=f.fan_id,
                    code=f.code,
                    name=f.name,
                    fan_type=f.fan_type,
                    zone_id=f.zone_id,
                    is_running=f.is_running,
                    speed_percent=f.speed_percent,
                    power_kw=f.rated_power_kw,
                    airflow_capacity_m3s=f.max_capacity_m3s,
                    current_airflow_m3s=0.0,
                    status=f.status,
                    fault_type=f.fault_type
                )
                db.add(fan)
            db.commit()

        # Seed Dampers
        if db.query(DamperModel).count() == 0:
            print("[INFO] Seeding database dampers...")
            for d in SIMULATION.vent_network.dampers.values():
                damper = DamperModel(
                    id=d.damper_id,
                    code=d.code,
                    name=d.name,
                    tunnel_code=d.tunnel_code,
                    zone_id=d.zone_id,
                    opening_percent=d.opening_percent,
                    is_auto=d.is_auto,
                    status=d.status
                )
                db.add(damper)
            db.commit()

        # Seed Workers
        if db.query(WorkerModel).count() == 0:
            print("[INFO] Seeding database workers...")
            for w in SIMULATION.workers.values():
                worker = WorkerModel(
                    id=w.worker_id,
                    code=w.code,
                    name=w.name,
                    role=w.role,
                    assigned_zone_id=w.assigned_zone_id,
                    current_zone_id=w.current_zone_id,
                    pos_x=w.pos_x,
                    pos_y=w.pos_y,
                    pos_z=w.pos_z,
                    movement_status=w.movement_status,
                    safety_status=w.safety_status,
                    heart_rate=w.heart_rate,
                    last_update=w.last_update
                )
                db.add(worker)
            db.commit()

        # Log system startup event
        sys_event = SystemEventModel(
            category="SIMULATION",
            level="INFO",
            message="Smart Underground Mine Safety System initialized successfully."
        )
        db.add(sys_event)
        db.commit()
        print("[INFO] Database initialization and seed check completed.")
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Failed to initialize database: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    initialize_database()
