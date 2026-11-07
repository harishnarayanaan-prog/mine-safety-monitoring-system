# System Architecture & Technical Specifications

## 1. High-Level Architectural Overview

The **Smart Underground Mine Safety Monitoring, Digital Twin, and Intelligent Ventilation Control Platform** is structured as an event-driven, industrial SCADA digital twin application designed for high reliability, real-time spatial telemetry streaming, and deterministic mathematical simulation.

```mermaid
flowchart TD
    subgraph Frontend["SCADA Frontend & 3D Digital Twin"]
        UI["React 19 / TypeScript / Vite"]
        Canvas3D["Three.js / React Three Fiber Canvas"]
        Charts["Recharts Telemetry Graphs"]
        WSClient["Native WebSocket Telemetry Client"]
    end

    subgraph Backend["FastAPI Backend SCADA Core"]
        FastAPI["FastAPI REST & WebSocket Server"]
        WSMgr["WebSocket Connection Manager"]
        Controller["Supervisory Ventilation Controller"]
        State["Simulation State Orchestrator"]
    end

    subgraph SimulationEngine["Mathematical Simulation Engine"]
        Atmosphere["Coupled Gas & Thermodynamic Balance"]
        Aero["Atkinson Aerodynamic Network Solver"]
        Sensors["Virtual Sensor Noise, Drift & Malfunction"]
        Workers["Miner Kinematics & Vital Telemetry"]
        Router["Dijkstra Dynamic Hazard Pathfinding"]
        Scenarios["12 Emergency Disaster Injections"]
    end

    subgraph DatabaseLayer["Data Persistence"]
        DB[(SQLite / SQLAlchemy ORM)]
    end

    FastAPI <-->|REST API Endpoints| UI
    WSMgr -->|Live JSON Packets 1Hz| WSClient
    WSClient --> UI
    WSClient --> Canvas3D
    WSClient --> Charts

    State <--> Controller
    State --> Atmosphere
    State --> Aero
    State --> Sensors
    State --> Workers
    State --> Router
    State --> Scenarios

    State --> DB
    FastAPI <--> DB
```

## 2. Component Subsystems

### 2.1 Backend Core
- **FastAPI Framework:** Asynchronous high-performance web framework providing REST endpoints and WebSocket connections.
- **Background Physics Tick Loop:** An asynchronous task ticking at $\Delta t = 1.0\text{s}$ (scaled by `speed_multiplier`), advancing differential equations and broadcasting state packets.
- **WebSocket Connection Manager:** Manages multiple concurrent operator consoles, streaming unified JSON state packets.

### 2.2 3D Digital Twin Centerpiece
- **Three.js & React Three Fiber:** Programmatic 3D geometry engine rendering the mine terrain, vertical downcast and upcast shafts, incline decline haulage drifts, and volumetric stope cages.
- **Dynamic Particle Stream:** Simulates fluid airflow velocity through transparent tunnel cylinders with particle speeds driven by Atkinson airflow solutions.
- **Interactive Raycasting:** Clicking on any mine zone, sensor node, worker avatar, or ventilation regulator triggers a detailed modal HUD with live telemetry and operator override commands.
