/**
 * Simulation Control and Physics Engine Configuration Page
 */
import React, { useState } from 'react';
import {
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Zap,
  FastForward,
  Cpu,
  RefreshCw,
  CheckCircle
} from 'lucide-react';
import { TelemetryPacket } from '../types/mine';
import { api } from '../services/api';

interface SimulationSettingsPageProps {
  telemetry: TelemetryPacket | null;
  onRefresh?: () => void;
}

export const SimulationSettingsPage: React.FC<SimulationSettingsPageProps> = ({
  telemetry,
  onRefresh,
}) => {
  const [speed, setSpeed] = useState<number>(telemetry?.speed_multiplier || 1.0);
  const [seed, setSeed] = useState<number>(42);
  const [notice, setNotice] = useState<string | null>(null);

  const handleAction = async (action: 'start' | 'pause' | 'resume' | 'reset' | 'step', mult?: number, seedVal?: number) => {
    try {
      await api.controlSimulation(action, mult, seedVal);
      setNotice(`Action '${action.toUpperCase()}' executed successfully.`);
      setTimeout(() => setNotice(null), 3000);
      onRefresh?.();
    } catch (e: any) {
      console.error('Simulation control error:', e);
    }
  };

  const isRunning = telemetry ? telemetry.is_running : true;

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Sliders className="text-cyan-400" />
            SIMULATION ENGINE CONTROLS & MODEL PARAMETERS
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure backend integration time-steps, execution velocity, random seed determinism, and control modes.
          </p>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle size={14} />
          <span>{notice}</span>
        </div>
      )}

      {/* Main Execution Controls */}
      <div className="scada-panel p-5 rounded-lg border border-cyan-500/30 space-y-4">
        <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
          <Cpu size={16} /> LIFECYCLE CONTROLS
        </h3>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleAction(isRunning ? 'pause' : 'resume')}
            className={`px-4 py-2 rounded text-xs font-bold transition flex items-center gap-2 ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-black'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {isRunning ? <Pause size={14} /> : <Play size={14} />}
            {isRunning ? 'PAUSE SIMULATION' : 'RESUME SIMULATION'}
          </button>

          <button
            onClick={() => handleAction('step')}
            className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition flex items-center gap-2"
          >
            <FastForward size={14} />
            SINGLE STEP (Δt = 1.0s)
          </button>

          <button
            onClick={() => handleAction('reset')}
            className="px-4 py-2 rounded bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-200 text-xs font-bold transition flex items-center gap-2"
          >
            <RotateCcw size={14} />
            RESET SIMULATION RUNTIME STATE
          </button>
        </div>
      </div>

      {/* Speed Multiplier */}
      <div className="scada-panel p-5 rounded-lg border border-cyan-500/30 space-y-3">
        <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
          <Zap size={16} /> SIMULATION SPEED MULTIPLIER (BACKEND TICK VELOCITY)
        </h3>
        <p className="text-xs text-slate-400">
          Modifies the physical backend differential equation integration speed without skipping calculations.
        </p>

        <div className="flex gap-3">
          {[1.0, 2.0, 5.0, 10.0].map((mult) => (
            <button
              key={mult}
              onClick={() => {
                setSpeed(mult);
                handleAction(isRunning ? 'resume' : 'pause', mult);
              }}
              className={`px-5 py-2 rounded text-xs font-bold transition border ${
                speed === mult
                  ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_12px_#00e5ff]'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
              }`}
            >
              {mult}x REALTIME
            </button>
          ))}
        </div>
      </div>

      {/* Deterministic Seed Configuration */}
      <div className="scada-panel p-5 rounded-lg border border-cyan-500/30 space-y-3">
        <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
          <RefreshCw size={16} /> REPRODUCIBLE TESTING SEED
        </h3>
        <p className="text-xs text-slate-400">
          Set deterministic pseudo-random seed for repeatable test simulations and academic grading evaluations.
        </p>

        <div className="flex items-center gap-3 max-w-sm">
          <input
            type="number"
            value={seed}
            onChange={(e) => setSeed(parseInt(e.target.value, 10) || 42)}
            className="w-full bg-[#02050b] border border-slate-700 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
          />
          <button
            onClick={() => handleAction('resume', speed, seed)}
            className="px-4 py-1.5 bg-cyan-700 hover:bg-cyan-600 rounded text-xs text-white whitespace-nowrap"
          >
            Apply Seed
          </button>
        </div>
      </div>
    </div>
  );
};
