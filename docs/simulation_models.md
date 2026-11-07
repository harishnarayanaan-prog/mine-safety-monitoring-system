# Environmental & Aerodynamic Simulation Models

## 1. Atmospheric Coupled Differential Equations

The atmospheric simulation engine in `environmental_engine.py` solves coupled first-order differential equations representing gas generation, accumulation, and ventilation flushing across all 6 working zones.

### 1.1 Methane ($CH_4$) Conservation
$$\frac{dC_{CH_4, i}}{dt} = \frac{Q_{emission, i} + Q_{leak, i}}{V_i} \cdot 100 - \lambda_{vent, i} \cdot (C_{CH_4, i} - C_{ambient})$$
Where:
- $V_i$: Volume of zone $i$ ($m^3$)
- $\lambda_{vent, i} = \frac{Q_{vent, i}}{V_i}$: Air turnover exchange rate ($s^{-1}$)
- $C_{ambient} \approx 0.01\%$: Fresh surface intake methane fraction

### 1.2 Carbon Monoxide ($CO$) Conservation
$$\frac{dC_{CO, i}}{dt} = \frac{Q_{CO\_base, i} \cdot 10^6 + FireIntensity_i \cdot 120}{V_i} - \lambda_{vent, i} \cdot (C_{CO, i} - 0.5)$$
Combustion generates rapid carbon monoxide accumulation, which is progressively diluted when ventilation airflow increases.

### 1.3 Oxygen ($O_2$) Conservation
$$\frac{dC_{O_2, i}}{dt} = \lambda_{vent, i} \cdot (20.95 - C_{O_2, i}) - \left(Q_{cons\_base} + FireIntensity_i \cdot 0.08 + O_{2\_disp} \cdot 0.1\right) - \Delta_{disp}(CH_4)$$
Where $\Delta_{disp}(CH_4)$ accounts for explosive gas displacement of ambient air.

### 1.4 Heat and Thermodynamic Balance ($T$)
$$\frac{dT_i}{dt} = h_{rock} \cdot (T_{rock, i} - T_i) + FireIntensity_i \cdot 4.5 - \lambda_{vent, i} \cdot 0.7 \cdot (T_i - T_{intake})$$
Virgin rock temperature increases with depth (geothermal gradient), reaching $+34^\circ\text{C}$ at $-280\text{m}$ (Zone 606). Ventilation airflow provides active cooling.

### 1.5 Airflow Aerodynamics (Atkinson's Law)
Mine ventilation pressure drop $\Delta P$ is governed by Atkinson's law:
$$\Delta P = R \cdot Q^2$$
Effective branch resistance with damper orifice control:
$$R_{eff} = \frac{R_0}{\left(\frac{Opening\%}{100} + 0.04\right)^2}$$
When a tunnel experiences a collapse (Scenario 6), $R_{eff} \to \infty$, throttling airflow.

### 1.6 Fan Affinity Laws
Fan performance follows standard turbomachinery scaling:
- **Airflow delivered:** $Q \propto \text{RPM}$
- **Static pressure:** $\Delta P \propto \text{RPM}^2$
- **Power consumed:** $P \propto \text{RPM}^3$
Power consumption estimation:
$$P_{kw} = P_{rated} \cdot \left(0.08 + 0.92 \cdot \left(\frac{\text{Speed}\%}{100}\right)^3\right)$$
