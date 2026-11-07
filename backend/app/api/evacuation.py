"""
Emergency Evacuation and Egress Route Planning API.
"""
from fastapi import APIRouter
from typing import Dict, Any, List
from app.simulation.state import SIMULATION
from app.simulation.mine_model import MINE_NODES

router = APIRouter(prefix="/api/evacuation", tags=["Evacuation"])


@router.get("/plan")
def get_evacuation_plan() -> Dict[str, Any]:
    # Identify dangerous zones
    packet = SIMULATION.get_summary_packet()
    zones = packet["zones"]
    danger_zones = set()
    for z in zones:
        if z["ch4"] >= 1.5 or z["co"] >= 50.0 or z["o2"] <= 18.0 or z["temp"] >= 35.0 or z["water"] >= 1.8:
            danger_zones.add(z["id"])

    blocked_branches = SIMULATION.vent_network.blocked_tunnels

    w_positions = {
        wid: {"pos_x": w.pos_x, "pos_y": w.pos_y, "pos_z": w.pos_z, "name": w.name, "zone_id": w.current_zone_id}
        for wid, w in SIMULATION.workers.items()
    }

    routes = SIMULATION.pathfinder.find_evacuation_routes(w_positions, danger_zones, blocked_branches)

    safe_count = sum(1 for r in routes if not r["is_trapped"])
    trapped_count = sum(1 for r in routes if r["is_trapped"])

    safe_exits_list = [
        {"id": nid, "name": n.name, "pos": list(n.pos), "is_surface": n.is_surface, "is_refuge": n.is_refuge_chamber}
        for nid, n in MINE_NODES.items()
        if n.is_safe_exit
    ]

    return {
        "active_emergency": SIMULATION.scenarios.is_evacuation_active or len(danger_zones) > 0,
        "affected_zones": list(danger_zones),
        "blocked_tunnels": list(blocked_branches),
        "safe_exits": safe_exits_list,
        "total_workers": len(SIMULATION.workers),
        "workers_reachable": safe_count,
        "workers_trapped": trapped_count,
        "routes": routes
    }


@router.post("/start")
def start_evacuation():
    SIMULATION.scenarios.trigger_scenario("COMPLETE_MINE_EVACUATION", target_zone_id=1, duration_sec=600)
    return {"message": "Emergency mine evacuation sequence initiated."}


@router.post("/reset")
def reset_evacuation():
    for sid, sc in list(SIMULATION.scenarios.active_scenarios.items()):
        if sc.scenario_type == "COMPLETE_MINE_EVACUATION":
            SIMULATION.scenarios.stop_scenario(sid)

    # Return workers to initial zone centers
    for wid, w in SIMULATION.workers.items():
        w.reset_to_zone(w.assigned_zone_id)

    return {"message": "Evacuation reset. Personnel restored to assigned stations."}
