"""
Dashboard Summary and Central Statistics API.
"""
from fastapi import APIRouter
from app.simulation.state import SIMULATION
from app.schemas.schemas import DashboardStatsOut, ParameterSummary

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_dashboard_stats():
    packet = SIMULATION.get_summary_packet()
    zones = packet["zones"]
    
    # Calculate representative mine-wide averages
    avg_ch4 = sum(z["ch4"] for z in zones) / max(1, len(zones))
    avg_co = sum(z["co"] for z in zones) / max(1, len(zones))
    avg_o2 = sum(z["o2"] for z in zones) / max(1, len(zones))
    avg_temp = sum(z["temp"] for z in zones) / max(1, len(zones))
    avg_hum = sum(z["humidity"] for z in zones) / max(1, len(zones))
    avg_dust = sum(z["dust"] for z in zones) / max(1, len(zones))
    avg_water = sum(z["water"] for z in zones) / max(1, len(zones))

    params = {
        "ch4": {
            "name": "Methane (CH4)",
            "value": round(avg_ch4, 3),
            "unit": "%",
            "status": "EMERGENCY" if avg_ch4 >= 2.0 else "CRITICAL" if avg_ch4 >= 1.5 else "WARNING" if avg_ch4 >= 1.0 else "NORMAL",
            "min_safe": 0.0,
            "max_safe": 1.0
        },
        "co": {
            "name": "Carbon Monoxide (CO)",
            "value": round(avg_co, 1),
            "unit": "ppm",
            "status": "EMERGENCY" if avg_co >= 100.0 else "CRITICAL" if avg_co >= 50.0 else "WARNING" if avg_co >= 25.0 else "NORMAL",
            "min_safe": 0.0,
            "max_safe": 25.0
        },
        "o2": {
            "name": "Oxygen (O2)",
            "value": round(avg_o2, 1),
            "unit": "%",
            "status": "EMERGENCY" if avg_o2 <= 16.0 else "CRITICAL" if avg_o2 <= 18.0 else "WARNING" if avg_o2 <= 19.5 else "NORMAL",
            "min_safe": 19.5,
            "max_safe": 21.0
        },
        "temp": {
            "name": "Temperature",
            "value": round(avg_temp, 1),
            "unit": "°C",
            "status": "CRITICAL" if avg_temp >= 32.0 else "WARNING" if avg_temp >= 28.0 else "NORMAL",
            "min_safe": 18.0,
            "max_safe": 28.0
        },
        "humidity": {
            "name": "Relative Humidity",
            "value": round(avg_hum, 1),
            "unit": "%",
            "status": "WARNING" if avg_hum >= 85.0 else "NORMAL",
            "min_safe": 40.0,
            "max_safe": 85.0
        },
        "airflow": {
            "name": "Ventilation Airflow",
            "value": packet["total_mine_airflow_m3s"],
            "unit": "m³/s",
            "status": "CRITICAL" if packet["total_mine_airflow_m3s"] < 40.0 else "WARNING" if packet["total_mine_airflow_m3s"] < 80.0 else "NORMAL",
            "min_safe": 80.0,
            "max_safe": 200.0
        },
        "dust": {
            "name": "Dust Concentration",
            "value": round(avg_dust, 2),
            "unit": "mg/m³",
            "status": "CRITICAL" if avg_dust >= 8.0 else "WARNING" if avg_dust >= 4.0 else "NORMAL",
            "min_safe": 0.0,
            "max_safe": 4.0
        },
        "water": {
            "name": "Sump Water Level",
            "value": round(avg_water, 2),
            "unit": "m",
            "status": "CRITICAL" if avg_water >= 1.6 else "WARNING" if avg_water >= 0.9 else "NORMAL",
            "min_safe": 0.0,
            "max_safe": 0.9
        }
    }

    w_stats = packet["worker_stats"]
    f_running = sum(1 for f in packet["fans"] if f["is_running"])
    s_online = sum(1 for s in SIMULATION.sensors.values() if s.communication_status == "ONLINE")

    return {
        "overall_safety_index": packet["overall_safety_index"],
        "active_alerts_count": packet["active_alerts_count"],
        "critical_alerts_count": sum(1 for a in packet["active_alerts"] if a["severity"] in ["CRITICAL", "EMERGENCY"]),
        "warnings_count": sum(1 for a in packet["active_alerts"] if a["severity"] == "WARNING"),
        "total_workers": w_stats["total"],
        "workers_safe": w_stats["safe"],
        "workers_evacuating": w_stats["evacuating"],
        "workers_trapped": w_stats["trapped"],
        "total_fans": len(packet["fans"]),
        "fans_running": f_running,
        "total_sensors": len(SIMULATION.sensors),
        "sensors_online": s_online,
        "system_power_kw": packet["total_power_kw"],
        "mine_airflow_m3s": packet["total_mine_airflow_m3s"],
        "control_mode": packet["control_mode"],
        "simulation_speed": packet["speed_multiplier"],
        "simulation_running": packet["is_running"],
        "parameters": params,
        "top_alerts": packet["active_alerts"][:6],
        "zone_summaries": zones,
        "last_controller_reason": packet["last_controller_reason"]
    }
