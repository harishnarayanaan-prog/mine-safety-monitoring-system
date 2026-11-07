# Intelligent Ventilation Control & SCADA Supervisory Logic

## 1. Ventilation System Topology
The mine airflow circuit consists of:
1. **Main Surface Upcast Exhaust Fan (VF-01):** 180 $m^3/s$ capacity, 200 kW rated motor.
2. **Intake Downcast Shaft Booster Fan (VF-02):** 140 $m^3/s$ capacity, 130 kW motor.
3. **Auxiliary Stope Booster Fans (AF-01 & AF-02):** Localized high-head duct fans for dead-end faces.
4. **Regulator Dampers (D-01 through D-06):** Motorized louvers modulating branch aerodynamic resistance.

```mermaid
flowchart LR
    Portal["Surface Portal 0m"] -->|T-01 Intake Haulage| Hub["Central Distribution Hub -100m"]
    IntakeShaft["Downcast Shaft (VF-02)"] -->|T-02 & T-03| Hub
    
    Hub -->|T-04| NorthJunc["North Split"] -->|T-10 (D-01)| Z1["Zone 101: Longwall Face"]
    Hub -->|T-05| SouthJunc["South Split"] -->|T-11 (D-02)| Z2["Zone 202: Drill Heading"]
    Hub -->|T-06 (D-03)| Z3["Zone 303: Substation"]
    Hub -->|T-09 (D-04)| Z4["Zone 404: Sump Basin"]
    Hub -->|T-07 (D-05)| Z5["Zone 505: Belt Drift"]
    Hub -->|T-13 & T-14 (D-06)| Z6["Zone 606: Deep Stope -280m"]

    Z1 -->|T-16 Return Airway| UpcastBottom["Upcast Shaft Bottom"]
    Z2 -->|T-17 Return Airway| UpcastBottom
    Z6 -->|T-18 Return Airway| UpcastBottom
    UpcastBottom -->|T-19 Vertical Shaft (VF-01)| SurfaceExhaust["Surface Exhaust Vent"]
```

## 2. Control Operating Modes

### Automatic Closed-Loop Mode (Default)
The automatic controller continuously monitors:
- Peak $CH_4$, $CO$, $CO_2$, and temperature across all working zones.
- If $CH_4 \ge 1.5\%$ or $CO \ge 50\text{ ppm}$ (Critical Hazard):
  - Modulates main fan VF-01 to 100% capacity.
  - Boosts intake fan VF-02 to 95% capacity.
  - Opens the target zone's regulator damper to 100% while slightly throttling non-critical zones to focus airflow.
- If $CH_4 \ge 0.8\%$ or $CO \ge 20\text{ ppm}$ (Warning):
  - Increases fan speed to 88% capacity.
- If nominal ($CH_4 < 0.5\%$, $CO < 10\text{ ppm}$):
  - Returns fans to energy-conserving baseline speed (75%).

### Manual Override Mode
Operators can directly modulate fan speeds (0–100%) and damper openings (0–100%).
- **Safety Interlocks:** Attempting to shut down fans when hazardous concentrations exist records safety interlock alerts.
- Every actuation is logged with a human-readable audit explanation.
