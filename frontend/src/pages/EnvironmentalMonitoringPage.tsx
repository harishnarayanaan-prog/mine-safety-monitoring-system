/**
 * Dedicated Environmental Monitoring Page
 * Comprehensive atmospheric telemetry matrix across all mine working zones.
 */
import React from 'react';
import {
  Activity,
  Wind,
  Flame,
  Droplet,
  Gauge,
  Thermometer,
  Compass,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { TelemetryPacket, ZoneData } from '../types/mine';

interface EnvironmentalMonitoringPageProps {
  telemetry: TelemetryPacket | null;
}

export const EnvironmentalMonitoringPage: React.FC<EnvironmentalMonitoringPageProps> = ({ telemetry }) => {
  if (!telemetry) {
    return <div className="p-8 font-mono text-cyan-400">Loading atmospheric data...</div>;
  }

  const { zones } = telemetry;

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Activity className="text-cyan-400" />
            ATMOSPHERIC & ENVIRONMENTAL MONITORING
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time multi-gas, thermodynamic, and airflow velocity telemetry across all underground sectors.
          </p>
        </div>
        <div className="flex gap-3 text-xs">
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            NORMAL: <strong className="text-emerald-400">4 ZONES</strong>
          </span>
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            TOTAL FLOW: <strong className="text-cyan-400">{telemetry.total_mine_airflow_m3s} m³/s</strong>
          </span>
        </div>
      </div>

      {/* Grid of Zone Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {zones.map((z) => {
          const isDanger = z.ch4 >= 1.5 || z.co >= 50 || z.o2 <= 18 || z.temp >= 35;
          const isWarn = z.ch4 >= 1.0 || z.co >= 25 || z.o2 <= 19.5 || z.temp >= 28;

          return (
            <div
              key={z.id}
              className={`scada-panel p-4 rounded-lg border transition-all duration-200 ${
                isDanger
                  ? 'border-red-500/70 bg-red-950/25 shadow-[0_0_15px_rgba(255,0,50,0.2)]'
                  : isWarn
                  ? 'border-amber-500/60 bg-amber-950/20'
                  : 'border-cyan-500/30 hover:border-cyan-400/60'
              }`}
            >
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2 mb-3">
                <div>
                  <span className="font-bold text-sm text-cyan-300">{z.name}</span>
                  <div className="text-[10px] text-slate-400">{z.code} // Depth: -{z.depth_m} m</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isDanger ? 'bg-red-600 text-white animate-pulse' : isWarn ? 'bg-amber-600 text-black' : 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
                  }`}
                >
                  {isDanger ? 'CRITICAL' : isWarn ? 'WARNING' : 'NOMINAL'}
                </span>
              </div>

              {/* Gas Matrix */}
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div className="bg-[#02050b] p-2 rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-400">Methane (CH4)</div>
                  <div className={`text-base font-bold mt-0.5 ${z.ch4 >= 1.0 ? 'text-red-400' : 'text-cyan-300'}`}>
                    {z.ch4} %
                  </div>
                  <div className="text-[9px] text-slate-500">Normal &lt; 1.0%</div>
                </div>

                <div className="bg-[#02050b] p-2 rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-400">Carbon Monoxide (CO)</div>
                  <div className={`text-base font-bold mt-0.5 ${z.co >= 25 ? 'text-red-400' : 'text-cyan-300'}`}>
                    {z.co} ppm
                  </div>
                  <div className="text-[9px] text-slate-500">Threshold: 25 ppm</div>
                </div>

                <div className="bg-[#02050b] p-2 rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-400">Oxygen (O2)</div>
                  <div className={`text-base font-bold mt-0.5 ${z.o2 <= 19.5 ? 'text-red-400' : 'text-blue-300'}`}>
                    {z.o2} %
                  </div>
                  <div className="text-[9px] text-slate-500">Minimum: 19.5%</div>
                </div>

                <div className="bg-[#02050b] p-2 rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-400">Carbon Dioxide (CO2)</div>
                  <div className="text-base font-bold mt-0.5 text-slate-200">
                    {z.co2} %
                  </div>
                  <div className="text-[9px] text-slate-500">Threshold: 0.5%</div>
                </div>
              </div>

              {/* Physical Parameters */}
              <div className="grid grid-cols-3 gap-1.5 text-[11px] bg-slate-900/50 p-2 rounded border border-slate-800 mb-2">
                <div>
                  <span className="text-[9px] text-slate-400 block">Temperature</span>
                  <strong className="text-amber-300">{z.temp} °C</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block">Air Velocity</span>
                  <strong className="text-cyan-300">{z.airflow} m/s</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block">Pressure</span>
                  <strong className="text-slate-300">{z.pressure} kPa</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block">Humidity</span>
                  <strong className="text-slate-300">{z.humidity} %</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block">Dust (Particulate)</span>
                  <strong className="text-amber-300">{z.dust} mg/m³</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block">Water Sump</span>
                  <strong className="text-blue-300">{z.water} m</strong>
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>Underground Workers: <strong className="text-slate-200">{z.worker_count}</strong></span>
                <span>Active Alarms: <strong className={z.active_alerts_count > 0 ? 'text-red-400' : 'text-emerald-400'}>{z.active_alerts_count}</strong></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
