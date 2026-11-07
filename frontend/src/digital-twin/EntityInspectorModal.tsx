/**
 * SCADA Entity Inspector HUD Modal
 * Displays deep inspection telemetry and live control actions for selected entities.
 */
import React from 'react';
import { X, Activity, AlertTriangle, ShieldCheck, Wrench, RefreshCw, UserCheck } from 'lucide-react';
import { ZoneData, SensorData, WorkerData } from '../types/mine';
import { api } from '../services/api';

interface EntityInspectorModalProps {
  entity: { type: 'ZONE' | 'SENSOR' | 'WORKER' | 'TUNNEL'; data: any } | null;
  onClose: () => void;
  onRefresh?: () => void;
}

export const EntityInspectorModal: React.FC<EntityInspectorModalProps> = ({
  entity,
  onClose,
  onRefresh,
}) => {
  if (!entity) return null;

  const { type, data } = entity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg bg-[#06111f] border border-cyan-500/40 rounded-lg shadow-2xl p-5 text-slate-200">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="text-base font-bold tracking-wide text-cyan-300 font-mono uppercase">
              {type} INSPECTION // {data.code || data.name || data.id}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        {type === 'ZONE' && (
          <div className="space-y-4 text-xs font-mono">
            <div>
              <h4 className="text-sm font-bold text-slate-100">{data.name}</h4>
              <p className="text-slate-400 text-[11px] mt-0.5">{data.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-3 rounded border border-slate-800">
              <div>Depth: <strong className="text-cyan-300">-{data.depth_m} m</strong></div>
              <div>Active Personnel: <strong className="text-emerald-300">{data.worker_count} miners</strong></div>
              <div>Methane (CH4): <strong className={data.ch4 >= 1.0 ? 'text-red-400' : 'text-cyan-300'}>{data.ch4} %</strong></div>
              <div>Carbon Monoxide: <strong className={data.co >= 25 ? 'text-red-400' : 'text-cyan-300'}>{data.co} ppm</strong></div>
              <div>Oxygen (O2): <strong className={data.o2 <= 19.5 ? 'text-red-400' : 'text-blue-300'}>{data.o2} %</strong></div>
              <div>Temperature: <strong className="text-amber-300">{data.temp} °C</strong></div>
              <div>Airflow Velocity: <strong className="text-cyan-300">{data.airflow} m/s</strong></div>
              <div>Relative Humidity: <strong className="text-slate-300">{data.humidity} %</strong></div>
              <div>Dust Concentration: <strong className="text-amber-300">{data.dust} mg/m³</strong></div>
              <div>Water Level: <strong className="text-blue-300">{data.water} m</strong></div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => {
                  api.triggerScenario('METHANE_LEAKAGE', data.id, 1.5);
                  onRefresh?.();
                  onClose();
                }}
                className="px-3 py-1.5 bg-red-950/80 hover:bg-red-800 border border-red-500/60 text-red-200 rounded text-xs transition"
              >
                Inject CH4 Leak
              </button>
            </div>
          </div>
        )}

        {type === 'SENSOR' && (
          <div className="space-y-4 text-xs font-mono">
            <div>
              <h4 className="text-sm font-bold text-slate-100">{data.name}</h4>
              <p className="text-slate-400 text-[11px]">Type: {data.sensor_type} | Zone: {data.zone_name}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-3 rounded border border-slate-800">
              <div>Telemetry Reading: <strong className="text-cyan-300 text-sm">{data.last_reading} {data.unit}</strong></div>
              <div>Status: <strong className={data.status === 'NORMAL' ? 'text-emerald-300' : 'text-red-400'}>{data.status}</strong></div>
              <div>Communication: <strong className={data.communication_status === 'ONLINE' ? 'text-emerald-300' : 'text-red-400'}>{data.communication_status}</strong></div>
              <div>Range: <strong>{data.min_range} - {data.max_range} {data.unit}</strong></div>
              <div>Accuracy: <strong>±{(data.accuracy * 100).toFixed(1)}%</strong></div>
              <div>Uncertainty: <strong>±{(data.uncertainty * 100).toFixed(1)}%</strong></div>
            </div>

            {/* Sensor Actions */}
            <div className="border-t border-slate-800 pt-3 flex flex-wrap gap-2 justify-end">
              <button
                onClick={async () => {
                  await api.injectSensorFault(data.id, 'DISCONNECTED');
                  onRefresh?.();
                  onClose();
                }}
                className="px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900 border border-amber-500/50 text-amber-200 rounded text-[11px]"
              >
                Simulate Disconnect
              </button>
              <button
                onClick={async () => {
                  await api.injectSensorFault(data.id, 'STUCK', data.last_reading * 2.5);
                  onRefresh?.();
                  onClose();
                }}
                className="px-2.5 py-1 bg-red-950/60 hover:bg-red-900 border border-red-500/50 text-red-200 rounded text-[11px]"
              >
                Inject Stuck Fault
              </button>
              <button
                onClick={async () => {
                  await api.restoreSensor(data.id);
                  onRefresh?.();
                  onClose();
                }}
                className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-800 border border-emerald-500/50 text-emerald-200 rounded text-[11px]"
              >
                Restore Normal
              </button>
            </div>
          </div>
        )}

        {type === 'WORKER' && (
          <div className="space-y-4 text-xs font-mono">
            <div>
              <h4 className="text-sm font-bold text-slate-100">{data.name}</h4>
              <p className="text-slate-400 text-[11px]">Role: {data.role} | ID: {data.code}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-3 rounded border border-slate-800">
              <div>Assigned Zone: <strong className="text-cyan-300">{data.assigned_zone_name}</strong></div>
              <div>Current Zone: <strong className="text-cyan-300">{data.current_zone_name}</strong></div>
              <div>Heart Rate: <strong className="text-red-400">{data.heart_rate} BPM</strong></div>
              <div>Movement: <strong className="text-slate-200">{data.movement_status}</strong></div>
              <div>Safety State: <strong className={data.safety_status === 'SAFE' ? 'text-emerald-300' : 'text-red-400'}>{data.safety_status}</strong></div>
              <div>Coordinates: <strong>({data.pos_x}, {data.pos_y}, {data.pos_z})</strong></div>
            </div>

            <div className="border-t border-slate-800 pt-3 flex gap-2 justify-end">
              <button
                onClick={async () => {
                  await api.toggleWorkerTracking(data.id);
                  onRefresh?.();
                  onClose();
                }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition"
              >
                Toggle Tracking Loss
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
