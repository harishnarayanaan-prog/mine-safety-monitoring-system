/**
 * SCADA Industrial Top Navigation & System Header
 */
import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Radio,
  Wind,
  Activity,
  Maximize,
  Minimize,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Clock,
  Compass,
  AlertTriangle,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';

interface TopNavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  safetyIndex: number;
  activeAlertsCount: number;
  simRunning: boolean;
  simSpeed: number;
  controlMode: string;
  wsConnected: boolean;
  onToggleSim: () => void;
  onResetSim: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentTab,
  onSelectTab,
  safetyIndex,
  activeAlertsCount,
  simRunning,
  simSpeed,
  controlMode,
  wsConnected,
  onToggleSim,
  onResetSim,
}) => {
  const [clock, setClock] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setClock(now.toLocaleTimeString('en-GB', { hour12: false }) + '.' + Math.floor(now.getMilliseconds() / 100));
    };
    updateTime();
    const interval = setInterval(updateTime, 100);
    return () => clearInterval(interval);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'digital-twin', label: '3D Digital Twin' },
    { id: 'monitoring', label: 'Safety Monitoring' },
    { id: 'sensors', label: 'Sensor Network' },
    { id: 'workers', label: 'Personnel' },
    { id: 'ventilation', label: 'Ventilation Control' },
    { id: 'alerts', label: 'Alerts', badge: activeAlertsCount > 0 ? activeAlertsCount : null },
    { id: 'simulator', label: 'Emergency Simulator' },
    { id: 'evacuation', label: 'Evacuation' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Simulation Controls' },
    { id: 'system', label: 'System Info' },
  ];

  const safetyColor =
    safetyIndex >= 85 ? 'text-emerald-400 border-emerald-500/50 bg-emerald-950/40' :
    safetyIndex >= 60 ? 'text-amber-400 border-amber-500/50 bg-amber-950/40' :
    'text-red-400 border-red-500/50 bg-red-950/40 animate-pulse';

  return (
    <header className="w-full bg-[#030811] border-b border-cyan-500/30 text-slate-200 select-none shadow-xl">
      {/* Top SCADA Metadata Strip */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-[#02050b] text-[11px] font-mono">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-cyan-400 font-bold tracking-wider">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 rotate-45 shadow-[0_0_8px_#00e5ff]" />
            <span>MINE-SCADA 2.0 // DEEP DIGITAL TWIN & VENTILATION PLATFORM</span>
          </div>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">SHAFT COMPLEX #01 // DEPTH -280M</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Live System Clock */}
          <div className="flex items-center gap-1.5 text-cyan-300">
            <Clock size={12} className="text-cyan-400" />
            <span>UTC {clock}</span>
          </div>

          {/* Safety Index Gauge */}
          <div className={`px-2 py-0.5 rounded border text-[11px] font-bold flex items-center gap-1.5 ${safetyColor}`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            <span>SAFETY INDEX: {safetyIndex.toFixed(1)}%</span>
          </div>

          {/* Ventilation Mode */}
          <div className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 flex items-center gap-1">
            <Wind size={11} className="text-cyan-400" />
            <span>VENT: <strong>{controlMode}</strong></span>
          </div>

          {/* Simulation Status Controls */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-cyan-500/30 px-2 py-0.5 rounded">
            <button
              onClick={onToggleSim}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition ${
                simRunning ? 'text-amber-400 hover:text-amber-300' : 'text-emerald-400 hover:text-emerald-300'
              }`}
              title={simRunning ? 'Pause Simulation' : 'Run Simulation'}
            >
              {simRunning ? <Pause size={12} /> : <Play size={12} />}
              <span>{simRunning ? 'RUNNING' : 'PAUSED'}</span>
            </button>
            <span className="text-cyan-400 font-bold">({simSpeed}x)</span>
            <button
              onClick={onResetSim}
              className="text-slate-400 hover:text-cyan-300 p-0.5 ml-1 transition"
              title="Reset Simulation State"
            >
              <RotateCcw size={12} />
            </button>
          </div>

          {/* WebSocket Status */}
          <div className="flex items-center gap-1 text-[10px]">
            <span
              className={`w-2 h-2 rounded-full ${
                wsConnected ? 'bg-emerald-400 shadow-[0_0_6px_#00ff88]' : 'bg-red-500 animate-ping'
              }`}
            />
            <span className={wsConnected ? 'text-emerald-400' : 'text-red-400'}>
              {wsConnected ? 'TELEMETRY LIVE' : 'CONNECTING...'}
            </span>
          </div>

          {/* Full-screen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="text-slate-400 hover:text-cyan-300 p-1 rounded hover:bg-slate-800 transition"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        </div>
      </div>

      {/* Primary Tab Navigation Bar */}
      <nav className="flex items-center overflow-x-auto px-2 py-1 gap-1 text-xs font-mono scrollbar-none bg-[#040a16]">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap uppercase tracking-wider ${
                isActive
                  ? 'bg-cyan-950/90 border border-cyan-400 text-cyan-200 font-bold shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-red-600 text-white font-bold animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
