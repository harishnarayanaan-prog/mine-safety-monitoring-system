/**
 * Centralized Safety Alerts and Alarm Management Page
 */
import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  CheckCircle,
  Clock,
  Filter,
  ShieldCheck,
  Search,
  Check
} from 'lucide-react';
import { AlertData } from '../types/mine';
import { api } from '../services/api';

interface SafetyAlertsPageProps {
  activeAlerts: AlertData[];
  onRefresh?: () => void;
}

export const SafetyAlertsPage: React.FC<SafetyAlertsPageProps> = ({
  activeAlerts,
  onRefresh,
}) => {
  const [historyAlerts, setHistoryAlerts] = useState<AlertData[]>([]);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'HISTORY'>('ACTIVE');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

  useEffect(() => {
    api.getAlertHistory()
      .then((data) => setHistoryAlerts(data))
      .catch((err) => console.error('Failed to load alert history:', err));
  }, [activeAlerts]);

  const handleAcknowledge = async (id: number) => {
    try {
      await api.acknowledgeAlert(id);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to acknowledge alert:', e);
    }
  };

  const handleResolve = async (id: number) => {
    try {
      await api.resolveAlert(id);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to resolve alert:', e);
    }
  };

  const currentList = activeTab === 'ACTIVE' ? activeAlerts : historyAlerts;
  const filtered = currentList.filter((a) => {
    if (filterSeverity !== 'ALL' && a.severity !== filterSeverity) return false;
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-5">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <AlertTriangle className="text-cyan-400" />
            CENTRALIZED SAFETY ALARM DISPATCH
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            IEC 61508 / ISO 13849 incident logging, acknowledgement workflows, and corrective action procedures.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 border border-slate-700 rounded p-1 flex text-xs">
            <button
              onClick={() => setActiveTab('ACTIVE')}
              className={`px-3 py-1 rounded transition font-bold ${
                activeTab === 'ACTIVE' ? 'bg-cyan-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              ACTIVE ALARMS ({activeAlerts.length})
            </button>
            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`px-3 py-1 rounded transition font-bold ${
                activeTab === 'HISTORY' ? 'bg-cyan-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              ALARM LOG ({historyAlerts.length})
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="scada-panel p-3 rounded-lg border border-cyan-500/30 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-cyan-400" />
          <span className="text-slate-400">Severity Filter:</span>
          {['ALL', 'EMERGENCY', 'CRITICAL', 'WARNING', 'INFO'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-2.5 py-0.5 rounded text-[11px] transition ${
                filterSeverity === sev
                  ? 'bg-cyan-950 border border-cyan-400 text-cyan-200 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
        <div className="text-[10px] text-slate-500">
          Acknowledging an alert records operator acknowledgement, but will not clear dangerous atmospheric conditions.
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="scada-panel p-8 text-center rounded-lg border border-cyan-500/20 text-emerald-400">
            <CheckCircle size={32} className="mx-auto mb-2 text-emerald-400" />
            <h3 className="font-bold text-sm">NO ACTIVE ALARMS IN THIS CATEGORY</h3>
            <p className="text-xs text-slate-400 mt-1">All atmospheric safety thresholds are currently satisfied.</p>
          </div>
        ) : (
          filtered.map((a) => {
            const isCrit = a.severity === 'CRITICAL' || a.severity === 'EMERGENCY';
            const isWarn = a.severity === 'WARNING';

            return (
              <div
                key={a.id}
                className={`scada-panel p-4 rounded-lg border transition ${
                  isCrit
                    ? 'border-red-500/80 bg-red-950/20 shadow-[0_0_15px_rgba(255,0,50,0.15)]'
                    : isWarn
                    ? 'border-amber-500/60 bg-amber-950/20'
                    : 'border-cyan-500/30'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isCrit
                          ? 'bg-red-600 text-white animate-pulse'
                          : isWarn
                          ? 'bg-amber-600 text-black'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {a.severity}
                    </span>
                    <span className="font-bold text-sm text-cyan-300">{a.alert_code}</span>
                    <span className="text-xs text-slate-400">Zone #{a.zone_id}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <Clock size={12} className="text-slate-400" />
                    <span className="text-slate-400">{new Date(a.timestamp).toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mb-3">
                  <div className="md:col-span-2">
                    <div className="text-slate-200 font-bold mb-1">{a.description}</div>
                    <div className="text-slate-400 text-[11px]">
                      <strong>Corrective Action:</strong> {a.recommended_action}
                    </div>
                  </div>

                  <div className="bg-[#02050b] p-2 rounded border border-slate-800 text-[11px]">
                    <div>Parameter: <strong>{a.parameter}</strong></div>
                    <div>Recorded Level: <strong className="text-red-400">{a.current_value}</strong></div>
                    <div>Configured Limit: <strong>{a.threshold_value}</strong></div>
                  </div>
                </div>

                {/* Actions Bar */}
                <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className={a.is_acknowledged ? 'text-emerald-400' : 'text-amber-400'}>
                      {a.is_acknowledged ? '✓ Acknowledged by Control Room' : '⚠ Unacknowledged Alarm'}
                    </span>
                    {a.is_resolved && (
                      <span className="text-slate-400">| Resolved at {new Date(a.resolved_at!).toLocaleTimeString()}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!a.is_acknowledged && (
                      <button
                        onClick={() => handleAcknowledge(a.id)}
                        className="px-3 py-1 bg-amber-950/80 hover:bg-amber-800 border border-amber-500/50 text-amber-200 rounded transition font-bold"
                      >
                        Acknowledge
                      </button>
                    )}
                    {!a.is_resolved && (
                      <button
                        onClick={() => handleResolve(a.id)}
                        className="px-3 py-1 bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-500/50 text-emerald-200 rounded transition"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
