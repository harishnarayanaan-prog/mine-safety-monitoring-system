"""
Underground Mine Geometry, Topology, and Network Model.
Defines zones, nodes, tunnel branches, and safe exits.
"""
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple


@dataclass
class MineZoneConfig:
    id: int
    code: str
    name: str
    description: str
    depth_m: float
    base_volume_m3: float
    center: Tuple[float, float, float]  # (x, y, z) in meters (z is negative depth)
    color: str
    ch4_base_emission: float = 0.05  # m3/s
    co_base_emission: float = 0.001
    co2_base_emission: float = 0.02
    dust_base_generation: float = 0.5  # mg/s
    water_base_inflow: float = 0.02    # m3/min
    base_temp: float = 22.0            # °C
    rock_temp: float = 24.0            # °C geothermal


@dataclass
class TunnelNode:
    id: str
    name: str
    pos: Tuple[float, float, float]
    is_surface: bool = False
    is_safe_exit: bool = False
    is_refuge_chamber: bool = False
    zone_id: Optional[int] = None


@dataclass
class TunnelBranch:
    id: str
    name: str
    from_node: str
    to_node: str
    length_m: float
    cross_section_m2: float
    resistance: float  # Atkinson aerodynamic resistance R (N s2 / m8)
    is_blocked: bool = False
    damper_code: Optional[str] = None
    has_fan: Optional[str] = None


# Mine Zones Configuration (6 primary working zones)
MINE_ZONES: Dict[int, MineZoneConfig] = {
    1: MineZoneConfig(
        id=1,
        code="ZONE-101",
        name="North Stope / Longwall Face 101",
        description="Active mechanized coal/ore cutting face with methane emission and shearer dust",
        depth_m=120.0,
        base_volume_m3=6500.0,
        center=(-45.0, 15.0, -120.0),
        color="#00f0ff",
        ch4_base_emission=0.12,
        co_base_emission=0.002,
        co2_base_emission=0.04,
        dust_base_generation=3.5,
        water_base_inflow=0.04,
        base_temp=23.5,
        rock_temp=26.0
    ),
    2: MineZoneConfig(
        id=2,
        code="ZONE-202",
        name="South Drift / Development Heading 202",
        description="Drill and blast continuous advance section with blasting fume monitoring",
        depth_m=140.0,
        base_volume_m3=5000.0,
        center=(50.0, 10.0, -140.0),
        color="#39ff14",
        ch4_base_emission=0.08,
        co_base_emission=0.004,
        co2_base_emission=0.03,
        dust_base_generation=2.8,
        water_base_inflow=0.03,
        base_temp=24.0,
        rock_temp=27.5
    ),
    3: MineZoneConfig(
        id=3,
        code="ZONE-303",
        name="East Substation & Battery Charging 303",
        description="Electrical transformers, rectifiers, and mobile mining battery charging racks",
        depth_m=95.0,
        base_volume_m3=4200.0,
        center=(35.0, -35.0, -95.0),
        color="#ffe600",
        ch4_base_emission=0.02,
        co_base_emission=0.001,
        co2_base_emission=0.02,
        dust_base_generation=0.4,
        water_base_inflow=0.01,
        base_temp=26.5,
        rock_temp=23.0
    ),
    4: MineZoneConfig(
        id=4,
        code="ZONE-404",
        name="Central Pumping & Water Sump 404",
        description="Main dewatering sump basin, multistage high-pressure pumps and sludge basin",
        depth_m=175.0,
        base_volume_m3=7800.0,
        center=(-10.0, -40.0, -175.0),
        color="#0088ff",
        ch4_base_emission=0.04,
        co_base_emission=0.001,
        co2_base_emission=0.02,
        dust_base_generation=0.5,
        water_base_inflow=0.25,  # high water inflow
        base_temp=21.0,
        rock_temp=28.0
    ),
    5: MineZoneConfig(
        id=5,
        code="ZONE-505",
        name="West Conveyor Belt Transfer Drift 505",
        description="Continuous belt conveyor transfer point, drive pulleys and coal bunker feeder",
        depth_m=110.0,
        base_volume_m3=4800.0,
        center=(-30.0, -10.0, -110.0),
        color="#ff7700",
        ch4_base_emission=0.06,
        co_base_emission=0.003,
        co2_base_emission=0.03,
        dust_base_generation=2.5,
        water_base_inflow=0.02,
        base_temp=25.0,
        rock_temp=24.5
    ),
    6: MineZoneConfig(
        id=6,
        code="ZONE-606",
        name="Deep Extraction Stope 606",
        description="Deep level high-pressure ore stope with high virgin rock temp and gas desorb",
        depth_m=280.0,
        base_volume_m3=8200.0,
        center=(15.0, 50.0, -280.0),
        color="#ff0055",
        ch4_base_emission=0.18,
        co_base_emission=0.003,
        co2_base_emission=0.05,
        dust_base_generation=3.0,
        water_base_inflow=0.08,
        base_temp=30.0,
        rock_temp=34.0
    ),
}

