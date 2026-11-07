/**
 * Emergency Evacuation and Egress Route Planning Page
 * Displays Dijkstra shortest path routing, safe exits, and personnel escape progress.
 */
import React from 'react';
import {
  ShieldAlert,
  LogOut,
  MapPin,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Navigation,
  Clock
} from 'lucide-react';
import { EvacuationPlan } from '../types/mine';
import { api } from '../services/api';

interface EvacuationManagementPageProps {
  evacuationPlan: EvacuationPlan | null;
  onRefresh?: () => void;
}

export const EvacuationManagementPage: React.FC<EvacuationManagementPageProps> = ({
  evacuationPlan,
  onRefresh,
}) => {
  if (!evacuationPlan) {
    return <div className="p-8 font-mono text-cyan-400">Loading evacuation egress graph...</div>;
  }

  const {
    active_emergency,
    affected_zones,
    blocked_tunnels,
    safe_exits,
    workers_reachable,
    workers_trapped,
    routes
  } = evacuationPlan;

  const handleStartEvacuation = async () => {
    try {
      await api.startEvacuation();
      onRefresh?.();
    } catch (e) {
      console.error('Failed to start evacuation:', e);
    }
  };

  const handleResetEvacuation = async () => {
    try {
      await api.resetEvacuation();
      onRefresh?.();
    } catch (e) {
      console.error('Failed to reset evacuation:', e);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <LogOut className="text-emerald-400" />
            EMERGENCY EVACUATION & DIJKSTRA EGRESS PLANNING
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time graph-based escape routing calculating optimal paths avoiding smoke, methane, and collapsed drifts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {active_emergency ? (
            <button
              onClick={handleResetEvacuation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs transition"
            >
              <RotateCcw size={13} />
              RESET EVACUATION SEQUENCE
            </button>
          ) : (
            <button
              onClick={handleStartEvacuation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition shadow-[0_0_12px_rgba(255,0,50,0.4)]"
            >
              <ShieldAlert size={14} />
              DISPATCH FULL MINE EVACUATION ORDER
            </button>
          )}
        </div>
      </div>

      {/* Evacuation Status Overview Card */}
      <div className={`scada-panel p-4 rounded-lg border ${active_emergency ? 'border-red-500/80 bg-red-950/20' : 'border-cyan-500/30'}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <div className="text-[10px] text-slate-400">ALARM STATUS</div>
            <div className={`text-base font-bold mt-0.5 ${active_emergency ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
              {active_emergency ? 'CRITICAL EVACUATION ACTIVE' : 'NOMINAL / STANDBY'}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">PERSONNEL REACHABLE</div>
            <div className="text-base font-bold text-emerald-400 mt-0.5">{workers_reachable} Miners</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">PERSONNEL TRAPPED</div>
            <div className={`text-base font-bold mt-0.5 ${workers_trapped > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`}>
              {workers_trapped} Miners
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">BLOCKED AIRWAYS</div>
            <div className="text-base font-bold text-amber-400 mt-0.5">
              {blocked_tunnels.length > 0 ? blocked_tunnels.join(', ') : 'None (All Clear)'}
            </div>
          </div>
        </div>
      </div>

      {/* Safe Exits & Refuge Stations */}
      <div>
        <h3 className="text-sm font-bold text-cyan-300 mb-3 flex items-center gap-1.5">
          <MapPin size={16} /> SAFE PORTALS & DESIGNATED REFUGE CHAMBERS
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {safe_exits.map((ex) => (
            <div key={ex.id} className="scada-panel p-3 rounded border border-emerald-500/30 bg-emerald-950/10">
              <div className="font-bold text-emerald-300 text-xs mb-1">{ex.name}</div>
              <div className="text-[10px] text-slate-400">
                {ex.is_surface ? 'Direct Surface Egress' : 'Permanent Steel Refuge Pod'}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Coordinates: ({ex.pos[0]}, {ex.pos[1]}, {ex.pos[2]}m)
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Egress Routes Table */}
      <div className="scada-panel rounded-lg border border-cyan-500/30 overflow-hidden shadow-xl">
        <div className="p-3 border-b border-cyan-500/20 bg-[#040c18] font-bold text-xs text-cyan-300 flex items-center gap-2">
          <Navigation size={14} />
          PERSONNEL DIJKSTRA ESCAPE TRAJECTORIES
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#030814] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">MINER NAME</th>
                <th className="p-3">ORIGIN SECTOR</th>
                <th className="p-3">ASSIGNED ESCAPE DESTINATION</th>
                <th className="p-3">DISTANCE (m)</th>
                <th className="p-3">EST. ESCAPE TIME</th>
                <th className="p-3">HAZARD SCORE</th>
                <th className="p-3 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {routes.map((r) => (
                <tr key={r.worker_id} className="hover:bg-cyan-950/20 transition">
                  <td className="p-3 font-bold text-slate-100">{r.worker_name}</td>
                  <td className="p-3 text-slate-400">Zone #{r.start_zone_id}</td>
                  <td className="p-3 text-cyan-300">{r.exit_name}</td>
                  <td className="p-3 font-bold">{r.total_distance_m} m</td>
                  <td className="p-3 flex items-center gap-1 text-slate-300">
                    <Clock size={11} className="text-cyan-400" />
                    {r.estimated_time_sec} s
                  </td>
                  <td className="p-3 text-amber-300">{r.hazard_score}</td>
                  <td className="p-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        r.is_trapped
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                      }`}
                    >
                      {r.is_trapped ? 'TRAPPED (NO ROUTE)' : 'ROUTE SECURED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
