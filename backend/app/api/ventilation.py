"""
Intelligent Ventilation System Control and Status API.
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.simulation.state import SIMULATION

router = APIRouter(prefix="/api/ventilation", tags=["Ventilation"])


class FanControlPayload(BaseModel):
    is_running: Optional[bool] = None
    speed_percent: Optional[float] = None
    fault_type: Optional[str] = None


class DamperControlPayload(BaseModel):
    opening_percent: float


class ModePayload(BaseModel):
    mode: str  # AUTO, MANUAL


@router.get("/fans")
def list_fans():
    return [
        {
            "id": f.fan_id,
            "code": f.code,
            "name": f.name,
            "type": f.fan_type,
            "is_running": f.is_running,
            "speed_percent": f.speed_percent,
            "airflow_m3s": round(f.current_airflow_m3s, 1),
            "power_kw": round(f.current_power_kw, 1),
            "status": f.status,
            "fault_type": f.fault_type
        }
        for f in SIMULATION.vent_network.fans.values()
    ]


@router.get("/dampers")
def list_dampers():
    return [
        {
            "id": d.damper_id,
            "code": d.code,
            "name": d.name,
            "tunnel_code": d.tunnel_code,
            "opening_percent": d.opening_percent,
            "is_auto": d.is_auto,
            "status": d.status
        }
        for d in SIMULATION.vent_network.dampers.values()
    ]


@router.post("/fans/{fan_code}/control")
def control_fan(fan_code: str, payload: FanControlPayload):
    try:
        action = SIMULATION.controller.manual_control_fan(
            fan_code=fan_code,
            is_running=payload.is_running,
            speed=payload.speed_percent
        )
        if payload.fault_type is not None:
            fan = SIMULATION.vent_network.fans.get(fan_code)
            if fan:
                fan.set_control(fault=payload.fault_type)
        return {"message": "Fan command executed", "action": action}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/dampers/{damper_code}/control")
def control_damper(damper_code: str, payload: DamperControlPayload):
    try:
        action = SIMULATION.controller.manual_control_damper(
            damper_code=damper_code,
            opening=payload.opening_percent
        )
        return {"message": "Damper command executed", "action": action}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/mode")
def set_control_mode(payload: ModePayload):
    if payload.mode not in ["AUTO", "MANUAL"]:
        raise HTTPException(status_code=400, detail="Mode must be AUTO or MANUAL")
    SIMULATION.controller.set_mode(payload.mode)
    return {"message": f"Control mode set to {payload.mode}", "mode": payload.mode}


@router.get("/actions")
def get_control_actions():
    return SIMULATION.controller.action_history
