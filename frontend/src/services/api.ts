/**
 * REST API Client for Smart Underground Mine Safety SCADA
 */
import {
  DashboardStats,
  ZoneData,
  SensorData,
  WorkerData,
  FanData,
  DamperData,
  AlertData,
  ScenarioData,
  TopologyNode,
  TopologyBranch,
  EvacuationPlan,
  TelemetryPoint
} from '../types/mine';

const BASE_URL = '';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${url}`, options);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`API Error [${res.status}]: ${errorText}`);
  }
  return res.json();
}

export const api = {
  // Dashboard
  getDashboardStats: () => fetchJson<DashboardStats>('/api/dashboard/stats'),

  // Zones & Topology
  getZones: () => fetchJson<ZoneData[]>('/api/zones'),
  getZoneDetail: (zoneId: number) => fetchJson<ZoneData & { sensors: any[]; workers: any[] }>(`/api/zones/${zoneId}`),
  getTopologyNodes: () => fetchJson<TopologyNode[]>('/api/zones/topology/nodes'),
  getTopologyBranches: () => fetchJson<TopologyBranch[]>('/api/zones/topology/branches'),

  // Sensors
  getSensors: () => fetchJson<SensorData[]>('/api/sensors'),
  getSensorDetail: (id: number) => fetchJson<SensorData>(`/api/sensors/${id}`),
  injectSensorFault: (id: number, faultType: string, stuckVal?: number, driftRate?: number, durationSec = 300) =>
    fetchJson(`/api/sensors/${id}/fault`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fault_type: faultType, stuck_value: stuckVal, drift_rate: driftRate, duration_sec: durationSec }),
    }),
  calibrateSensor: (id: number, offset: number) =>
    fetchJson(`/api/sensors/${id}/calibrate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offset }),
    }),
  restoreSensor: (id: number) => fetchJson(`/api/sensors/${id}/restore`, { method: 'POST' }),

  // Workers
  getWorkers: () => fetchJson<WorkerData[]>('/api/workers'),
  getWorkerDetail: (id: number) => fetchJson<WorkerData>(`/api/workers/${id}`),
  assignWorkerZone: (id: number, zoneId: number) =>
    fetchJson(`/api/workers/${id}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone_id: zoneId }),
    }),
  toggleWorkerTracking: (id: number) => fetchJson(`/api/workers/${id}/tracking`, { method: 'POST' }),

  // Ventilation
  getFans: () => fetchJson<FanData[]>('/api/ventilation/fans'),
  getDampers: () => fetchJson<DamperData[]>('/api/ventilation/dampers'),
  controlFan: (fanCode: string, isRunning?: boolean, speedPercent?: number, faultType?: string) =>
    fetchJson(`/api/ventilation/fans/${fanCode}/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_running: isRunning, speed_percent: speedPercent, fault_type: faultType }),
    }),
  controlDamper: (damperCode: string, openingPercent: number) =>
    fetchJson(`/api/ventilation/dampers/${damperCode}/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opening_percent: openingPercent }),
    }),
  setVentilationMode: (mode: 'AUTO' | 'MANUAL') =>
    fetchJson('/api/ventilation/mode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
    }),
  getVentilationActions: () => fetchJson<any[]>('/api/ventilation/actions'),

  // Alerts
  getActiveAlerts: () => fetchJson<AlertData[]>('/api/alerts/active'),
  getAlertHistory: () => fetchJson<AlertData[]>('/api/alerts/history'),
  acknowledgeAlert: (alertId: number) => fetchJson(`/api/alerts/${alertId}/acknowledge`, { method: 'POST' }),
  resolveAlert: (alertId: number) => fetchJson(`/api/alerts/${alertId}/resolve`, { method: 'POST' }),

  // Emergency Scenarios
  getActiveScenarios: () => fetchJson<ScenarioData[]>('/api/scenarios/active'),
  getScenarioCatalog: () => fetchJson<any[]>('/api/scenarios/catalog'),
  triggerScenario: (scenarioType: string, targetZoneId = 1, severity = 1.0, durationSec = 300) =>
    fetchJson('/api/scenarios/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenario_type: scenarioType,
        target_zone_id: targetZoneId,
        severity,
        duration_sec: durationSec,
      }),
    }),
  stopScenario: (scenarioId: number) => fetchJson(`/api/scenarios/${scenarioId}/stop`, { method: 'POST' }),
  resetAllScenarios: () => fetchJson('/api/scenarios/reset', { method: 'POST' }),

  // Evacuation
  getEvacuationPlan: () => fetchJson<EvacuationPlan>('/api/evacuation/plan'),
  startEvacuation: () => fetchJson('/api/evacuation/start', { method: 'POST' }),
  resetEvacuation: () => fetchJson('/api/evacuation/reset', { method: 'POST' }),

  // Analytics & Exports
  getTelemetryHistory: () => fetchJson<TelemetryPoint[]>('/api/analytics/telemetry'),
  getSafetyReport: () => fetchJson<any>('/api/analytics/report'),
  getExportCsvUrl: () => '/api/analytics/export/csv',
  getExportJsonUrl: () => '/api/analytics/export/json',

  // Simulation Controls
  getSimulationStatus: () => fetchJson<any>('/api/simulation/status'),
  controlSimulation: (action: 'start' | 'pause' | 'resume' | 'reset' | 'step', speedMultiplier?: number, seed?: number) =>
    fetchJson('/api/simulation/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, speed_multiplier: speedMultiplier, seed }),
    }),
};