# Tunnel Network Nodes
MINE_NODES: Dict[str, TunnelNode] = {
    # Surface & Portals
    "PORTAL_MAIN": TunnelNode("PORTAL_MAIN", "Surface Main Adit Portal", (0.0, -70.0, 0.0), is_surface=True, is_safe_exit=True),
    "SHAFT_INTAKE": TunnelNode("SHAFT_INTAKE", "Downcast Intake Shaft Head", (-25.0, -60.0, 0.0), is_surface=True, is_safe_exit=False),
    "SHAFT_EXHAUST": TunnelNode("SHAFT_EXHAUST", "Upcast Exhaust Ventilation Shaft", (30.0, 60.0, 0.0), is_surface=True, is_safe_exit=True),
    
    # Underground Shaft Bottoms & Hubs
    "SHAFT_BOTTOM_IN": TunnelNode("SHAFT_BOTTOM_IN", "Shaft Intake Bottom Station", (-25.0, -50.0, -90.0)),
    "HUB_CENTRAL": TunnelNode("HUB_CENTRAL", "Level 1 Central Distribution Hub", (0.0, -20.0, -100.0)),
    "JUNCTION_NORTH": TunnelNode("JUNCTION_NORTH", "North Haulage Split Junction", (-20.0, 10.0, -115.0)),
    "JUNCTION_SOUTH": TunnelNode("JUNCTION_SOUTH", "South Access Junction", (25.0, -5.0, -125.0)),
    "JUNCTION_DEEP": TunnelNode("JUNCTION_DEEP", "Deep Decline Portal Junction", (5.0, 25.0, -190.0)),
    
    # Working Zone Nodes
    "ZONE_1_NODE": TunnelNode("ZONE_1_NODE", "Zone 101 Access Node", (-45.0, 15.0, -120.0), zone_id=1),
    "ZONE_2_NODE": TunnelNode("ZONE_2_NODE", "Zone 202 Access Node", (50.0, 10.0, -140.0), zone_id=2),
    "ZONE_3_NODE": TunnelNode("ZONE_3_NODE", "Zone 303 Access Node", (35.0, -35.0, -95.0), zone_id=3),
    "ZONE_4_NODE": TunnelNode("ZONE_4_NODE", "Zone 404 Access Node", (-10.0, -40.0, -175.0), zone_id=4),
    "ZONE_5_NODE": TunnelNode("ZONE_5_NODE", "Zone 505 Access Node", (-30.0, -10.0, -110.0), zone_id=5),
    "ZONE_6_NODE": TunnelNode("ZONE_6_NODE", "Zone 606 Access Node", (15.0, 50.0, -280.0), zone_id=6),
    
    # Return Air & Refuge Stations
    "REFUGE_CENTRAL": TunnelNode("REFUGE_CENTRAL", "Stationary Steel Refuge Chamber Alpha", (5.0, -15.0, -100.0), is_refuge_chamber=True, is_safe_exit=True),
    "REFUGE_DEEP": TunnelNode("REFUGE_DEEP", "Mobile Refuge Pod Bravo", (10.0, 42.0, -270.0), is_refuge_chamber=True, is_safe_exit=True),
    "RETURN_UPCAST_BOTTOM": TunnelNode("RETURN_UPCAST_BOTTOM", "Exhaust Upcast Airway Bottom", (28.0, 50.0, -120.0)),
}

