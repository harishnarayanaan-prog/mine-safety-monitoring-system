/**
 * Left SCADA Telemetry Sidebar:
 * Overall safety statistics, abnormal incident overview, environmental analysis,
 * sensor distribution, and gas concentration trends.
 */
import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertOctagon,
  Radio,
  Wind,
  Flame,
  Droplet,
  Users,
  Activity,
  Layers
} from 'lucide-react';
import { TelemetryPacket, ZoneData } from '../types/mine';
import { GasTrendsChart, SafetyIndexChart } from '../charts/TelemetryCharts';

interface LeftSidebarProps {
  telemetry: TelemetryPacket | null;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ telemetry }) => {
  if (!telemetry) {
    return (
      <aside className="w-80 h-full bg-[#050b14] border-r border-cyan-500/20 p-4 text-xs font-mono animate-pulse text-cyan-400">
        INITIALIZING SCADA TELEMETRY BUS...
      </aside>
    );
  }

  const {
    overall_safety_index,
    active_alerts_count,
    active_scenarios_count,
    worker_stats,
    total_mine_airflow_m3s,
    zones,
    telemetry_recent
  } = telemetry;

  const criticalCount = telemetry.active_alerts.filter(
    (a) => a.severity === 'CRITICAL' || a.severity === 'EMERGENCY'
  ).length;

  return (
    <aside className="w-80 h-full flex flex-col gap-3 p-3 overflow-y-auto bg-[#050c18] border-r border-cyan-500/20 text-slate-200 select-none">
      {/* 1. Overall Safety Statistics */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2.5">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-cyan-400" />
            SAFETY INTEGRITY LEVEL
          </span>
          <span className="text-[9px] text-slate-400 font-mono">SIL-2 COMPLIANT</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="bg-[#030912]/80 p-2 rounded border border-slate-800">
            <div className="text-[10px] text-slate-400">SAFETY INDEX</div>
            <div className={`text-xl font-bold mt-0.5 ${overall_safety_index >= 85 ? 'text-emerald-400' : overall_safety_index >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
              {overall_safety_index.toFixed(1)}%
            </div>
            <div className="text-[9px] text-slate-500">Normal Threshold ≥ 85%</div>
          </div>

          <div className="bg-[#030912]/80 p-2 rounded border border-slate-800">
            <div className="text-[10px] text-slate-400">ACTIVE HAZARDS</div>
            <div className={`text-xl font-bold mt-0.5 ${criticalCount > 0 ? 'text-red-400' : active_alerts_count > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {active_alerts_count}
            </div>
            <div className="text-[9px] text-slate-500">{criticalCount} Critical Alarms</div>
          </div>
        </div>

        {/* Safety Trend Sparkline */}
        <div className="mt-2.5 pt-2 border-t border-slate-800/80">
          <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
            <span>24H SAFETY INDEX TELEMETRY</span>
            <span className="text-emerald-400">REALTIME</span>
          </div>
          <SafetyIndexChart data={telemetry_recent} />
        </div>
      </div>

      {/* 2. Abnormal Incident Overview */}
      <div className={`scada-panel p-3 rounded-lg border ${criticalCount > 0 ? 'border-red-500/40 bg-red-950/20' : 'border-cyan-500/30'}`}>
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <AlertOctagon size={14} className={criticalCount > 0 ? 'text-red-400 animate-pulse' : 'text-cyan-400'} />
            ABNORMAL INCIDENT SUMMARY
          </span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
            {active_scenarios_count} SIM EVENTS
          </span>
        </div>

        <div className="space-y-1.5 text-xs font-mono">
          <div className="flex justify-between items-center py-1 border-b border-slate-800/50">
            <span className="text-slate-400">Personnel Underground:</span>
            <span className="text-slate-100 font-bold">{worker_stats.total} Miners</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-800/50">
            <span className="text-slate-400">Personnel in Safe Sectors:</span>
            <span className="text-emerald-400 font-bold">{worker_stats.safe}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-800/50">
            <span className="text-slate-400">Personnel Evacuating:</span>
            <span className="text-amber-400 font-bold">{worker_stats.evacuating}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400">Personnel Trapped / Isolated:</span>
            <span className={`font-bold ${worker_stats.trapped > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`}>
              {worker_stats.trapped}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Environmental Condition Analysis */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30 flex-1">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <Activity size={14} className="text-cyan-400" />
            ZONE ATMOSPHERE MATRIX
          </span>
          <span className="text-[9px] text-slate-400">6 ACTIVE STOPES</span>
        </div>

        <div className="space-y-2 overflow-y-auto max-h-56 pr-1">
          {zones.map((z) => {
            const isWarn = z.ch4 >= 1.0 || z.co >= 25 || z.temp >= 30;
            return (
              <div
                key={z.id}
                className={`p-2 rounded border text-[11px] font-mono ${
                  isWarn
                    ? 'bg-red-950/30 border-red-500/40 text-red-200'
                    : 'bg-[#030914] border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-cyan-400">{z.code}</span>
                  <span className="text-[9px] opacity-75">{z.depth_m}m depth</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px]">
                  <div>CH4: <strong className={z.ch4 >= 1.0 ? 'text-red-400' : 'text-slate-100'}>{z.ch4}%</strong></div>
                  <div>CO: <strong className={z.co >= 25 ? 'text-red-400' : 'text-slate-100'}>{z.co}ppm</strong></div>
                  <div>Temp: <strong className="text-amber-300">{z.temp}°C</strong></div>
                  <div>O2: <strong className="text-blue-300">{z.o2}%</strong></div>
                  <div>Air: <strong>{z.airflow}m/s</strong></div>
                  <div>Dust: <strong>{z.dust}mg</strong></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Gas Concentration Telemetry Trends */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-2">
          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
            <Layers size={14} className="text-cyan-400" />
            GAS CONCENTRATION TRENDS
          </span>
          <span className="text-[9px] text-cyan-400 font-mono">CH4 / CO PPM</span>
        </div>
        <GasTrendsChart data={telemetry_recent} />
      </div>
    </aside>
  );
};
