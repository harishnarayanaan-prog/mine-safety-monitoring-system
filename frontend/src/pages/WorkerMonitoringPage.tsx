/**
 * Virtual Worker Personnel Tracking & Biometrics Page
 */
import React, { useState } from 'react';
import {
  Users,
  Heart,
  Shield,
  Activity,
  MapPin,
  AlertOctagon,
  Radio,
  CheckCircle,
  Search
} from 'lucide-react';
import { WorkerData } from '../types/mine';
import { api } from '../services/api';

interface WorkerMonitoringPageProps {
  workers: WorkerData[];
  onRefresh?: () => void;
}

export const WorkerMonitoringPage: React.FC<WorkerMonitoringPageProps> = ({
  workers,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filtered = workers.filter((w) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      w.name.toLowerCase().includes(term) ||
      w.code.toLowerCase().includes(term) ||
      w.role.toLowerCase().includes(term) ||
      w.assigned_zone_name.toLowerCase().includes(term)
    );
  });

  const handleReassign = async (workerId: number, zoneId: number) => {
    try {
      await api.assignWorkerZone(workerId, zoneId);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to reassign worker:', e);
    }
  };

  const handleToggleTracking = async (workerId: number) => {
    try {
      await api.toggleWorkerTracking(workerId);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to toggle tracking:', e);
    }
  };

  const safeCount = workers.filter((w) => w.safety_status === 'SAFE').length;
  const trappedCount = workers.filter((w) => w.movement_status === 'TRAPPED').length;
  const evacuatingCount = workers.filter((w) => w.movement_status === 'EVACUATING').length;

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Users className="text-cyan-400" />
            UNDERGROUND PERSONNEL TRACKING & BIOMETRICS
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            RFID beacon telemetry, stope assignments, kinematics, and cardiovascular strain monitoring.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            TOTAL CREW: <strong className="text-cyan-300">{workers.length}</strong>
          </span>
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            SAFE: <strong className="text-emerald-400">{safeCount}</strong>
          </span>
          <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            EVACUATING: <strong className="text-amber-400">{evacuatingCount}</strong>
          </span>
          {trappedCount > 0 && (
            <span className="px-3 py-1 rounded bg-red-950 border border-red-500 text-red-300 animate-pulse">
              TRAPPED: <strong>{trappedCount}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30 flex items-center gap-3 text-xs">
        <Search size={14} className="text-slate-400" />
        <input
          type="text"
          placeholder="Filter miners by name, role, ID, or zone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 bg-[#02050b] border border-slate-700 rounded px-2.5 py-1 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* Personnel Table */}
      <div className="scada-panel rounded-lg border border-cyan-500/30 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#040c18] border-b border-cyan-500/20 text-cyan-300">
              <tr>
                <th className="p-3">TAG / ID</th>
                <th className="p-3">MINER NAME</th>
                <th className="p-3">ROLE</th>
                <th className="p-3">SECTOR / ZONE</th>
                <th className="p-3">HEART RATE</th>
                <th className="p-3">MOVEMENT</th>
                <th className="p-3">SAFETY STATE</th>
                <th className="p-3">TRACKING</th>
                <th className="p-3 text-right">REASSIGN / DISPATCH</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((w) => {
                const isTrapped = w.movement_status === 'TRAPPED';
                const isDanger = w.safety_status === 'CRITICAL' || isTrapped;
                const isElevatedBpm = w.heart_rate >= 115;

                return (
                  <tr key={w.id} className="hover:bg-cyan-950/20 transition">
                    <td className="p-3 font-bold text-cyan-400">{w.code}</td>
                    <td className="p-3 text-slate-100 font-bold">{w.name}</td>
                    <td className="p-3 text-slate-400">{w.role}</td>
                    <td className="p-3 text-slate-300">{w.current_zone_name}</td>
                    <td className="p-3">
                      <span className={`flex items-center gap-1 font-bold ${isElevatedBpm ? 'text-red-400 animate-pulse' : 'text-slate-200'}`}>
                        <Heart size={12} className={isElevatedBpm ? 'text-red-500' : 'text-rose-400'} />
                        {w.heart_rate} BPM
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="text-slate-300">{w.movement_status}</span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isDanger
                            ? 'bg-red-950 border border-red-500 text-red-300 animate-pulse'
                            : w.movement_status === 'EVACUATING'
                            ? 'bg-amber-950 border border-amber-500 text-amber-300'
                            : 'bg-emerald-950 border border-emerald-500 text-emerald-300'
                        }`}
                      >
                        {w.safety_status}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleToggleTracking(w.id)}
                        className={`px-2 py-0.5 rounded text-[10px] border transition ${
                          w.tracking_active
                            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                            : 'bg-red-950 border-red-500 text-red-300'
                        }`}
                      >
                        {w.tracking_active ? 'ONLINE' : 'LOST'}
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleReassign(w.id, parseInt(e.target.value, 10));
                          }
                        }}
                        value={w.assigned_zone_id || ''}
                        className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-0.5 text-[10px] focus:outline-none hover:border-cyan-400"
                      >
                        <option value={1}>Face 101</option>
                        <option value={2}>Heading 202</option>
                        <option value={3}>Substation 303</option>
                        <option value={4}>Sump 404</option>
                        <option value={5}>Belt Drift 505</option>
                        <option value={6}>Deep Stope 606</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
