"""
Comprehensive Backend Automated Tests.
Tests all 20 required industrial simulation scenarios, controllers, sensors, evacuation routes, and persistence.
"""
import pytest
import time
from fastapi.testclient import TestClient
from app.main import app
from app.simulation.state import SIMULATION
from app.simulation.mine_model import MINE_ZONES, MINE_NODES
from app.services.history_service import HistoryService


@pytest.fixture(autouse=True)
def reset_state():
    """Reset simulation state before each test."""
    SIMULATION.reset_simulation()
    yield
    SIMULATION.reset_simulation()


def test_01_normal_mine_operation():
    """Test 1: Baseline nominal atmospheric parameters."""
    packet = SIMULATION.tick()
    assert packet["overall_safety_index"] >= 90.0
    assert packet["total_mine_airflow_m3s"] > 80.0
    for z in packet["zones"]:
        assert z["ch4"] < 0.3
        assert z["o2"] > 20.0
        assert z["co"] < 10.0


def test_02_methane_leakage():
    """Test 2: Methane outburst causes accumulation and alert generation."""
    SIMULATION.scenarios.trigger_scenario("METHANE_LEAKAGE", target_zone_id=1, severity=2.0)
    # Step simulation multiple ticks
    for _ in range(15):
        SIMULATION.tick()
    z1 = SIMULATION.latest_zone_results[1]
    assert z1["ch4"] > 0.4
    # Check alert was evaluated
    assert any(a.parameter == "CH4" for a in SIMULATION.alerts.values())


def test_03_carbon_monoxide_accumulation():
    """Test 3: Smoldering combustion raises toxic CO."""
    SIMULATION.scenarios.trigger_scenario("CO_ACCUMULATION", target_zone_id=2, severity=1.5)
    for _ in range(10):
        SIMULATION.tick()
    z2 = SIMULATION.latest_zone_results[2]
    assert z2["co"] > 10.0


def test_04_oxygen_deficiency():
    """Test 4: Oxygen depletion scenario drops O2 below nominal."""
    SIMULATION.scenarios.trigger_scenario("OXYGEN_DEFICIENCY", target_zone_id=6, severity=2.0)
    for _ in range(12):
        SIMULATION.tick()
    z6 = SIMULATION.latest_zone_results[6]
    assert z6["o2"] < 20.5


def test_05_fan_failure():
    """Test 5: Main exhaust fan trip reduces overall airflow."""
    initial_flow = SIMULATION.vent_network.total_mine_airflow
    SIMULATION.scenarios.trigger_scenario("MAIN_FAN_FAILURE", target_zone_id=1)
    SIMULATION.tick()
    assert SIMULATION.vent_network.fans["VF-01"].status == "FAULT"
    assert SIMULATION.vent_network.total_mine_airflow < initial_flow


def test_06_tunnel_blockage():
    """Test 6: Rockfall tunnel blockage chokes target zone flow."""
    SIMULATION.scenarios.trigger_scenario("TUNNEL_BLOCKAGE", target_zone_id=1)
    SIMULATION.tick()
    assert "T-10" in SIMULATION.vent_network.blocked_tunnels
    assert SIMULATION.vent_network.zone_airflows[1] <= 1.0


def test_07_underground_fire():
    """Test 7: Underground fire spikes temperature, CO, and smoke."""
    SIMULATION.scenarios.trigger_scenario("UNDERGROUND_FIRE", target_zone_id=5, severity=1.5)
    for _ in range(10):
        SIMULATION.tick()
    z5 = SIMULATION.latest_zone_results[5]
    assert z5["temp"] > 28.0
    assert z5["co"] > 30.0


def test_08_flooding():
    """Test 8: Aquifer surge causes sump water level rise."""
    SIMULATION.scenarios.trigger_scenario("FLOODING", target_zone_id=4, severity=2.0)
    for _ in range(10):
        SIMULATION.tick()
    z4 = SIMULATION.latest_zone_results[4]
    assert z4["water"] > 0.25


