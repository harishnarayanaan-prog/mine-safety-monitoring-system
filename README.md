# SMART UNDERGROUND MINE SAFETY MONITORING, DIGITAL TWIN AND INTELLIGENT VENTILATION CONTROL SYSTEM

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r187-black?logo=three.js&logoColor=white)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Industrial SCADA Digital Twin & Automated Mine Safety Simulation Platform**  
> Designed for college engineering demonstrations, GitHub portfolios, industrial IoT research, and software-based control systems simulation.  
> **100% Software-Only:** No physical microcontrollers, ESP32, or physical gas sensors required.

---

## 1. Project Overview

Underground mining environments present some of the most challenging operating conditions in modern engineering: explosive methane desorption, toxic carbon monoxide from spontaneous combustion, oxygen deficiency in deep blind headings, extreme geothermal rock temperatures, and catastrophic tunnel collapses.

This project delivers a **full-stack industrial SCADA digital twin command center** that interactively models and simulates an underground mine complex down to $-280\text{ meters}$. It couples an **aerodynamic network solver (Atkinson's Law)** with a **dynamic multi-gas physical simulation engine**, a **supervisory closed-loop ventilation controller**, **virtual RFID worker tracking**, and **graph-based Dijkstra emergency evacuation routing**.

---

## 2. Problem Statement & Proposed Solution

### The Challenge
- Real mine safety hardware (optical CH4 sensors, flameproof VFD ventilation fans, PLC controllers) is cost-prohibitive for universities and software engineers.
- Existing software projects often settle for static web forms, hardcoded mock charts, or generic admin cards that bear no resemblance to industrial SCADA systems.

### The Proposed Solution
A software-engineered digital twin providing:
1. **First-Principles Mathematical Simulation:** Gas mass conservation, rock heat transfer, fan affinity laws, and air resistance equations.
2. **Interactive 3D Digital Twin Centerpiece:** Programmatic Three.js underground tunnel network with glowing stope chambers, animated airflow particles, and biometric worker avatars.
3. **Closed-Loop SCADA Automation:** Modulates fan speeds and regulator dampers automatically to flush toxic accumulations while explaining every actuation.
4. **Disaster Simulation Suite:** 12 full-fidelity emergency scenarios (methane outbursts, rockfalls, fires, flooding, fan motor burnouts).
5. **Dynamic Egress Routing:** Dijkstra pathfinding calculating optimal escape paths avoiding contaminated zones and blocked tunnels.

---

## 3. System Architecture

```mermaid
flowchart TD
    subgraph Frontend["SCADA Operator Console (React 19 + TypeScript + Three.js)"]
        Twin["3D Digital Twin Viewport (R3F / Drei)"]
        Dashboard["Dual Telemetry Sidebars & HUD"]
        Charts["Recharts Real-time Trends"]
        WSClient["WebSocket Telemetry Stream Listener"]
    end

    subgraph Backend["FastAPI Backend SCADA Core (Python 3.10+)"]
        API["REST Endpoints (/api/...)"]
        WSManager["WebSocket Broadcaster (1 Hz)"]
        Controller["Supervisory SCADA Controller"]
        State["Simulation State Orchestrator"]
    end

    subgraph Simulation["First-Principles Mathematical Engine"]
        Atmosphere["Gas & Thermal Dynamic Balance (CH4, CO, CO2, O2, Temp)"]
        Aerodynamics["Atkinson Network Solver (R_eff, Fan Curves, VFD Power)"]
        Sensors["Virtual Sensor Telemetry (Noise, Lag, Drift, Faults)"]
        Workers["Miner Kinematics & Biometric Telemetry"]
        Evacuation["Graph-Based Dijkstra Egress Pathfinder"]
        Scenarios["12 Emergency Scenarios & Fault Injectors"]
    end

    subgraph Database["Relational Persistence"]
        DB[(SQLite / SQLAlchemy ORM)]
    end

    API <-->|HTTP REST| Dashboard
    WSManager -->|Live Telemetry Packet| WSClient
    WSClient --> Twin
    WSClient --> Dashboard
    WSClient --> Charts

    State <--> Controller
    State --> Atmosphere
    State --> Aerodynamics
    State --> Sensors
    State --> Workers
    State --> Evacuation
    State --> Scenarios

    State --> DB
    API <--> DB
```

---

## 4. Key Features

### 4.1 Interactive 3D Digital Twin Centerpiece
- **3D Topographic Terrain Surface:** Translucent mountain topography shell with wireframe contours, surface adit portal (0m), and downcast/upcast shaft heads.
- **Underground Tunnel Topology:** 19 tubular drift segments connecting shafts, central distribution hubs, ramps, and return airways.
- **6 Volumetric Working Zones:** Glowing color-coded bounding cages with floating 3D HUD tags displaying live gas telemetry:
  - **Zone 101:** North Stope / Mechanized Longwall Face (Depth: -120m)
  - **Zone 202:** South Drift / Drill-and-Blast Advance Heading (Depth: -140m)
  - **Zone 303:** East Electrical Substation & Battery Charging (Depth: -95m)
  - **Zone 404:** Central Dewatering Sump & Slurry Pump Station (Depth: -175m)
  - **Zone 505:** West Conveyor Belt Transfer Drift (Depth: -110m)
  - **Zone 606:** Deep Extraction Stope (Depth: -280m, geothermal +34°C rock)
- **Fluid Airflow Particles:** Animated particle streams flowing along tunnels at speeds proportional to ventilation velocity.
- **Biometric Miner Avatars:** 16 virtual workers with hardhats, kinematics, heart-rate trackers, and safety status rings.
- **Interactive Raycasting:** Clicking any zone, sensor, or miner opens an inspection modal HUD.
- **Layer Toggles:** Terrain, Tunnels, Airflow, Sensors, Personnel, and Dijkstra Egress Corridors.

### 4.2 Virtual Environmental Sensor Network
- **10 Industrial Transducer Types:**
  1. Methane ($CH_4$) sensor (vol % / % LEL)
  2. Carbon Monoxide ($CO$) sensor (ppm)
  3. Carbon Dioxide ($CO_2$) sensor (vol %)
  4. Oxygen ($O_2$) sensor (vol %)
  5. Temperature sensor (°C)
  6. Relative Humidity sensor (%)
  7. Airflow Velocity sensor (m/s)
  8. Barometric Air Pressure sensor (kPa)
  9. Dust Concentration sensor ($mg/m^3$)
  10. Sump Water-Level sensor (m)
- **Realistic Sensor Physics:**
  - First-order response lag filtering ($\alpha \cdot dt$).
  - Gaussian measurement noise proportional to sensor accuracy and uncertainty.
  - Linear/non-linear calibration drift over time.
  - Fault injection: Erratic Jitter, RS-485 Bus Disconnection, Stuck Readings, and Transient Spikes.
  - Zero/span offset calibration controls.

### 4.3 Intelligent Closed-Loop Ventilation SCADA
- **Fan Fleet:** Main Surface Upcast Fan VF-01 (180 $m^3/s$), Downcast Booster VF-02 (140 $m^3/s$), Aux Stope Fans AF-01 & AF-02.
- **Regulator Dampers (D-01 to D-06):** Branch orifice control (0–100% aperture).
- **Automated Control Modes:**
  - **Automatic SCADA Mode:** Automatically increases fan speed to 88% on warnings, 100% on critical gas accumulation, and focuses airflow to affected zones while logging explanations.
  - **Manual Operator Mode:** Direct operator control with safety interlock protection.

### 4.4 12 Industrial Emergency Scenarios
1. **Methane Outburst / Leakage:** Rapid $CH_4$ desorption exceeding explosive limits.
2. **Carbon Monoxide Smoldering:** Slow coal oxidation producing toxic CO.
3. **Oxygen Deficiency:** Atmospheric stagnation in deep headings ($O_2 < 18\%$).
4. **Main Ventilation Fan Trip:** Motor burnout on surface fan VF-01.
5. **Auxiliary Fan Blade Failure:** Stoppage of localized dead-end face sweepers.
6. **Tunnel Collapse / Blockage:** Rockfall choking airway T-10, restricting air circulation.
7. **Underground Conveyor Fire:** High-intensity thermal friction fire (+65°C, toxic smoke).
8. **Subterranean Aquifer Flooding:** Water surge overwhelming sump dewatering pumps.
9. **Excessive Dust Accumulation:** Water spray failure during shearer cutting.
10. **Multiple Sensor Malfunctions:** Simultaneous instrumentation telemetry failure.
11. **Communication Bus Failure:** Cable severance dropping sensors offline.
12. **Complete Mine Evacuation:** System-wide egress alarm.

### 4.5 Graph-Based Dijkstra Egress Routing
- Tunnel corridors modeled as an undirected weighted network graph.
- Calculates optimal shortest-path egress to surface adits or permanent steel refuge chambers.
- Dynamically penalizes hazardous stope sectors and avoids physically blocked tunnels.
- Identifies trapped workers when all routes are obstructed.

---

## 5. Mathematical Formulations

### 5.1 Atmospheric Mass Balance
$$\frac{dC_i}{dt} = \frac{Generation_i}{V_i} \cdot 100 - \frac{Q_i}{V_i} \cdot (C_i - C_{ambient})$$

### 5.2 Atkinson's Aerodynamic Law & Damper Resistance
$$\Delta P = R_{eff} \cdot Q^2, \quad R_{eff} = \frac{R_0}{\left(\frac{Opening\%}{100} + 0.04\right)^2}$$

### 5.3 Fan Affinity Laws
$$Q \propto \text{RPM}, \quad \Delta P \propto \text{RPM}^2, \quad Power \propto \text{RPM}^3$$
$$P_{kw} = P_{rated} \cdot \left(0.08 + 0.92 \cdot \left(\frac{\text{Speed}\%}{100}\right)^3\right)$$

### 5.4 Geothermal Thermodynamic Heat Balance
$$\frac{dT_i}{dt} = h_{rock} \cdot (T_{rock, i} - T_i) + FireIntensity_i \cdot 4.5 - \left(\frac{Q_i}{V_i}\right) \cdot 0.7 \cdot (T_i - T_{intake})$$

---

## 6. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend UI** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts |
| **3D Digital Twin** | Three.js, React Three Fiber (@react-three/fiber), Drei (@react-three/drei) |
| **Backend Core** | Python 3.10+, FastAPI, Uvicorn, Pydantic v2, NumPy |
| **Database** | SQLite, SQLAlchemy 2.0 ORM |
| **Real-Time Streaming** | Native WebSockets |
| **Testing** | Pytest, Node.js Test Runner |

---

## 7. Windows Installation & Execution Guide

### Prerequisites
- Python 3.10 or higher installed.
- Node.js 18 or higher installed.

### Option A: One-Click Startup (Recommended for Windows)
Double-click `start.bat` in the repository root:
```bat
start.bat
```
This batch script will:
1. Verify Python and Node.js environments.
2. Initialize and seed the SQLite database (`mine_safety.db`).
3. Launch the FastAPI backend on `http://127.0.0.1:8000`.
4. Launch the Vite React frontend on `http://localhost:5173`.

### Option B: Manual Terminal Execution

#### 1. Backend Startup
```powershell
cd backend
python -m pip install -r requirements.txt
python -m app.database.init_db
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
Backend API will be live at:
- REST API: `http://127.0.0.1:8000`
- Swagger OpenAPI Docs: `http://127.0.0.1:8000/docs`
- WebSocket Telemetry: `ws://127.0.0.1:8000/ws/telemetry`

#### 2. Frontend Startup
In a separate terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open your browser and navigate to:
```
http://localhost:5173
```

---

## 8. Verification & Test Execution

Run the complete 20-scenario automated verification suite:

### Backend Automated Tests (Pytest)
```powershell
python -m pytest tests/backend/test_simulation.py -v
```
**Results:** `20 passed in 1.80s`

### Frontend Logic Tests (Node.js)
```powershell
node --test tests/frontend/test_frontend.mjs
```
**Results:** `4 passed in 0.31s`

### Frontend Production Build Verification
```powershell
cd frontend
npm run build
```
**Results:** `✓ built in 6.50s` with zero errors.

---

## 9. Limitations & Future Roadmap

### Current Limitations
- **Lumped-Parameter Fluid Mechanics:** Tunnel airflows use Atkinson 1D network resistance rather than 3D Navier-Stokes Computational Fluid Dynamics (CFD).
- **Simplified Biometrics:** Worker physiological models track heart rate and movement states rather than full metabolic rate equations.
- **Simulated Hardware:** All telemetry is computed in Python; physical sensor hardware is not connected.

### Future Improvements
- Multi-user SCADA roles (Dispatcher, Ventilation Officer, Mine Rescue Captain).
- VR Headset support (WebXR) for virtual subterranean safety walk-throughs.
- Machine Learning predictive models for spontaneous combustion forecasting.

---

## 10. Safety & Legal Disclaimer

> [!CAUTION]
> **EDUCATIONAL AND ENGINEERING SIMULATION ONLY**  
> This software system is created solely for college engineering projects, educational demonstrations, and software portfolio evaluation. It is **not** a certified industrial life-safety monitoring platform under MSHA, AS/NZS, or IEC 61508 standards and must **never** be used as the basis for actual life-critical mine operations or real-world emergency decisions.

---

## 11. License

This project is licensed under the MIT License. See `LICENSE` for details.
