"""
Analytics, Telemetry Trends, and Data Export API.
"""
from fastapi import APIRouter, Response
from typing import List, Dict, Any, Optional
from app.simulation.state import SIMULATION
from app.services.history_service import HistoryService

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/telemetry")
def get_telemetry_history():
    return SIMULATION.telemetry_history


@router.get("/export/csv")
def export_csv():
    csv_data = HistoryService.export_csv(limit=500)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=mine_telemetry_history.csv"}
    )


@router.get("/export/json")
def export_json():
    json_data = HistoryService.export_json(limit=500)
    return Response(
        content=json_data,
        media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=mine_telemetry_history.json"}
    )


@router.get("/report")
def get_safety_report():
    return HistoryService.generate_safety_report()