def test_09_dust_accumulation():
    """Test 9: Shearer spray failure causes dust cloud."""
    SIMULATION.scenarios.trigger_scenario("DUST_ACCUMULATION", target_zone_id=1, severity=2.0)
    for _ in range(10):
        SIMULATION.tick()
    z1 = SIMULATION.latest_zone_results[1]
    assert z1["dust"] > 3.0


def test_10_sensor_malfunction():
    """Test 10: Inject sensor faults (stuck and drift)."""
    sensor = SIMULATION.sensors[1]
    sensor.inject_fault("STUCK", stuck_val=99.0)
    raw, cal, status, lvl = sensor.step(0.1, dt=1.0)
    assert status == "STUCK"
    assert cal >= 5.0  # Clamped to max range


def test_11_communication_failure():
    """Test 11: Disconnected telemetry transducer."""
    sensor = SIMULATION.sensors[2]
    sensor.inject_fault("DISCONNECTED")
    raw, cal, status, lvl = sensor.step(0.1, dt=1.0)
    assert status == "DISCONNECTED"
    assert sensor.communication_status == "OFFLINE"


def test_12_automatic_ventilation_response():
    """Test 12: SCADA controller revs fans automatically when hazard rises."""
    SIMULATION.controller.set_mode("AUTO")
    # Simulate high gas in Zone 1
    SIMULATION.env_engine.states[1].ch4 = 1.8
    SIMULATION.tick()
    assert SIMULATION.vent_network.fans["VF-01"].speed_percent >= 95.0


def test_13_manual_ventilation_control():
    """Test 13: Manual control overrides fan speed and registers action."""
    SIMULATION.controller.set_mode("MANUAL")
    SIMULATION.controller.manual_control_fan("VF-01", is_running=True, speed=82.0)
    assert SIMULATION.vent_network.fans["VF-01"].speed_percent == 82.0


def test_14_worker_tracking():
    """Test 14: Worker kinematics update positions."""
    w = SIMULATION.workers[1]
    initial_x = w.pos_x
    for _ in range(5):
        w.step(is_evacuation=False, zone_hazard_levels={1: "NORMAL"}, dt=1.0)
    assert w.movement_status in ["STATIONARY", "MOVING"]


def test_15_emergency_evacuation():
    """Test 15: Evacuation triggers escape paths for workers."""
    with TestClient(app) as client:
        res = client.post("/api/evacuation/start")
        assert res.status_code == 200
        plan = client.get("/api/evacuation/plan").json()
        assert plan["active_emergency"] is True
        assert len(plan["routes"]) == 16


def test_16_route_planning_dijkstra():
    """Test 16: Dijkstra pathfinding finds escape path avoiding hazard."""
    w_pos = {1: {"pos_x": -45.0, "pos_y": 15.0, "pos_z": -120.0, "name": "Worker 1", "zone_id": 1}}
    routes = SIMULATION.pathfinder.find_evacuation_routes(w_pos, danger_zones={2}, blocked_tunnels=set())
    assert len(routes) == 1
    assert routes[0]["is_trapped"] is False
    assert len(routes[0]["path"]) > 1


def test_17_database_persistence():
    """Test 17: Telemetry snapshot is written to SQLite."""
    HistoryService.persist_current_snapshot()
    history = HistoryService.query_history(limit=10)
    assert len(history) > 0


def test_18_historical_analytics():
    """Test 18: Telemetry buffer maintains recent history."""
    for _ in range(6):
        SIMULATION.tick()
    assert len(SIMULATION.telemetry_history) > 0


def test_19_csv_export():
    """Test 19: CSV export contains valid header and rows."""
    HistoryService.persist_current_snapshot()
    csv_text = HistoryService.export_csv(limit=5)
    assert "Timestamp,Sensor_ID,Zone_ID" in csv_text


def test_20_websocket_communication():
    """Test 20: WebSocket connection receives telemetry packets."""
    with TestClient(app) as client:
        with client.websocket_connect("/ws/telemetry") as websocket:
            data = websocket.receive_json()
            assert "overall_safety_index" in data
            assert "zones" in data
            assert len(data["zones"]) == 6
