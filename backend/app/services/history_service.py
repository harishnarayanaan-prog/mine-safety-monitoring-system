"""
History persistence and telemetry export service.
Generates CSV, JSON, and comprehensive simulation safety reports.
"""
import io
import csv
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from sqlalchemy.orm import Session
from app.models.models import SensorReadingModel, AlertModel, SystemEventModel
from app.database.connection import SessionLocal
from app.simulation.state import SIMULATION


class HistoryService:
    @staticmethod
    def persist_current_snapshot():
        """
        Saves a sampled snapshot of sensor readings to SQLite.
        """
        db: Session = SessionLocal()
        try:
            timestamp = datetime.utcnow()
            for sid, s in SIMULATION.sensors.items():
                if sid in SIMULATION.latest_sensor_results:
                    res = SIMULATION.latest_sensor_results[sid]
                    reading = SensorReadingModel(
                        sensor_id=sid,
                        zone_id=s.zone_id,
                        timestamp=timestamp,
                        raw_value=res["raw_value"],
                        calibrated_value=res["calibrated_value"],
                        status=res["status"],
                        alert_level=res["alert_level"]
                    )
                    db.add(reading)
            db.commit()
        except Exception as e:
            db.rollback()
            print(f"[ERROR] Failed to persist sensor readings: {e}")
        finally:
            db.close()

    @staticmethod
    def query_history(
        zone_id: Optional[int] = None,
        sensor_type: Optional[str] = None,
        limit: int = 100
    ) -> List[Dict[str, Any]]:
        db: Session = SessionLocal()
        try:
            q = db.query(SensorReadingModel)
            if zone_id is not None:
                q = q.filter(SensorReadingModel.zone_id == zone_id)
            records = q.order_by(SensorReadingModel.timestamp.desc()).limit(limit).all()
            return [
                {
                    "id": r.id,
                    "sensor_id": r.sensor_id,
                    "zone_id": r.zone_id,
                    "timestamp": r.timestamp.isoformat(),
                    "raw_value": r.raw_value,
                    "calibrated_value": r.calibrated_value,
                    "status": r.status,
                    "alert_level": r.alert_level
                }
                for r in reversed(records)
            ]
        finally:
            db.close()

    @staticmethod
    def export_csv(limit: int = 500) -> str:
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Timestamp", "Sensor_ID", "Zone_ID", "Raw_Value", "Calibrated_Value", "Status", "Alert_Level"])

        db: Session = SessionLocal()
        try:
            records = db.query(SensorReadingModel).order_by(SensorReadingModel.timestamp.desc()).limit(limit).all()
            for r in reversed(records):
                writer.writerow([r.timestamp.isoformat(), r.sensor_id, r.zone_id, r.raw_value, r.calibrated_value, r.status, r.alert_level])
            return output.getvalue()
        finally:
            db.close()

    @staticmethod
    def export_json(limit: int = 500) -> str:
        db: Session = SessionLocal()
        try:
            records = db.query(SensorReadingModel).order_by(SensorReadingModel.timestamp.desc()).limit(limit).all()
            data = [
                {
                    "id": r.id,
                    "sensor_id": r.sensor_id,
                    "zone_id": r.zone_id,
                    "timestamp": r.timestamp.isoformat(),
                    "raw_value": r.raw_value,
                    "calibrated_value": r.calibrated_value,
                    "status": r.status,
                    "alert_level": r.alert_level
                }
                for r in reversed(records)
            ]
            return json.dumps(data, indent=2)
        finally:
            db.close()

    @staticmethod
    def generate_safety_report() -> Dict[str, Any]:
        """
        Generates comprehensive simulation evaluation audit report.
        """
        packet = SIMULATION.get_summary_packet()
        return {
            "report_title": "UNDERGROUND MINE SAFETY & VENTILATION SIMULATION AUDIT REPORT",
            "generated_at": datetime.utcnow().isoformat(),
            "simulation_uptime_sec": packet["sim_time"],
            "total_simulation_ticks": packet["total_ticks"],
            "overall_safety_index": packet["overall_safety_index"],
            "control_mode": packet["control_mode"],
            "total_active_alerts": packet["active_alerts_count"],
            "total_mine_airflow_m3s": packet["total_mine_airflow_m3s"],
            "ventilation_power_consumption_kw": packet["total_power_kw"],
            "personnel_status": packet["worker_stats"],
            "active_scenarios": packet["active_scenarios"],
            "critical_events_summary": [a.to_dict() for a in SIMULATION.alert_history[-10:]],
            "automatic_controller_log": SIMULATION.controller.action_history[-10:],
            "system_disclaimer": "This report is generated from mathematical engineering simulation for demonstration and evaluation purposes."
        }
