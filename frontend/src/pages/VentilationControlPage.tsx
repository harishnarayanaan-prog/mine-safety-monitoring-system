/**
 * Intelligent Ventilation System SCADA Control Page
 * Fan speed adjustment, damper regulation, mode switching, and automatic decision logging.
 */
import React, { useState } from 'react';
import {
  Wind,
  Power,
  Sliders,
  Cpu,
  Zap,
  Activity,
  AlertTriangle,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';
import { TelemetryPacket, FanData, DamperData } from '../types/mine';
import { api } from '../services/api';

interface VentilationControlPageProps {
  telemetry: TelemetryPacket | null;
  onRefresh?: () => void;
}

export const VentilationControlPage: React.FC<VentilationControlPageProps> = ({
  telemetry,
  onRefresh,
}) => {
  if (!telemetry) {
    return <div className="p-8 font-mono text-cyan-400">Loading ventilation SCADA...</div>;
  }

  const {
    fans,
    dampers,
    control_mode,
    total_mine_airflow_m3s,
    total_power_kw,
    last_controller_reason
  } = telemetry;

  const handleToggleFan = async (fanCode: string, currentRunning: boolean) => {
    try {
      await api.controlFan(fanCode, !currentRunning);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to toggle fan:', e);
    }
  };

  const handleSpeedChange = async (fanCode: string, speed: number) => {
    try {
      await api.controlFan(fanCode, undefined, speed);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to change fan speed:', e);
    }
  };

  const handleDamperChange = async (damperCode: string, opening: number) => {
    try {
      await api.controlDamper(damperCode, opening);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to change damper:', e);
    }
  };

  const handleModeChange = async (newMode: 'AUTO' | 'MANUAL') => {
    try {
      await api.setVentilationMode(newMode);
      onRefresh?.();
    } catch (e) {
      console.error('Failed to change control mode:', e);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Wind className="text-cyan-400" />
            INTELLIGENT VENTILATION SCADA & AERODYNAMIC CONTROL
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Atkinson aerodynamic network solver, variable-frequency drive fan modulation, and automated toxic gas dilution.
          </p>
        </div>

        {/* Mode Toggle Bar */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded p-1 text-xs">
            <button
              onClick={() => handleModeChange('AUTO')}
              className={`px-3 py-1 rounded transition font-bold ${
                control_mode === 'AUTO'
                  ? 'bg-cyan-500 text-black shadow-[0_0_10px_#00e5ff]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              AUTOMATIC SCADA
            </button>
            <button
              onClick={() => handleModeChange('MANUAL')}
              className={`px-3 py-1 rounded transition font-bold ${
                control_mode === 'MANUAL'
                  ? 'bg-amber-500 text-black shadow-[0_0_10px_#ffaa00]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              MANUAL OVERRIDE
            </button>
          </div>

          <div className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300">
            TOTAL POWER: <strong className="text-amber-400">{total_power_kw} kW</strong>
          </div>
        </div>
      </div>

      {/* Supervisory Controller State Banner */}
      <div className="scada-panel p-4 rounded-lg border border-cyan-500/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-300">
            <Cpu size={22} className="animate-pulse" />
          </div>
          <div>
            <div className="text-xs text-cyan-400 font-bold flex items-center gap-2">
              CLOSED-LOOP SUPERVISORY LOGIC // CURRENT STATE:
              <span className="px-1.5 py-0.2 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px]">
                ACTIVE
              </span>
            </div>
            <p className="text-sm text-slate-200 mt-0.5">{last_controller_reason}</p>
          </div>
        </div>
        <div className="text-right text-xs">
          <div className="text-slate-400">Mine Airflow Volume:</div>
          <div className="text-xl font-bold text-cyan-300">{total_mine_airflow_m3s} m³/s</div>
        </div>
      </div>

      {/* Main & Auxiliary Fans Section */}
      <div>
        <h3 className="text-sm font-bold text-cyan-300 mb-3 flex items-center gap-1.5">
          <Wind size={16} /> VENTILATION FAN FLEET (VARIABLE FREQUENCY DRIVES)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fans.map((f) => (
            <div
              key={f.id}
              className={`scada-panel p-4 rounded-lg border transition ${
                f.status === 'FAULT'
                  ? 'border-red-500/70 bg-red-950/20'
                  : 'border-cyan-500/30 hover:border-cyan-400/50'
              }`}
            >
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2 mb-3">
                <div>
                  <span className="font-bold text-sm text-cyan-300">{f.name}</span>
                  <div className="text-[10px] text-slate-400">TAG: {f.code} // TYPE: {f.type}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      f.status === 'FAULT'
                        ? 'bg-red-600 text-white animate-pulse'
                        : f.is_running
                        ? 'bg-emerald-950 border border-emerald-500 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {f.status === 'FAULT' ? `FAULT: ${f.fault_type}` : f.is_running ? 'RUNNING' : 'STOPPED'}
                  </span>
                  <button
                    onClick={() => handleToggleFan(f.code, f.is_running)}
                    className={`p-1.5 rounded transition ${
                      f.is_running
                        ? 'bg-red-950/80 hover:bg-red-800 border border-red-500/50 text-red-200'
                        : 'bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-500/50 text-emerald-200'
                    }`}
                    title={f.is_running ? 'Stop Fan Motor' : 'Start Fan Motor'}
                  >
                    <Power size={14} />
                  </button>
                </div>
              </div>

              {/* Fan Telemetry Readouts */}
              <div className="grid grid-cols-3 gap-2 text-xs mb-4">
                <div className="bg-[#02050b] p-2 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Delivered Flow</div>
                  <div className="text-base font-bold text-cyan-300 mt-0.5">{f.airflow_m3s} m³/s</div>
                </div>
                <div className="bg-[#02050b] p-2 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Power Draw</div>
                  <div className="text-base font-bold text-amber-300 mt-0.5">{f.power_kw} kW</div>
                </div>
                <div className="bg-[#02050b] p-2 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Speed Setting</div>
                  <div className="text-base font-bold text-slate-200 mt-0.5">{f.speed_percent}% RPM</div>
                </div>
              </div>

              {/* Speed Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Modulate VFD Speed:</span>
                  <span>{f.speed_percent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={f.speed_percent}
                  onChange={(e) => handleSpeedChange(f.code, parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 h-2 rounded cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Airflow Dampers Section */}
      <div>
        <h3 className="text-sm font-bold text-cyan-300 mb-3 flex items-center gap-1.5">
          <Sliders size={16} /> REGULATOR DAMPERS (BRANCH ORIFICE CONTROL)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dampers.map((d) => (
            <div key={d.id} className="scada-panel p-3 rounded-lg border border-cyan-500/30">
              <div className="flex justify-between items-center mb-2 pb-1 border-b border-cyan-500/20">
                <span className="font-bold text-xs text-cyan-300">{d.name}</span>
                <span className="text-[10px] text-slate-400 font-bold">{d.code}</span>
              </div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Opening Aperture:</span>
                <strong className="text-cyan-300">{d.opening_percent}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={d.opening_percent}
                onChange={(e) => handleDamperChange(d.code, parseFloat(e.target.value))}
                className="w-full accent-amber-400 bg-slate-800 h-2 rounded cursor-pointer"
              />
              <div className="text-[9px] text-slate-500 mt-1">Controls airway {d.tunnel_code}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
