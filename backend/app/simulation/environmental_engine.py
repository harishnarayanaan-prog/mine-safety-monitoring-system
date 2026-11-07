"""
Mathematical Environmental Simulation Engine.
Implements first-order coupled dynamic physical equations for mine atmospheres:
CH4, CO, CO2, O2, Temperature, Humidity, Airflow, Pressure, Dust, and Water.
"""
from typing import Dict, Any, List
from app.simulation.mine_model import MINE_ZONES, MineZoneConfig
from app.simulation.ventilation import VentilationNetwork


class ZoneEnvironmentState:
    """
    Physical state variables of a mine zone atmosphere.
    """
    def __init__(self, zone_config: MineZoneConfig):
        self.zone_id = zone_config.id
        self.config = zone_config

        # Atmospheric concentrations
        self.ch4 = 0.08       # vol %
        self.co = 2.0         # ppm
        self.co2 = 0.06       # vol %
        self.o2 = 20.9        # vol %
        self.temp = zone_config.base_temp  # °C
        self.humidity = 65.0  # %
        self.airflow = 2.5    # m/s
        self.pressure = round(101.3 + (zone_config.depth_m * 0.012), 2)  # kPa barometric depth
        self.dust = 1.8       # mg/m3
        self.water = 0.25     # m depth in sump/drain

        # Injections & Scenario modifiers
        self.ch4_leak_rate = 0.0      # extra m3/s
        self.fire_intensity = 0.0     # 0 to 1 (combustion)
        self.o2_displacement = 0.0    # %/s
        self.dust_generation_rate = 0.0
        self.water_inflow_surge = 0.0
        self.pump_active = True
        self.pump_capacity = 0.4      # m3/min


