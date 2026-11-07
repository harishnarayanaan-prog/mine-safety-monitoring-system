/**
 * Virtual Environmental Sensor Network Management Page
 * Inventory, live telemetry, calibration controls, and fault injection.
 */
import React, { useState } from 'react';
import {
  Radio,
  Wrench,
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  Wifi,
  WifiOff,
  Search,
  Filter
} from 'lucide-react';
import { SensorData } from '../types/mine';
import { api } from '../services/api';

interface SensorManagementPageProps {
  sensors: SensorData[];
  onRefresh?: () => void;
}

export const SensorManagementPage: React.FC<SensorManagementPageProps> = ({
  sensors,
  onRefresh,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterZone, setFilterZone] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [calibratingId, setCalibratingId] = useState<number | null>(null);
  const [calibrationOffset, setCalibrationOffset] = useState<number>(0.0);

  const filteredSensors = sensors.filter((s) => {
    if (filterType !== 'ALL' && s.sensor_type !== filterType) return false;
    if (filterZone !== 'ALL' && s.zone_id.toString() !== filterZone) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        s.name.toLowerCase().includes(term) ||
        s.code.toLowerCase().includes(term) ||
        s.zone_name.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const handleInjectFault = async (sensorId: number, faultType: string) => {
    try {
      await api.injectSensorFault(sensorId, faultType);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to inject sensor fault:', e);
    }
  };

  const handleRestore = async (sensorId: number) => {
    try {
      await api.restoreSensor(sensorId);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to restore sensor:', e);
    }
  };

  const handleApplyCalibration = async (sensorId: number) => {
    try {
      await api.calibrateSensor(sensorId, calibrationOffset);
      setCalibratingId(null);
      setCalibrationOffset(0.0);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to calibrate sensor:', e);
    }
  };

  const sensorTypes = ['ALL', 'CH4', 'CO', 'CO2', 'O2', 'TEMP', 'HUMIDITY', 'AIRFLOW', 'PRESSURE', 'DUST', 'WATER'];

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-5">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Radio className="text-cyan-400" />
            VIRTUAL SENSOR NETWORK MANAGEMENT
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Diagnostic telemetry, calibration status, and fault injection for all underground transducers.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            TOTAL NODES: <strong className="text-cyan-300">{sensors.length}</strong>
          </span>
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            ONLINE: <strong className="text-emerald-400">{sensors.filter((s) => s.communication_status === 'ONLINE').length}</strong>
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search size={14} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search sensor code, name, or zone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#02050b] border border-slate-700 rounded px-2.5 py-1 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Type:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-[#02050b] border border-slate-700 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              {sensorTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Zone:</span>
            <select
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value)}
              className="bg-[#02050b] border border-slate-700 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">All Zones</option>
              {[1, 2, 3, 4, 5, 6].map((z) => (
                <option key={z} value={z.toString()}>Zone {z}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sensor Inventory Table */}
      <div className="scada-panel rounded-lg border border-cyan-500/30 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#040c18] border-b border-cyan-500/20 text-cyan-300">
              <tr>
                <th className="p-3">TAG / CODE</th>
                <th className="p-3">SENSOR NAME</th>
                <th className="p-3">ZONE</th>
                <th className="p-3">READING</th>
                <th className="p-3">HEALTH / STATUS</th>
                <th className="p-3">COMM BUS</th>
                <th className="p-3">CALIBRATION</th>
                <th className="p-3 text-right">ACTIONS / FAULT INJECTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredSensors.map((s) => {
                const isOffline = s.communication_status === 'OFFLINE' || s.status === 'DISCONNECTED';
                const isFault = s.status !== 'NORMAL';
                const isAlert = s.alert_level === 'CRITICAL' || s.alert_level === 'EMERGENCY';

                return (
                  <tr key={s.id} className="hover:bg-cyan-950/20 transition">
                    <td className="p-3 font-bold text-cyan-400">{s.code}</td>
                    <td className="p-3 text-slate-200">{s.name}</td>
                    <td className="p-3 text-slate-400">{s.zone_name}</td>
                    <td className="p-3 font-bold">
                      <span className={isAlert ? 'text-red-400 animate-pulse' : 'text-slate-100'}>
                        {isOffline ? 'N/A' : `${s.last_reading} ${s.unit}`}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isFault
                            ? 'bg-red-950 border border-red-500/50 text-red-300'
                            : 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="flex items-center gap-1">
                        {isOffline ? (
                          <>
                            <WifiOff size={12} className="text-red-400" />
                            <span className="text-red-400">OFFLINE</span>
                          </>
                        ) : (
                          <>
                            <Wifi size={12} className="text-emerald-400" />
                            <span className="text-emerald-400">ONLINE</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">
                      Offset: {s.calibration_offset} {s.unit}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              handleInjectFault(s.id, e.target.value);
                              e.target.value = '';
                            }
                          }}
                          defaultValue=""
                          className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-1.5 py-0.5 text-[10px] focus:outline-none hover:border-amber-400"
                        >
                          <option value="" disabled>Inject Fault...</option>
                          <option value="FAULT">Erratic Noise</option>
                          <option value="DISCONNECTED">Bus Severance</option>
                          <option value="STUCK">Stuck Value</option>
                          <option value="DRIFTING">Calibration Drift</option>
                          <option value="SPIKE">High Transient Spike</option>
                        </select>

                        <button
                          onClick={() => {
                            setCalibratingId(s.id);
                            setCalibrationOffset(s.calibration_offset);
                          }}
                          className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-[10px] text-slate-300 transition"
                          title="Calibrate Zero / Span"
                        >
                          Calibrate
                        </button>

                        <button
                          onClick={() => handleRestore(s.id)}
                          className="px-2 py-0.5 bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-500/60 rounded text-[10px] text-emerald-300 transition"
                          title="Restore Normal Telemetry"
                        >
                          Restore
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Calibration Sub-Modal */}
      {calibratingId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#050e1c] border border-cyan-500/50 rounded-lg p-5 w-full max-w-sm font-mono shadow-2xl">
            <h3 className="text-sm font-bold text-cyan-300 mb-2">CALIBRATE SENSOR // NODE #{calibratingId}</h3>
            <p className="text-xs text-slate-400 mb-3">Adjust offset to calibrate transducer zero drift.</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">Offset Adjustment:</label>
                <input
                  type="number"
                  step="0.01"
                  value={calibrationOffset}
                  onChange={(e) => setCalibrationOffset(parseFloat(e.target.value) || 0.0)}
                  className="w-full bg-[#02050b] border border-slate-700 rounded px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setCalibratingId(null)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleApplyCalibration(calibratingId)}
                  className="px-3 py-1 bg-cyan-700 hover:bg-cyan-600 rounded text-xs text-white"
                >
                  Apply Calibration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
