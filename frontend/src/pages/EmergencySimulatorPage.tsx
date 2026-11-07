/**
 * Emergency Scenario Simulator Page
 * Interactive control room for injecting and evaluating the 12 industrial disaster scenarios.
 */
import React, { useState, useEffect } from 'react';
import {
  Flame,
  AlertTriangle,
  Wind,
  Droplet,
  Radio,
  Users,
  Play,
  Square,
  RotateCcw,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { ScenarioData } from '../types/mine';
import { api } from '../services/api';

interface EmergencySimulatorPageProps {
  activeScenarios: ScenarioData[];
  onRefresh?: () => void;
}

export const EmergencySimulatorPage: React.FC<EmergencySimulatorPageProps> = ({
  activeScenarios,
  onRefresh,
}) => {
  const [catalog, setCatalog] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState<string>('METHANE_LEAKAGE');
  const [targetZone, setTargetZone] = useState<number>(1);
  const [severity, setSeverity] = useState<number>(1.5);
  const [duration, setDuration] = useState<number>(300);

  useEffect(() => {
    api.getScenarioCatalog()
      .then((data) => setCatalog(data))
      .catch((err) => console.error('Failed to load scenario catalog:', err));
  }, []);

  const handleTrigger = async () => {
    try {
      await api.triggerScenario(selectedType, targetZone, severity, duration);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to trigger scenario:', e);
    }
  };

  const handleStop = async (id: number) => {
    try {
      await api.stopScenario(id);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to stop scenario:', e);
    }
  };

  const handleResetAll = async () => {
    try {
      await api.resetAllScenarios();
      onRefresh?.();
    } catch (e) {
      console.error('Failed to reset scenarios:', e);
    }
  };

  const selectedScenarioInfo = catalog.find((c) => c.type === selectedType);

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Flame className="text-red-400" />
            EMERGENCY SCENARIO SIMULATOR & FAULT INJECTION
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Test and validate mine control systems, automatic ventilation responses, and personnel evacuation.
          </p>
        </div>

        <button
          onClick={handleResetAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-200 text-xs transition"
        >
          <RotateCcw size={13} />
          CLEAR ALL SCENARIOS
        </button>
      </div>

      {/* Active Disaster Scenarios Banner */}
      {activeScenarios.length > 0 && (
        <div className="scada-panel p-4 rounded-lg border border-red-500/60 bg-red-950/20 shadow-[0_0_20px_rgba(255,0,50,0.25)] space-y-2">
          <div className="flex items-center justify-between border-b border-red-500/30 pb-2">
            <span className="text-sm font-bold text-red-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              ACTIVE INDUSTRIAL DISASTER IN PROGRESS ({activeScenarios.length})
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {activeScenarios.map((sc) => (
              <div key={sc.id} className="p-3 bg-black/60 rounded border border-red-500/40 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-red-300">{sc.type}</div>
                  <div className="text-[11px] text-slate-400">
                    Zone: #{sc.target_zone_id} | Severity: {sc.severity}x | Time Remaining: <strong className="text-cyan-300">{sc.remaining_sec}s</strong>
                  </div>
                </div>
                <button
                  onClick={() => handleStop(sc.id)}
                  className="px-2.5 py-1 bg-red-900 hover:bg-red-800 text-white rounded text-[11px] transition flex items-center gap-1"
                >
                  <Square size={11} /> Abort
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scenario Injection Configuration Box */}
      <div className="scada-panel p-5 rounded-lg border border-cyan-500/30 space-y-4">
        <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
          <ShieldAlert size={16} /> CONFIGURE DISASTER SCENARIO INJECTION
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          {/* Select Scenario */}
          <div>
            <label className="text-slate-400 block mb-1.5">Scenario Type:</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#02050b] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              {catalog.map((c) => (
                <option key={c.type} value={c.type}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Target Zone */}
          <div>
            <label className="text-slate-400 block mb-1.5">Target Mining Sector:</label>
            <select
              value={targetZone}
              onChange={(e) => setTargetZone(parseInt(e.target.value, 10))}
              className="w-full bg-[#02050b] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value={1}>Zone 101 - North Longwall Face</option>
              <option value={2}>Zone 202 - South Heading Drift</option>
              <option value={3}>Zone 303 - Substation & Battery</option>
              <option value={4}>Zone 404 - Central Water Sump</option>
              <option value={5}>Zone 505 - Belt Conveyor Transfer</option>
              <option value={6}>Zone 606 - Deep Extraction Stope (-280m)</option>
            </select>
          </div>

          {/* Severity Slider */}
          <div>
            <div className="flex justify-between text-slate-400 mb-1.5">
              <span>Severity Magnitude:</span>
              <strong className="text-cyan-300">{severity}x</strong>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={severity}
              onChange={(e) => setSeverity(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 h-2 rounded cursor-pointer mt-2"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="text-slate-400 block mb-1.5">Duration (Seconds):</label>
            <input
              type="number"
              min={30}
              max={1800}
              step={30}
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value, 10) || 300)}
              className="w-full bg-[#02050b] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Selected Scenario Information Card */}
        {selectedScenarioInfo && (
          <div className="bg-[#02050b] p-3 rounded border border-slate-800 text-xs">
            <div className="text-slate-300 font-bold mb-1">{selectedScenarioInfo.name}</div>
            <p className="text-slate-400 text-[11px] mb-2">{selectedScenarioInfo.description}</p>
            <div className="flex gap-2">
              <span className="text-slate-500">Associated Hazards:</span>
              {selectedScenarioInfo.hazards.map((h: string, i: number) => (
                <span key={i} className="px-2 py-0.2 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-[10px]">
                  {h}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Launch Trigger Button */}
        <div className="pt-2">
          <button
            onClick={handleTrigger}
            className="w-full py-2.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-sm tracking-wider uppercase transition shadow-[0_0_15px_rgba(255,0,50,0.4)] flex items-center justify-center gap-2"
          >
            <Play size={16} /> TRIGGER SIMULATION DISASTER SCENARIO
          </button>
        </div>
      </div>
    </div>
  );
};
