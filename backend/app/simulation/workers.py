"""
Virtual Underground Worker Telemetry & Biometrics Simulator.
Simulates worker positioning, patrol motion, evacuation navigation, and vital signs.
"""
import random
import math
from datetime import datetime
from typing import Dict, List, Optional, Tuple, Any
from app.simulation.mine_model import MINE_ZONES


class WorkerSimulator:
    def __init__(
        self,
        worker_id: int,
        code: str,
        name: str,
        role: str,
        assigned_zone_id: int,
        base_pos: Tuple[float, float, float]
    ):
        self.worker_id = worker_id
        self.code = code
        self.name = name
        self.role = role
        self.assigned_zone_id = assigned_zone_id
        self.current_zone_id = assigned_zone_id
        self.pos_x = base_pos[0] + random.uniform(-4.0, 4.0)
        self.pos_y = base_pos[1] + random.uniform(-4.0, 4.0)
        self.pos_z = base_pos[2]
        self.base_pos = base_pos
        self.movement_status = "STATIONARY"  # STATIONARY, MOVING, EVACUATING, TRAPPED, EVACUATED
        self.safety_status = "SAFE"          # SAFE, WARNING, CRITICAL
        self.heart_rate = random.randint(70, 82)
        self.last_update = datetime.utcnow()
        self.tracking_active = True

        # Evacuation trajectory state
        self.active_path: List[List[float]] = []
        self.path_index: int = 0
        self.evac_target_name: str = ""

    def set_evacuation_path(self, path: List[List[float]], exit_name: str):
        if not path or len(path) <= 1:
            self.movement_status = "TRAPPED"
            self.safety_status = "CRITICAL"
            self.heart_rate = random.randint(125, 155)
            return

        self.active_path = path
        self.path_index = 0
        self.evac_target_name = exit_name
        self.movement_status = "EVACUATING"
        self.safety_status = "WARNING"
        self.heart_rate = random.randint(110, 135)

    def reset_to_zone(self, zone_id: int):
        self.assigned_zone_id = zone_id
        self.current_zone_id = zone_id
        cfg = MINE_ZONES[zone_id]
        self.base_pos = cfg.center
        self.pos_x = cfg.center[0] + random.uniform(-3.0, 3.0)
        self.pos_y = cfg.center[1] + random.uniform(-3.0, 3.0)
        self.pos_z = cfg.center[2]
        self.movement_status = "STATIONARY"
        self.safety_status = "SAFE"
        self.heart_rate = random.randint(70, 82)
        self.active_path = []
        self.path_index = 0

    def step(self, is_evacuation: bool, zone_hazard_levels: Dict[int, str], dt: float):
        """
        Advances worker kinematics and biometric signs.
        """
        self.last_update = datetime.utcnow()

        if not self.tracking_active:
            return

        # Check ambient zone hazard
        current_hazard = zone_hazard_levels.get(self.current_zone_id, "NORMAL")
        if current_hazard in ["CRITICAL", "EMERGENCY"]:
            self.safety_status = "CRITICAL"
            self.heart_rate = min(160, self.heart_rate + random.randint(1, 3))
        elif current_hazard == "WARNING":
            self.safety_status = "WARNING"
            self.heart_rate = max(90, min(125, self.heart_rate + random.randint(-1, 2)))
        elif self.movement_status not in ["EVACUATING", "TRAPPED"]:
            self.safety_status = "SAFE"
            self.heart_rate = max(65, min(85, self.heart_rate + random.randint(-1, 1)))

        # Evacuation motion along Dijkstra path
        if self.movement_status == "EVACUATING" and self.active_path:
            if self.path_index < len(self.active_path):
                target_pt = self.active_path[self.path_index]
                dx = target_pt[0] - self.pos_x
                dy = target_pt[1] - self.pos_y
                dz = target_pt[2] - self.pos_z
                dist = math.sqrt(dx*dx + dy*dy + dz*dz)

                # Move at 1.8 m/s escape run
                step_dist = 1.8 * dt
                if dist <= step_dist:
                    self.pos_x = target_pt[0]
                    self.pos_y = target_pt[1]
                    self.pos_z = target_pt[2]
                    self.path_index += 1
                    if self.path_index >= len(self.active_path):
                        # Reached safe exit!
                        self.movement_status = "EVACUATED"
                        self.safety_status = "SAFE"
                        self.heart_rate = 95
                else:
                    self.pos_x += (dx / dist) * step_dist
                    self.pos_y += (dy / dist) * step_dist
                    self.pos_z += (dz / dist) * step_dist
            return

        # Normal patrol / working movement
        if not is_evacuation and self.movement_status != "EVACUATED":
            if random.random() < 0.25:
                # Small random patrol displacement inside stope
                self.movement_status = "MOVING"
                self.pos_x += random.uniform(-0.6, 0.6) * dt
                self.pos_y += random.uniform(-0.6, 0.6) * dt
                # Keep near zone center
                cx, cy, cz = self.base_pos
                self.pos_x = max(cx - 8.0, min(cx + 8.0, self.pos_x))
                self.pos_y = max(cy - 8.0, min(cy + 8.0, self.pos_y))
            else:
                self.movement_status = "STATIONARY"


def create_default_worker_roster() -> Dict[int, WorkerSimulator]:
    """
    Spawns 16 virtual mine workers distributed across active zones.
    """
    roster_data = [
        (1, "WRK-101", "Alexei Volkov", "Lead Shearer Operator", 1),
        (2, "WRK-102", "Darius Thorne", "Roof Bolter Specialist", 1),
        (3, "WRK-103", "Mateo Silva", "Face Support Technician", 1),
        (4, "WRK-201", "Caleb Wright", "Blasting Specialist", 2),
        (5, "WRK-202", "Lukas Novak", "Drill Rig Operator", 2),
        (6, "WRK-203", "Aiden Clarke", "Heading Mucker Driver", 2),
        (7, "WRK-301", "Evelyn Reed", "High-Voltage Substation Electrician", 3),
        (8, "WRK-302", "Kwame Mensah", "Battery Charging Tech", 3),
        (9, "WRK-401", "Vikram Patel", "Chief Dewatering Engineer", 4),
        (10, "WRK-402", "Jonas Lindqvist", "Sludge Sump Operator", 4),
        (11, "WRK-501", "Gareth Bowen", "Belt Conveyor Mechanic", 5),
        (12, "WRK-502", "Tomasz Garcia", "Chute Transfer Inspector", 5),
        (13, "WRK-601", "Siddharth Rao", "Deep Stope Senior Miner", 6),
        (14, "WRK-602", "Jackson Hayes", "Deep Extraction Tech", 6),
        (15, "WRK-001", "Dr. Sarah Mitchell", "Underground Safety Inspector", 1),
        (16, "WRK-002", "Kenji Takahashi", "Mine Geotechnical Engineer", 2),
    ]

    workers = {}
    for wid, code, name, role, zid in roster_data:
        cfg = MINE_ZONES[zid]
        workers[wid] = WorkerSimulator(
            worker_id=wid,
            code=code,
            name=name,
            role=role,
            assigned_zone_id=zid,
            base_pos=cfg.center
        )
    return workers
