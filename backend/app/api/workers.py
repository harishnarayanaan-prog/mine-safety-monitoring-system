"""
Virtual Worker Tracking and Telemetry API.
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.simulation.state import SIMULATION
from app.simulation.mine_model import MINE_ZONES

router = APIRouter(prefix="/api/workers", tags=["Workers"])


class AssignPayload(BaseModel):
    zone_id: int


@router.get("")
def list_workers() -> List[Dict[str, Any]]:
    results = []
    for wid, w in SIMULATION.workers.items():
        curr_zname = MINE_ZONES[w.current_zone_id].name if w.current_zone_id in MINE_ZONES else "Surface/Transit"
        asgn_zname = MINE_ZONES[w.assigned_zone_id].name if w.assigned_zone_id in MINE_ZONES else "Unassigned"
        results.append({
            "id": w.worker_id,
            "code": w.code,
            "name": w.name,
            "role": w.role,
            "assigned_zone_id": w.assigned_zone_id,
            "assigned_zone_name": asgn_zname,
            "current_zone_id": w.current_zone_id,
            "current_zone_name": curr_zname,
            "pos_x": round(w.pos_x, 2),
            "pos_y": round(w.pos_y, 2),
            "pos_z": round(w.pos_z, 2),
            "movement_status": w.movement_status,
            "safety_status": w.safety_status,
            "heart_rate": w.heart_rate,
            "tracking_active": w.tracking_active,
            "last_update": w.last_update.isoformat()
        })
    return results


@router.get("/{worker_id}")
def get_worker(worker_id: int) -> Dict[str, Any]:
    w = SIMULATION.workers.get(worker_id)
    if not w:
        raise HTTPException(status_code=404, detail="Worker not found")
    curr_zname = MINE_ZONES[w.current_zone_id].name if w.current_zone_id in MINE_ZONES else "Surface/Transit"
    asgn_zname = MINE_ZONES[w.assigned_zone_id].name if w.assigned_zone_id in MINE_ZONES else "Unassigned"
    return {
        "id": w.worker_id,
        "code": w.code,
        "name": w.name,
        "role": w.role,
        "assigned_zone_id": w.assigned_zone_id,
        "assigned_zone_name": asgn_zname,
        "current_zone_id": w.current_zone_id,
        "current_zone_name": curr_zname,
        "pos_x": round(w.pos_x, 2),
        "pos_y": round(w.pos_y, 2),
        "pos_z": round(w.pos_z, 2),
        "movement_status": w.movement_status,
        "safety_status": w.safety_status,
        "heart_rate": w.heart_rate,
        "tracking_active": w.tracking_active,
        "last_update": w.last_update.isoformat()
    }


@router.post("/{worker_id}/assign")
def assign_worker_zone(worker_id: int, payload: AssignPayload):
    w = SIMULATION.workers.get(worker_id)
    if not w:
        raise HTTPException(status_code=404, detail="Worker not found")
    if payload.zone_id not in MINE_ZONES:
        raise HTTPException(status_code=400, detail="Invalid zone ID")
    w.reset_to_zone(payload.zone_id)
    return {"message": f"Worker {w.name} reassigned to Zone {payload.zone_id}", "worker_id": worker_id}


@router.post("/{worker_id}/tracking")
def toggle_worker_tracking(worker_id: int):
    w = SIMULATION.workers.get(worker_id)
    if not w:
        raise HTTPException(status_code=404, detail="Worker not found")
    w.tracking_active = not w.tracking_active
    status = "Active" if w.tracking_active else "Tracking Lost / Offline"
    return {"message": f"Worker {w.name} tracking status: {status}", "tracking_active": w.tracking_active}
