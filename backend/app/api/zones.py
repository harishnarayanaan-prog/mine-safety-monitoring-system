"""
Mine Zones and 3D Topology API.
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.simulation.state import SIMULATION
from app.simulation.mine_model import MINE_ZONES, MINE_NODES, MINE_BRANCHES

router = APIRouter(prefix="/api/zones", tags=["Zones"])


@router.get("")
def list_zones() -> List[Dict[str, Any]]:
    packet = SIMULATION.get_summary_packet()
    return packet["zones"]


@router.get("/{zone_id}")
def get_zone_detail(zone_id: int) -> Dict[str, Any]:
    packet = SIMULATION.get_summary_packet()
    for z in packet["zones"]:
        if z["id"] == zone_id:
            # Add zone sensors
            z_sensors = [
                {
                    "id": s.sensor_id,
                    "code": s.code,
                    "type": s.sensor_type,
                    "unit": s.unit,
                    "status": s.status,
                    "last_reading": s.last_reading
                }
                for s in SIMULATION.sensors.values()
                if s.zone_id == zone_id
            ]
            z_workers = [
                {
                    "id": w.worker_id,
                    "code": w.code,
                    "name": w.name,
                    "role": w.role,
                    "movement_status": w.movement_status,
                    "safety_status": w.safety_status,
                    "heart_rate": w.heart_rate
                }
                for w in SIMULATION.workers.values()
                if w.current_zone_id == zone_id
            ]
            z_copy = dict(z)
            z_copy["sensors"] = z_sensors
            z_copy["workers"] = z_workers
            return z_copy

    raise HTTPException(status_code=404, detail="Zone not found")


@router.get("/topology/nodes")
def get_topology_nodes():
    return [
        {
            "id": n.id,
            "name": n.name,
            "pos": list(n.pos),
            "is_surface": n.is_surface,
            "is_safe_exit": n.is_safe_exit,
            "is_refuge_chamber": n.is_refuge_chamber,
            "zone_id": n.zone_id
        }
        for n in MINE_NODES.values()
    ]


@router.get("/topology/branches")
def get_topology_branches():
    return [
        {
            "id": b.id,
            "name": b.name,
            "from_node": b.from_node,
            "to_node": b.to_node,
            "length_m": b.length_m,
            "cross_section_m2": b.cross_section_m2,
            "is_blocked": b.id in SIMULATION.vent_network.blocked_tunnels,
            "damper_code": b.damper_code,
            "has_fan": b.has_fan
        }
        for b in MINE_BRANCHES
    ]
