"""
Virtual Sensor Network Management API.
Supports sensor listing, telemetry inspection, fault injection, calibration, and restoration.
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.simulation.state import SIMULATION
from app.simulation.mine_model import MINE_ZONES

router = APIRouter(prefix="/api/sensors", tags=["Sensors"])


class FaultPayload(BaseModel):
    fault_type: str
    stuck_value: Optional[float] = None
    drift_rate: Optional[float] = None
    duration_sec: int = 300


class CalibratePayload(BaseModel):
    offset: float


@router.get("")
def list_sensors() -> List[Dict[str, Any]]:
    results = []
    for sid, s in SIMULATION.sensors.items():
        zname = MINE_ZONES[s.zone_id].name if s.zone_id in MINE_ZONES else f"Zone {s.zone_id}"
        results.append({
            "id": s.sensor_id,
            "code": s.code,
            "name": s.name,
            "sensor_type": s.sensor_type,
            "unit": s.unit,
            "zone_id": s.zone_id,
            "zone_name": zname,
            "min_range": s.min_range,
            "max_range": s.max_range,
            "accuracy": s.accuracy,
            "uncertainty": s.uncertainty,
            "status": s.status,
            "communication_status": s.communication_status,
            "calibration_offset": s.calibration_offset,
            "last_reading": s.last_reading,
            "alert_level": s.evaluate_threshold(s.last_reading)
        })
    return results


@router.get("/{sensor_id}")
def get_sensor(sensor_id: int) -> Dict[str, Any]:
    s = SIMULATION.sensors.get(sensor_id)
    if not s:
        raise HTTPException(status_code=404, detail="Sensor not found")
    zname = MINE_ZONES[s.zone_id].name if s.zone_id in MINE_ZONES else f"Zone {s.zone_id}"
    return {
        "id": s.sensor_id,
        "code": s.code,
        "name": s.name,
        "sensor_type": s.sensor_type,
        "unit": s.unit,
        "zone_id": s.zone_id,
        "zone_name": zname,
        "min_range": s.min_range,
        "max_range": s.max_range,
        "accuracy": s.accuracy,
        "uncertainty": s.uncertainty,
        "status": s.status,
        "communication_status": s.communication_status,
        "calibration_offset": s.calibration_offset,
        "last_reading": s.last_reading,
        "alert_level": s.evaluate_threshold(s.last_reading)
    }


@router.post("/{sensor_id}/fault")
def inject_sensor_fault(sensor_id: int, payload: FaultPayload):
    s = SIMULATION.sensors.get(sensor_id)
    if not s:
        raise HTTPException(status_code=404, detail="Sensor not found")
    s.inject_fault(
        fault_type=payload.fault_type,
        stuck_val=payload.stuck_value,
        drift_rate=payload.drift_rate,
        duration_sec=payload.duration_sec
    )
    return {"message": f"Fault '{payload.fault_type}' injected into {s.code}", "sensor_id": sensor_id}


@router.post("/{sensor_id}/calibrate")
def calibrate_sensor(sensor_id: int, payload: CalibratePayload):
    s = SIMULATION.sensors.get(sensor_id)
    if not s:
        raise HTTPException(status_code=404, detail="Sensor not found")
    s.calibrate(payload.offset)
    return {"message": f"Sensor {s.code} calibrated with offset {payload.offset}", "sensor_id": sensor_id}


@router.post("/{sensor_id}/restore")
def restore_sensor(sensor_id: int):
    s = SIMULATION.sensors.get(sensor_id)
    if not s:
        raise HTTPException(status_code=404, detail="Sensor not found")
    s.restore_normal()
    return {"message": f"Sensor {s.code} restored to normal operation", "sensor_id": sensor_id}
