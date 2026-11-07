"""
Centralized Safety Alert Monitoring API.
"""
from datetime import datetime
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.simulation.state import SIMULATION

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


class AckPayload(BaseModel):
    alert_id: int


@router.get("/active")
def list_active_alerts():
    return [a.to_dict() for a in SIMULATION.alerts.values() if not a.is_resolved]


@router.get("/history")
def list_alert_history():
    return [a.to_dict() for a in reversed(SIMULATION.alert_history)]


@router.post("/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: int):
    alert = SIMULATION.alerts.get(alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Active alert not found")
    alert.is_acknowledged = True
    alert.acknowledged_at = datetime.utcnow()
    return {"message": f"Alert {alert.alert_code} acknowledged", "alert": alert.to_dict()}


@router.post("/{alert_id}/resolve")
def resolve_alert(alert_id: int):
    alert = SIMULATION.alerts.get(alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_resolved = True
    alert.resolved_at = datetime.utcnow()
    if alert_id in SIMULATION.alerts:
        del SIMULATION.alerts[alert_id]
    return {"message": f"Alert {alert.alert_code} resolved", "alert_id": alert_id}