class EnvironmentalSimulationEngine:
    """
    Solves coupled differential balance equations across all mine zones.
    """
    def __init__(self, ventilation_network: VentilationNetwork):
        self.vent_network = ventilation_network
        self.states: Dict[int, ZoneEnvironmentState] = {
            zid: ZoneEnvironmentState(cfg) for zid, cfg in MINE_ZONES.items()
        }

    def reset_to_baseline(self):
        for zid, cfg in MINE_ZONES.items():
            self.states[zid] = ZoneEnvironmentState(cfg)

    def step(self, dt: float) -> Dict[int, Dict[str, float]]:
        """
        Integrates atmospheric equations forward by dt seconds.
        """
        # Step 1: Solve ventilation airflow
        vent_results = self.vent_network.solve()
        zone_airflows = vent_results["zone_airflows"]        # m3/s
        zone_velocities = vent_results["zone_velocities"]    # m/s

        results: Dict[int, Dict[str, float]] = {}

        for zid, state in self.states.items():
            cfg = state.config
            V = cfg.base_volume_m3
            Q = max(0.05, zone_airflows.get(zid, 15.0))  # Airflow volume rate m3/s
            v = max(0.01, zone_velocities.get(zid, 1.2))  # Airflow velocity m/s
            state.airflow = round(v, 2)

            # Air turnover rate (1/s)
            lambda_vent = Q / V

            # --- Methane (CH4) Balance ---
            # d(CH4)/dt = (Emission_base + Leak) / V * 100 - lambda_vent * (CH4 - CH4_fresh)
            # CH4_fresh ~ 0.01%
            ch4_inflow = (cfg.ch4_base_emission + state.ch4_leak_rate) / V * 100.0
            d_ch4 = (ch4_inflow - lambda_vent * (state.ch4 - 0.01)) * dt
            state.ch4 = max(0.01, state.ch4 + d_ch4)

            # --- Carbon Monoxide (CO) Balance ---
            # Fire or heavy combustion generates massive CO
            co_generation = cfg.co_base_emission * 1e6 / V  # ppm/s
            if state.fire_intensity > 0:
                co_generation += (state.fire_intensity * 120.0)  # intense fire generates up to 120 ppm/s
            d_co = (co_generation - lambda_vent * (state.co - 0.5)) * dt
            state.co = max(0.0, state.co + d_co)

            # --- Carbon Dioxide (CO2) Balance ---
            co2_generation = (cfg.co2_base_emission + state.fire_intensity * 0.15) / V * 100.0
            d_co2 = (co2_generation - lambda_vent * (state.co2 - 0.04)) * dt
            state.co2 = max(0.03, min(10.0, state.co2 + d_co2))

            # --- Oxygen (O2) Balance ---
            # Diluted/consumed by combustion, gas displacement, or stagnant air
            # Fresh air intake provides 20.95% O2
            # Combustion consumption: 1 unit fire consumes O2 rapidly
            o2_consumption = 0.0005 + (state.fire_intensity * 0.08) + (state.o2_displacement * 0.1)
            # Gas displacement by high CH4 (1% CH4 displaces ~0.2% O2)
            displacement = max(0.0, (state.ch4 - 0.5) * 0.02)
            d_o2 = (lambda_vent * (20.95 - state.o2) - o2_consumption - displacement) * dt
            state.o2 = max(8.0, min(21.0, state.o2 + d_o2))

            # --- Temperature Balance (°C) ---
            # Rock heat transfer + Equipment + Fire - Ventilation cooling
            # T_intake ~ 18.0°C surface fresh air
            # Rock thermal exchange: h_rock * (T_rock - T)
            h_rock = 0.0008  # heat transfer coefficient
            t_intake = 18.0
            heat_rock = h_rock * (cfg.rock_temp - state.temp)
            heat_fire = state.fire_intensity * 4.5  # rapid heat in fire
            vent_cooling = lambda_vent * 0.7 * (state.temp - t_intake)
            d_temp = (heat_rock + heat_fire - vent_cooling) * dt
            state.temp = max(15.0, min(75.0, state.temp + d_temp))

            # --- Humidity Balance (%) ---
            # Evaporation from standing water + natural humidity - dry air flushing
            evap = 0.02 * (state.water + 0.1)
            vent_dehumid = lambda_vent * 0.4 * (state.humidity - 50.0)
            d_humidity = (evap - vent_dehumid) * dt
            state.humidity = max(30.0, min(100.0, state.humidity + d_humidity))

            # --- Dust Concentration (mg/m3) ---
            # Generation - gravitational settling - ventilation clearance
            v_settling = 0.005  # 1/s
            dust_gen = (cfg.dust_base_generation + state.dust_generation_rate) * 2.0
            d_dust = (dust_gen / (V * 0.001) - (v_settling + lambda_vent) * state.dust) * dt
            state.dust = max(0.2, min(50.0, state.dust + d_dust))

            # --- Water Level (m) ---
            # Inflow from strata - dewatering pump discharge
            # 1 m3 in sump ~ 0.02 m depth
            drain_rate = (state.pump_capacity if state.pump_active else 0.0) / 60.0  # m3/s
            total_inflow = (cfg.water_base_inflow + state.water_inflow_surge) / 60.0
            d_water = (total_inflow - drain_rate) * 0.015 * dt
            state.water = max(0.05, min(4.0, state.water + d_water))

            # --- Air Pressure (kPa) ---
            # Depth gradient + Fan dynamic pressure boost (+/- 0.5 kPa based on airflow)
            base_p = 101.3 + (cfg.depth_m * 0.012)
            fan_boost = (Q - 20.0) * 0.02
            state.pressure = round(base_p + fan_boost, 2)

            results[zid] = {
                "ch4": round(state.ch4, 3),
                "co": round(state.co, 2),
                "co2": round(state.co2, 3),
                "o2": round(state.o2, 2),
                "temp": round(state.temp, 2),
                "humidity": round(state.humidity, 2),
                "airflow": round(state.airflow, 2),
                "pressure": round(state.pressure, 2),
                "dust": round(state.dust, 2),
                "water": round(state.water, 2),
            }

        return results