# Tunnel Branches (Connecting edges)
MINE_BRANCHES: List[TunnelBranch] = [
    # Surface into Underground
    TunnelBranch("T-01", "Main Incline Decline Haulage", "PORTAL_MAIN", "HUB_CENTRAL", 140.0, 16.0, 0.08),
    TunnelBranch("T-02", "Intake Vertical Downcast Airway", "SHAFT_INTAKE", "SHAFT_BOTTOM_IN", 90.0, 12.0, 0.05, has_fan="VF-02"),
    TunnelBranch("T-03", "Intake Crosscut to Central Hub", "SHAFT_BOTTOM_IN", "HUB_CENTRAL", 45.0, 14.0, 0.04),
    
    # Central Hub Distribution
    TunnelBranch("T-04", "Central Hub to North Junction", "HUB_CENTRAL", "JUNCTION_NORTH", 60.0, 14.0, 0.06),
    TunnelBranch("T-05", "Central Hub to South Junction", "HUB_CENTRAL", "JUNCTION_SOUTH", 55.0, 14.0, 0.06),
    TunnelBranch("T-06", "Central Hub to East Substation", "HUB_CENTRAL", "ZONE_3_NODE", 48.0, 12.0, 0.05, damper_code="D-03"),
    TunnelBranch("T-07", "Central Hub to West Conveyor Drift", "HUB_CENTRAL", "ZONE_5_NODE", 35.0, 13.0, 0.05, damper_code="D-05"),
    TunnelBranch("T-08", "Central Hub to Refuge Chamber Alpha", "HUB_CENTRAL", "REFUGE_CENTRAL", 12.0, 10.0, 0.02),
    TunnelBranch("T-09", "South Junction to Central Sump Station", "JUNCTION_SOUTH", "ZONE_4_NODE", 65.0, 12.0, 0.07, damper_code="D-04"),
    
    # Working Zone Branches
    TunnelBranch("T-10", "North Drift to Longwall Face 101", "JUNCTION_NORTH", "ZONE_1_NODE", 40.0, 12.0, 0.06, damper_code="D-01", has_fan="AF-01"),
    TunnelBranch("T-11", "South Drift to Heading 202", "JUNCTION_SOUTH", "ZONE_2_NODE", 45.0, 12.0, 0.06, damper_code="D-02"),
    TunnelBranch("T-12", "Conveyor Belt Drift to North Stope", "ZONE_5_NODE", "ZONE_1_NODE", 50.0, 11.0, 0.07),
    
    # Deep Decline Ramp
    TunnelBranch("T-13", "Central Hub to Deep Decline Portal", "HUB_CENTRAL", "JUNCTION_DEEP", 70.0, 14.0, 0.09),
    TunnelBranch("T-14", "Deep Decline Ramp to Stope 606", "JUNCTION_DEEP", "ZONE_6_NODE", 130.0, 12.0, 0.16, damper_code="D-06", has_fan="AF-02"),
    TunnelBranch("T-15", "Deep Decline to Refuge Pod Bravo", "JUNCTION_DEEP", "REFUGE_DEEP", 20.0, 9.0, 0.03),
    
    # Return Air Circuit to Upcast Shaft
    TunnelBranch("T-16", "Zone 101 Return Airway", "ZONE_1_NODE", "RETURN_UPCAST_BOTTOM", 80.0, 12.0, 0.08),
    TunnelBranch("T-17", "Zone 202 Return Airway", "ZONE_2_NODE", "RETURN_UPCAST_BOTTOM", 75.0, 12.0, 0.08),
    TunnelBranch("T-18", "Zone 606 High-Volume Return Airway", "ZONE_6_NODE", "RETURN_UPCAST_BOTTOM", 160.0, 14.0, 0.14),
    TunnelBranch("T-19", "Main Upcast Shaft to Surface Fan", "RETURN_UPCAST_BOTTOM", "SHAFT_EXHAUST", 120.0, 18.0, 0.04, has_fan="VF-01"),
]
