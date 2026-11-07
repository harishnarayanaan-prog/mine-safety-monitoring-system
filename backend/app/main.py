"""
FastAPI Main Application.
Starts simulation background loop, WebSocket broadcaster, and REST endpoints.
"""
import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.database.init_db import initialize_database
from app.simulation.state import SIMULATION
from app.websocket.manager import WS_MANAGER
from app.services.history_service import HistoryService

from app.api import (
    dashboard,
    zones,
    sensors,
    workers,
    ventilation,
    alerts,
    scenarios,
    evacuation,
    analytics,
    simulation
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("mine_safety.main")


async def simulation_background_loop():
    """
    Background worker driving the physics engine and WebSocket telemetry broadcasting.
    """
    logger.info("Starting simulation tick background worker loop...")
    tick_count = 0
    while True:
        try:
            # Base sleep interval ~ 1.0s / speed_multiplier
            sleep_duration = max(0.1, 1.0 / SIMULATION.speed_multiplier)
            await asyncio.sleep(sleep_duration)

            if SIMULATION.is_running:
                packet = SIMULATION.tick(base_dt=1.0)
                tick_count += 1

                # Broadcast live state packet to all connected frontends
                await WS_MANAGER.broadcast(packet)

                # Persist historical database snapshot every 10 ticks
                if tick_count % 10 == 0:
                    HistoryService.persist_current_snapshot()

        except asyncio.CancelledError:
            logger.info("Simulation worker loop cancelled.")
            break
        except Exception as e:
            logger.error(f"Error in simulation tick loop: {e}", exc_info=True)
            await asyncio.sleep(1.0)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize Database
    initialize_database()
    # Start background physics loop
    sim_task = asyncio.create_task(simulation_background_loop())
    yield
    # Shutdown
    sim_task.cancel()
    try:
        await sim_task
    except asyncio.CancelledError:
        pass
    logger.info("Application shutdown complete.")


app = FastAPI(
    title="Smart Underground Mine Safety & Ventilation SCADA System",
    description="Full-stack industrial IoT digital twin and intelligent safety monitoring platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount REST Routers
app.include_router(dashboard.router)
app.include_router(zones.router)
app.include_router(sensors.router)
app.include_router(workers.router)
app.include_router(ventilation.router)
app.include_router(alerts.router)
app.include_router(scenarios.router)
app.include_router(evacuation.router)
app.include_router(analytics.router)
app.include_router(simulation.router)


@app.get("/")
def root():
    return {
        "system": "Smart Underground Mine Safety Monitoring & Digital Twin SCADA",
        "version": "1.0.0",
        "status": "ONLINE",
        "documentation": "/docs",
        "websocket_endpoint": "/ws/telemetry"
    }


@app.websocket("/ws/telemetry")
async def websocket_telemetry_endpoint(websocket: WebSocket):
    await WS_MANAGER.connect(websocket)
    try:
        # Immediately transmit current state snapshot
        await websocket.send_json(SIMULATION.get_summary_packet())
        while True:
            # Keep socket open and receive any client pings or commands
            msg = await websocket.receive_text()
            if msg == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        WS_MANAGER.disconnect(websocket)
    except Exception as e:
        logger.warning(f"WebSocket client error: {e}")
        WS_MANAGER.disconnect(websocket)
