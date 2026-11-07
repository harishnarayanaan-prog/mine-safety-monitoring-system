"""
Graph-Based Emergency Evacuation and Route Planning.
Implements Dijkstra's shortest path algorithm with dynamic hazard weighting and obstruction avoidance.
"""
import heapq
import math
from typing import Dict, List, Optional, Set, Tuple
from app.simulation.mine_model import MINE_NODES, MINE_BRANCHES, TunnelNode, TunnelBranch


class MinePathfinder:
    """
    Computes optimal escape trajectories through the underground tunnel network.
    """
    def __init__(self):
        self.nodes = MINE_NODES
        self.branches = MINE_BRANCHES
        self.adjacency: Dict[str, List[Tuple[str, float, str]]] = {}
        self._build_graph()

    def _build_graph(self):
        self.adjacency = {nid: [] for nid in self.nodes}
        for b in self.branches:
            # Undirected bidirectional tunnel branches
            self.adjacency[b.from_node].append((b.to_node, b.length_m, b.id))
            self.adjacency[b.to_node].append((b.from_node, b.length_m, b.id))

    def find_evacuation_routes(
        self,
        worker_positions: Dict[int, Dict[str, Any]],
        danger_zones: Set[int],
        blocked_tunnels: Set[str]
    ) -> List[Dict[str, Any]]:
        """
        Calculates the safest escape route for each underground worker.
        """
        # Node IDs of safe exits and refuge chambers
        safe_exits = [nid for nid, node in self.nodes.items() if node.is_safe_exit]

        results = []

        for wid, w_info in worker_positions.items():
            curr_pos = (w_info["pos_x"], w_info["pos_y"], w_info["pos_z"])
            assigned_zone = w_info.get("zone_id", 1)

            # Find nearest node in network
            start_node_id = self._find_nearest_node(curr_pos)

            best_route = None
            lowest_cost = float('inf')

            # Search lowest-cost path to any safe exit
            for exit_id in safe_exits:
                route, dist, hazard = self.dijkstra_shortest_path(
                    start_node=start_node_id,
                    target_node=exit_id,
                    danger_zones=danger_zones,
                    blocked_branches=blocked_tunnels
                )
                if route is not None:
                    # Prefer surface exits over refuge chambers if accessible, but factor distance + hazard
                    exit_bonus = 0 if self.nodes[exit_id].is_surface else 40.0
                    total_score = dist + hazard + exit_bonus
                    if total_score < lowest_cost:
                        lowest_cost = total_score
                        # Construct 3D path coordinates
                        path_coords = [list(self.nodes[nid].pos) for nid in route]
                        # Prepend current worker exact coordinate
                        path_coords.insert(0, list(curr_pos))

                        best_route = {
                            "worker_id": wid,
                            "worker_name": w_info["name"],
                            "start_zone_id": assigned_zone,
                            "exit_node_id": exit_id,
                            "exit_name": self.nodes[exit_id].name,
                            "is_trapped": False,
                            "path": path_coords,
                            "total_distance_m": round(dist, 1),
                            "hazard_score": round(hazard, 1),
                            "estimated_time_sec": round(dist / 1.2, 1)  # Walk speed ~ 1.2 m/s
                        }

            if best_route is None:
                # Trapped!
                results.append({
                    "worker_id": wid,
                    "worker_name": w_info["name"],
                    "start_zone_id": assigned_zone,
                    "exit_node_id": "NONE",
                    "exit_name": "NO SAFE ROUTE DETECTED (TRAPPED)",
                    "is_trapped": True,
                    "path": [list(curr_pos)],
                    "total_distance_m": 0.0,
                    "hazard_score": 999.0,
                    "estimated_time_sec": 0.0
                })
            else:
                results.append(best_route)

        return results

    def dijkstra_shortest_path(
        self,
        start_node: str,
        target_node: str,
        danger_zones: Set[int],
        blocked_branches: Set[str]
    ) -> Tuple[Optional[List[str]], float, float]:
        """
        Dijkstra search penalizing hazardous zones and blocked corridors.
        """
        pq = [(0.0, 0.0, start_node, [start_node])]
        visited = set()

        while pq:
            cost, true_dist, current, path = heapq.heappop(pq)

            if current == target_node:
                hazard_cost = cost - true_dist
                return (path, true_dist, hazard_cost)

            if current in visited:
                continue
            visited.add(current)

            for neighbor, length, branch_id in self.adjacency.get(current, []):
                if branch_id in blocked_branches:
                    continue  # Tunnel physically impassable

                neighbor_node = self.nodes[neighbor]
                hazard_penalty = 0.0
                if neighbor_node.zone_id in danger_zones:
                    hazard_penalty = 500.0  # Heavily discourage routing through toxic/fire zones

                edge_cost = length + hazard_penalty
                new_cost = cost + edge_cost
                new_dist = true_dist + length

                heapq.heappush(pq, (new_cost, new_dist, neighbor, path + [neighbor]))

        return (None, 0.0, 0.0)

    def _find_nearest_node(self, pos: Tuple[float, float, float]) -> str:
        best_nid = "HUB_CENTRAL"
        min_d = float('inf')
        for nid, node in self.nodes.items():
            dx = node.pos[0] - pos[0]
            dy = node.pos[1] - pos[1]
            dz = node.pos[2] - pos[2]
            d = dx*dx + dy*dy + dz*dz
            if d < min_d:
                min_d = d
                best_nid = nid
        return best_nid
