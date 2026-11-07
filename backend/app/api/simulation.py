"""
Simulation Control and Configuration API.
"""
import random
from fastapi import APIRouter, HTTPException
from typing import Dict, Any, Optional
from pydantic import BaseModel
from app.simulation.state import SIMULATION

router = APIRouter(prefix="/api/simulation", tags=["Simulation Control"])


class ControlPayload(BaseModel):
    action: str  # start, pause, resume, reset, step
    speed_multiplier: Optional[float] = None
    seed: Optional[int] = None


@router.get("/status")
def get_simulation_status():
    return {
        "is_running": SIMULATION.is_running,
        "speed_multiplier": SIMULATION.speed_multiplier,
        "total_ticks": SIMULATION.total_ticks,
        "sim_time": round(SIMULATION.sim_time, 1),
        "control_mode": SIMULATION.controller.control_mode,
        "overall_safety_index": SIMULATION.overall_safety_index,
        "active_scenarios_count": len(SIMULATION.scenarios.active_scenarios)
    }


@router.post("/control")
def control_simulation(payload: ControlPayload):
    action = payload.action.lower()

    if action == "start" or action == "resume":
        SIMULATION.is_running = True
    elif action == "pause":
        SIMULATION.is_running = False
    elif action == "reset":
        SIMULATION.reset_simulation()
    elif action == "step":
        SIMULATION.tick()
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use start, pause, resume, reset, or step.")

    if payload.speed_multiplier is not None:
        SIMULATION.set_speed(payload.speed_multiplier)

    if payload.seed is not None:
        random.seed(payload.seed)

    return {
        "message": f"Simulation action '{action}' executed",
        "is_running": SIMULATION.is_running,
        "speed_multiplier": SIMULATION.speed_multiplier
    }
