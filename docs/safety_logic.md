# Centralized Safety Monitoring Logic & Alert Management

## 1. Safety Threshold Architecture

The safety monitoring engine implements multi-tier threshold categorization based on demonstration industrial safety practices.

| Parameter | Normal Range | Information | Warning Level | Critical Level | Emergency Level | Action Response |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Methane ($CH_4$)** | 0.05 – 0.25% | $\ge 0.50\%$ | $\ge 1.00\%$ | $\ge 1.50\%$ | $\ge 2.00\%$ | Boost exhaust fan to 100%, isolate power |
| **Carbon Monoxide ($CO$)** | 0 – 5 ppm | $\ge 10\text{ ppm}$ | $\ge 25\text{ ppm}$ | $\ge 50\text{ ppm}$ | $\ge 100\text{ ppm}$ | Evacuate personnel, check for spontaneous fire |
| **Oxygen ($O_2$)** | 20.8 – 20.9% | - | $\le 19.5\%$ | $\le 18.0\%$ | $\le 16.0\%$ | Supply auxiliary fresh air, immediate egress |
| **Temperature** | 18 – 25 °C | - | $\ge 28.0\text{ }^\circ\text{C}$ | $\ge 32.0\text{ }^\circ\text{C}$ | $\ge 38.0\text{ }^\circ\text{C}$ | Increase chilled airflow, halt heavy machinery |
| **Airflow Velocity** | 1.5 – 4.0 m/s | - | $\le 1.0\text{ m/s}$ | $\le 0.6\text{ m/s}$ | $\le 0.3\text{ m/s}$ | Clear blocked regulators, inspect booster fans |
| **Water Level** | 0.1 – 0.4 m | - | $\ge 0.9\text{ m}$ | $\ge 1.6\text{ m}$ | $\ge 2.2\text{ m}$ | Start auxiliary slurry pumps, isolate switchgear |
| **Dust Concentration** | 1.0 – 3.0 $mg/m^3$| - | $\ge 4.0\text{ }mg/m^3$ | $\ge 8.0\text{ }mg/m^3$ | $\ge 12.0\text{ }mg/m^3$ | Activate water mist sprays, pause cutting |

> **Disclaimer:** These thresholds are demonstration parameters for engineering simulation and do not constitute certified statutory limits.

## 2. Overall Safety Index Calculation
The safety integrity index is computed continuously on a scale from 0% to 100%:
$$\text{SafetyIndex} = 100 - \sum \text{Penalties}$$
Where penalties are weighted:
- **Emergency incident:** 35% penalty
- **Critical alarm:** 20% penalty
- **Warning condition:** 8% penalty
- **Trapped miner:** 25% penalty per miner
- **Offline sensor:** 1.5% penalty

## 3. Acknowledgement & Resolution Workflow
- Acknowledging an active alert verifies that the control room operator has noted the incident.
- **Critical Safety Rule:** Acknowledging an alert does **not** clear hazardous atmospheric conditions. The alarm only clears when sensor readings return to safe levels or when explicitly resolved post-inspection.
