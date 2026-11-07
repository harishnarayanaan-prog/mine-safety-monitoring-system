/**
 * TypeScript Interfaces for Smart Underground Mine SCADA Digital Twin
 */

export interface ZoneData {
  id: number;
  code: string;
  name: string;
  description: string;
  depth_m: number;
  color: string;
  center: [number, number, number];
  ch4: number;
  co: number;
  co2: number;
  o2: number;
  temp: number;
  humidity: number;
  airflow: number;
  pressure: number;
  dust: number;
  water: number;
  worker_count: number;
  active_alerts_count: number;
}

export interface SensorData {
  id: number;
  code: string;
  name: string;
  sensor_type: string;
  unit: string;
  zone_id: number;
  zone_name: string;
  min_range: number;
  max_range: number;
  accuracy: number;
  uncertainty: number;
  status: string; // NORMAL, FAULT, DISCONNECTED, STUCK, DRIFTING, SPIKE
  communication_status: string; // ONLINE, OFFLINE
  calibration_offset: number;
  last_reading: number;
  alert_level: string; // NORMAL, INFO, WARNING, CRITICAL, EMERGENCY
}

export interface WorkerData {
  id: number;
  code: string;
  name: string;
  role: string;
  assigned_zone_id: number;
  assigned_zone_name: string;
  current_zone_id: number;
  current_zone_name: string;
  pos_x: number;
  pos_y: number;
  pos_z: number;
  movement_status: string; // STATIONARY, MOVING, EVACUATING, TRAPPED, EVACUATED
  safety_status: string;   // SAFE, WARNING, CRITICAL
  heart_rate: number;
  tracking_active: boolean;
  last_update: string;
}

export interface FanData {
  id: number;
  code: string;
  name: string;
  type: string;
  is_running: boolean;
  speed_percent: number;
  airflow_m3s: number;
  power_kw: number;
  status: string;
  fault_type: string;
}

export interface DamperData {
  id: number;
  code: string;
  name: string;
  tunnel_code: string;
  opening_percent: number;
  is_auto: boolean;
  status: string;
}

export interface AlertData {
  id: number;
  alert_code: string;
  timestamp: string;
  zone_id?: number;
  zone_name?: string;
  sensor_id?: number;
  parameter: string;
  current_value: number;
  threshold_value: number;
  severity: string; // INFO, WARNING, CRITICAL, EMERGENCY
  description: string;
  recommended_action?: string;
  is_acknowledged: boolean;
  acknowledged_at?: string;
  is_resolved: boolean;
  resolved_at?: string;
}

export interface ScenarioData {
  id: number;
  type: string;
  target_zone_id: number;
  severity: number;
  remaining_sec: number;
  duration_sec?: number;
  is_active?: boolean;
  description?: string;
  event_log?: string[];
}

export interface TopologyNode {
  id: string;
  name: string;
  pos: [number, number, number];
  is_surface: boolean;
  is_safe_exit: boolean;
  is_refuge_chamber: boolean;
  zone_id?: number;
}

export interface TopologyBranch {
  id: string;
  name: string;
  from_node: string;
  to_node: string;
  length_m: number;
  cross_section_m2: number;
  is_blocked: boolean;
  damper_code?: string;
  has_fan?: string;
}

export interface EvacuationRoute {
  worker_id: number;
  worker_name: string;
  start_zone_id: number;
  exit_node_id: string;
  exit_name: string;
  is_trapped: boolean;
  path: [number, number, number][];
  total_distance_m: number;
  hazard_score: number;
  estimated_time_sec: number;
}

export interface EvacuationPlan {
  active_emergency: boolean;
  affected_zones: number[];
  blocked_tunnels: string[];
  safe_exits: {
    id: string;
    name: string;
    pos: [number, number, number];
    is_surface: boolean;
    is_refuge: boolean;
  }[];
  total_workers: number;
  workers_reachable: number;
  workers_trapped: number;
  routes: EvacuationRoute[];
}

export interface TelemetryPoint {
  timestamp: string;
  ch4_z1: number;
  co_z1: number;
  temp_z1: number;
  ch4_z6: number;
  co_z6: number;
  temp_z6: number;
  airflow_total: number;
  power_kw: number;
  safety_index: number;
}

export interface DashboardStats {
  overall_safety_index: number;
  active_alerts_count: number;
  critical_alerts_count: number;
  warnings_count: number;
  total_workers: number;
  workers_safe: number;
  workers_evacuating: number;
  workers_trapped: number;
  total_fans: number;
  fans_running: number;
  total_sensors: number;
  sensors_online: number;
  system_power_kw: number;
  mine_airflow_m3s: number;
  control_mode: string;
  simulation_speed: number;
  simulation_running: boolean;
  parameters: Record<string, {
    name: string;
    value: number;
    unit: string;
    status: string;
    min_safe?: number;
    max_safe?: number;
  }>;
  top_alerts: AlertData[];
  zone_summaries: ZoneData[];
  last_controller_reason?: string;
}

export interface TelemetryPacket {
  timestamp: string;
  sim_time: number;
  total_ticks: number;
  is_running: boolean;
  speed_multiplier: number;
  control_mode: string;
  overall_safety_index: number;
  active_alerts_count: number;
  active_scenarios_count: number;
  total_mine_airflow_m3s: number;
  total_power_kw: number;
  worker_stats: {
    total: number;
    safe: number;
    warning: number;
    critical: number;
    evacuating: number;
    evacuated: number;
    trapped: number;
  };
  zones: ZoneData[];
  fans: FanData[];
  dampers: DamperData[];
  active_alerts: AlertData[];
  active_scenarios: ScenarioData[];
  telemetry_recent: TelemetryPoint[];
  last_controller_reason: string;
}
