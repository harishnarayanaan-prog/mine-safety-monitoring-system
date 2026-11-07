"""
Emergency Scenario Simulator API.
Supports the 12 disaster and fault scenarios.
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.simulation.state import SIMULATION

router = APIRouter(prefix="/api/scenarios", tags=["Emergency Scenarios"])

VALID_SCENARIOS = [
    "METHANE_LEAKAGE",
    "CO_ACCUMULATION",
    "OXYGEN_DEFICIENCY",
    "MAIN_FAN_FAILURE",
    "AUX_FAN_FAILURE",
    "TUNNEL_BLOCKAGE",
    "UNDERGROUND_FIRE",
    "FLOODING",
    "DUST_ACCUMULATION",
    "SENSOR_FAILURES",
    "COMMUNICATION_FAILURE",
    "COMPLETE_MINE_EVACUATION"
]


class TriggerPayload(BaseModel):
    scenario_type: str
    target_zone_id: Optional[int] = 1
    severity: float = 1.0
    duration_sec: int = 300


@router.get("/active")
def list_active_scenarios():
    return [
        {
            "id": sc.scenario_id,
            "type": sc.scenario_type,
            "target_zone_id": sc.target_zone_id,
            "severity": sc.severity,
            "duration_sec": sc.duration_sec,
            "remaining_sec": round(sc.remaining_sec, 1),
            "is_active": sc.is_active,
            "start_time": sc.start_time.isoformat(),
            "description": sc.description,
            "event_log": sc.event_log
        }
        for sc in SIMULATION.scenarios.active_scenarios.values()
    ]


@router.get("/catalog")
def list_scenario_catalog():
    return [
        {
            "type": "METHANE_LEAKAGE",
            "name": "Methane (CH4) Outburst / Gas Ingress",
            "category": "ATMOSPHERIC",
            "default_zone": 1,
            "description": "Rapid desorption and outburst of explosive methane in working face",
            "hazards": ["Explosive atmosphere (>2.0% LEL)", "Oxygen displacement"]
        },
        {
            "type": "CO_ACCUMULATION",
            "name": "Carbon Monoxide Smoldering Accumulation",
            "category": "TOXIC_GAS",
            "default_zone": 2,
            "description": "Slow spontaneous coal combustion producing lethal carbon monoxide",
            "hazards": ["Toxic asphyxiation (>50 ppm)", "Poisoning"]
        },
        {
            "type": "OXYGEN_DEFICIENCY",
            "name": "Stagnant Oxygen Depletion",
            "category": "ATMOSPHERIC",
            "default_zone": 6,
            "description": "Inadequate air delivery causing O2 drop below 18% in deep headings",
            "hazards": ["Hypoxia", "Unconsciousness"]
        },
        {
            "type": "MAIN_FAN_FAILURE",
            "name": "Main Upcast Surface Fan Trip",
            "category": "EQUIPMENT",
            "default_zone": 1,
            "description": "Sudden motor burnout of surface fan VF-01 stalling primary mine exhaust",
            "hazards": ["Immediate airflow drop across whole mine", "Widespread toxic gas buildup"]
        },
        {
            "type": "AUX_FAN_FAILURE",
            "name": "Auxiliary Booster Fan Stoppage",
            "category": "EQUIPMENT",
            "default_zone": 6,
            "description": "Mechanical blade failure of localized auxiliary fan in deep section",
            "hazards": ["Loss of dead-end face sweeping"]
        },
        {
            "type": "TUNNEL_BLOCKAGE",
            "name": "Roof Fall & Rockfall Drift Blockage",
            "category": "GEOTECHNICAL",
            "default_zone": 1,
            "description": "Roof collapse obstructing intake airway T-10, choking airflow",
            "hazards": ["Path obstruction", "Air circuit restriction"]
        },
        {
            "type": "UNDERGROUND_FIRE",
            "name": "Belt Conveyor / Electrical Fire",
            "category": "FIRE",
            "default_zone": 5,
            "description": "High-intensity friction belt fire generating extreme heat, smoke, and CO",
            "hazards": ["Thermal radiation (>60°C)", "Dense smoke", "High CO & CO2"]
        },
        {
            "type": "FLOODING",
            "name": "Subterranean Aquifer Inrush / Flooding",
            "category": "HYDROLOGICAL",
            "default_zone": 4,
            "description": "Sudden surge in water inflow overwhelming sump dewatering capacity",
            "hazards": ["Submersion of lowest levels", "Electrical short circuits"]
        },
        {
            "type": "DUST_ACCUMULATION",
            "name": "High Dust Shearer Cutting Surge",
            "category": "EXPLOSIVE_DUST",
            "default_zone": 1,
            "description": "Water suppression spray failure at shearer drum, causing dense dust cloud",
            "hazards": ["Explosive coal dust accumulation", "Severe respiratory danger"]
        },
        {
            "type": "SENSOR_FAILURES",
            "name": "Multiple Simultaneous Sensor Malfunctions",
            "category": "INSTRUMENTATION",
            "default_zone": 3,
            "description": "Erratic noisy jitter and stuck readings on instrumentation nodes",
            "hazards": ["Loss of reliable telemetry"]
        },
        {
            "type": "COMMUNICATION_FAILURE",
            "name": "Telemetry Network Bus Cable Severance",
            "category": "TELECOMMUNICATION",
            "default_zone": 2,
            "description": "Industrial RS-485 / Ethernet loop rupture, dropping sensors offline",
            "hazards": ["Complete blind spot in affected zone"]
        },
        {
            "type": "COMPLETE_MINE_EVACUATION",
            "name": "Full Mine Emergency Evacuation Alarm",
            "category": "PROCEDURAL",
            "default_zone": 1,
            "description": "Broadcasts evacuation order to all underground personnel",
            "hazards": ["Personnel navigating through egress routes"]
        }
    ]


@router.post("/trigger")
def trigger_scenario(payload: TriggerPayload):
    if payload.scenario_type not in VALID_SCENARIOS:
        raise HTTPException(status_code=400, detail=f"Invalid scenario type. Must be one of {VALID_SCENARIOS}")

    inst = SIMULATION.scenarios.trigger_scenario(
        scenario_type=payload.scenario_type,
        target_zone_id=payload.target_zone_id,
        severity=payload.severity,
        duration_sec=payload.duration_sec
    )
    return {
        "message": f"Scenario {payload.scenario_type} triggered successfully",
        "scenario_id": inst.scenario_id,
        "target_zone": inst.target_zone_id,
        "severity": inst.severity,
        "duration_sec": inst.duration_sec
    }


@router.post("/{scenario_id}/stop")
def stop_scenario(scenario_id: int):
    success = SIMULATION.scenarios.stop_scenario(scenario_id)
    if not success:
        raise HTTPException(status_code=404, detail="Active scenario not found")
    return {"message": f"Scenario {scenario_id} stopped", "scenario_id": scenario_id}


@router.post("/reset")
def reset_all_scenarios():
    SIMULATION.scenarios.reset_all()
    return {"message": "All emergency scenarios cleared"}
