/**
 * Right SCADA Telemetry Sidebar:
 * Critical parameter monitoring, ventilation equipment status, historical alert ranking,
 * and active alarms with acknowledgment actions.
 */
import React from 'react';
import {
  Wind,
  Flame,
  Droplet,
  AlertTriangle,
  CheckCircle,
  Zap,
  Gauge,
  Sliders,
  Cpu,
  Power
} from 'lucide-react';
import { TelemetryPacket, AlertData, FanData } from '../types/mine';
import { api } from '../services/api';
import { VentilationTrendsChart } from '../charts/TelemetryCharts';

interface RightSidebarProps {
  telemetry: TelemetryPacket | null;
  onRefresh?: () => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({ telemetry, onRefresh }) => {
  if (!telemetry) {
    return (
      <aside className="w-80 h-full bg-[#050b14] border-l border-cyan-500/20 p-4 text-xs font-mono animate-pulse text-cyan-400">
        RECEIVING EQUIPMENT BUS...
      </aside>
    );
  }

  const {
    total_mine_airflow_m3s,
    total_power_kw,
    fans,
    dampers,
    active_alerts,
    last_controller_reason,
    telemetry_recent,
    zones
  } = telemetry;

  // Compute peak gas concentrations across all zones
  const peakCH4 = Math.max(...zones.map((z) => z.ch4), 0.0);
  const peakCO = Math.max(...zones.map((z) => z.co), 0.0);
  const minO2 = Math.min(...zones.map((z) => z.o2), 20.9);
  const peakWater = Math.max(...zones.map((z) => z.water), 0.2);

  const handleAcknowledge = async (alertId: number) => {
    try {
      await api.acknowledgeAlert(alertId);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to acknowledge alert:', e);
    }
  };

  return (
    <aside className="w-80 h-full flex flex-col gap-3 p-3 overflow-y-auto bg-[#050c18] border-l border-cyan-500/20 text-slate-200 select-none">
      {/* 1. Critical Parameter Monitoring */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2.5">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <Gauge size={14} className="text-cyan-400" />
            CRITICAL PARAMETER GAUGES
          </span>
          <span className="text-[9px] text-cyan-400 font-mono">MINE-WIDE PEAKS</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {/* Methane Peak */}
          <div className={`p-2 rounded border ${peakCH4 >= 1.5 ? 'bg-red-950/60 border-red-500/60 text-red-300' : peakCH4 >= 1.0 ? 'bg-amber-950/40 border-amber-500/40 text-amber-300' : 'bg-[#030912] border-slate-800 text-slate-300'}`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>METHANE (CH4)</span>
              {peakCH4 >= 1.0 && <AlertTriangle size={11} className="text-red-400" />}
            </div>
            <div className="text-lg font-bold mt-0.5">{peakCH4.toFixed(2)} %</div>
            <div className="text-[9px] opacity-75">Threshold: 1.0%</div>
          </div>

          {/* Carbon Monoxide Peak */}
          <div className={`p-2 rounded border ${peakCO >= 50 ? 'bg-red-950/60 border-red-500/60 text-red-300' : peakCO >= 25 ? 'bg-amber-950/40 border-amber-500/40 text-amber-300' : 'bg-[#030912] border-slate-800 text-slate-300'}`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>CARBON MONOXIDE</span>
              {peakCO >= 25 && <AlertTriangle size={11} className="text-red-400" />}
            </div>
            <div className="text-lg font-bold mt-0.5">{peakCO.toFixed(1)} ppm</div>
            <div className="text-[9px] opacity-75">Threshold: 25 ppm</div>
          </div>

          {/* Oxygen Minimum */}
          <div className={`p-2 rounded border ${minO2 <= 18 ? 'bg-red-950/60 border-red-500/60 text-red-300' : minO2 <= 19.5 ? 'bg-amber-950/40 border-amber-500/40 text-amber-300' : 'bg-[#030912] border-slate-800 text-slate-300'}`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>OXYGEN (O2)</span>
              {minO2 <= 19.5 && <AlertTriangle size={11} className="text-red-400" />}
            </div>
            <div className="text-lg font-bold mt-0.5">{minO2.toFixed(1)} %</div>
            <div className="text-[9px] opacity-75">Threshold: ≥19.5%</div>
          </div>

          {/* Flood / Sump Water */}
          <div className={`p-2 rounded border ${peakWater >= 1.6 ? 'bg-red-950/60 border-red-500/60 text-red-300' : peakWater >= 0.9 ? 'bg-amber-950/40 border-amber-500/40 text-amber-300' : 'bg-[#030912] border-slate-800 text-slate-300'}`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>SUMP WATER</span>
              <Droplet size={11} className="text-blue-400" />
            </div>
            <div className="text-lg font-bold mt-0.5">{peakWater.toFixed(2)} m</div>
            <div className="text-[9px] opacity-75">Max Safe: 0.9m</div>
          </div>
        </div>
      </div>

      {/* 2. Ventilation Equipment Status */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <Wind size={14} className="text-cyan-400" />
            VENTILATION SCADA STATUS
          </span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300">
            {total_mine_airflow_m3s} m³/s
          </span>
        </div>

        {/* Fan Status List */}
        <div className="space-y-1.5 mb-2.5">
          {fans.map((f) => (
            <div
              key={f.id}
              className={`p-1.5 rounded border text-[10px] font-mono flex items-center justify-between ${
                f.status === 'FAULT'
                  ? 'bg-red-950/40 border-red-500/40 text-red-300'
                  : f.is_running
                  ? 'bg-[#030914] border-slate-800 text-slate-300'
                  : 'bg-slate-900 border-slate-700 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    f.status === 'FAULT'
                      ? 'bg-red-500 animate-ping'
                      : f.is_running
                      ? 'bg-emerald-400 shadow-[0_0_6px_#00ff88]'
                      : 'bg-slate-500'
                  }`}
                />
                <span className="font-bold text-slate-200">{f.code}</span>
                <span className="text-[9px] text-slate-400">({f.type})</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{f.speed_percent}% RPM</span>
                <span className="text-cyan-400">{f.airflow_m3s} m³/s</span>
                <span className="text-amber-400">{f.power_kw} kW</span>
              </div>
            </div>
          ))}
        </div>

        {/* SCADA Auto Reason HUD */}
        <div className="p-2 rounded bg-[#02050b] border border-cyan-500/20 text-[10px] font-mono">
          <div className="text-cyan-400 font-bold mb-0.5 flex items-center gap-1">
            <Cpu size={11} /> SCADA LOGIC ACTION:
          </div>
          <p className="text-slate-300 leading-tight italic">{last_controller_reason}</p>
        </div>

        {/* Ventilation Airflow & Power Trends */}
        <div className="mt-2 pt-2 border-t border-slate-800/80">
          <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
            <span>VENTILATION AIRFLOW & POWER</span>
            <span className="text-cyan-400">{total_power_kw} kW</span>
          </div>
          <VentilationTrendsChart data={telemetry_recent} />
        </div>
      </div>

      {/* 3. Active Safety Alarms & Ranking */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30 flex-1">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <AlertTriangle size={14} className="text-cyan-400" />
            SAFETY ALARM FEED ({active_alerts.length})
          </span>
          <span className="text-[9px] text-slate-400">ISO 13849 LOG</span>
        </div>

        <div className="space-y-1.5 overflow-y-auto max-h-48 pr-1">
          {active_alerts.length === 0 ? (
            <div className="text-[11px] font-mono text-emerald-400/80 p-3 text-center border border-dashed border-emerald-500/30 rounded bg-emerald-950/10">
              <CheckCircle size={16} className="mx-auto mb-1 text-emerald-400" />
              NO ACTIVE SAFETY BREACHES
            </div>
          ) : (
            active_alerts.map((a) => {
              const isCrit = a.severity === 'CRITICAL' || a.severity === 'EMERGENCY';
              return (
                <div
                  key={a.id}
                  className={`p-2 rounded border text-[10px] font-mono ${
                    isCrit
                      ? 'bg-red-950/50 border-red-500/70 text-red-200 shadow-[0_0_10px_rgba(255,0,50,0.2)]'
                      : 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-0.5">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
                      {a.alert_code}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider">{a.severity}</span>
                  </div>
                  <div className="text-[10px] opacity-90 leading-tight mb-1.5">
                    {a.description}
                  </div>
                  <div className="flex items-center justify-between border-t border-current/20 pt-1">
                    <span className="opacity-75">{new Date(a.timestamp).toLocaleTimeString()}</span>
                    {!a.is_acknowledged ? (
                      <button
                        onClick={() => handleAcknowledge(a.id)}
                        className="px-2 py-0.5 bg-black/50 hover:bg-black/90 border border-current rounded text-[9px] transition"
                      >
                        ACKNOWLEDGE
                      </button>
                    ) : (
                      <span className="text-emerald-400 text-[9px] font-bold">ACKNOWLEDGED</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
