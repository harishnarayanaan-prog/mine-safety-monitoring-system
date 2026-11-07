/**
 * System Information, Mathematical Models Architecture, and Engineering Disclaimers Page
 */
import React from 'react';
import {
  Info,
  Cpu,
  BookOpen,
  ShieldAlert,
  Code,
  Layers,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export const SystemInfoPage: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <Info className="text-cyan-400" />
            SYSTEM ARCHITECTURE & ENGINEERING SPECIFICATIONS
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Smart Underground Mine Safety Monitoring, 3D Digital Twin, and Intelligent Ventilation SCADA Platform.
          </p>
        </div>
      </div>

      {/* Safety Disclaimer Banner */}
      <div className="p-4 rounded-lg bg-amber-950/40 border border-amber-500/60 text-amber-200 text-xs space-y-1">
        <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
          <ShieldAlert size={18} />
          <span>MANDATORY ACADEMIC & SIMULATION DISCLAIMER</span>
        </div>
        <p className="leading-relaxed">
          This software platform is an educational, engineering simulation and industrial portfolio demonstration system.
          It does not replace certified industrial life-safety systems or statutory mining regulatory frameworks.
          The mathematical models, demonstration thresholds, and evacuation paths are software-computed approximations.
        </p>
      </div>

      {/* Architecture Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        {/* Full-Stack Architecture */}
        <div className="scada-panel p-4 rounded-lg border border-cyan-500/30 space-y-2">
          <h3 className="font-bold text-cyan-300 flex items-center gap-2 border-b border-cyan-500/20 pb-2">
            <Cpu size={16} /> FULL-STACK TECHNOLOGY STACK
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            <li><strong>Frontend:</strong> React 19, TypeScript, Vite, Tailwind CSS, Lucide React</li>
            <li><strong>3D Digital Twin:</strong> Three.js, React Three Fiber, Drei</li>
            <li><strong>Data Visualization:</strong> Recharts (Real-time telemetry and trends)</li>
            <li><strong>Backend Engine:</strong> Python, FastAPI, Uvicorn, Pydantic, NumPy</li>
            <li><strong>Relational Database:</strong> SQLite with SQLAlchemy ORM</li>
            <li><strong>Real-time Telemetry:</strong> Native WebSockets bidirectional streaming bus</li>
            <li><strong>Verification:</strong> Pytest automated testing suite</li>
          </ul>
        </div>

        {/* Mathematical Models */}
        <div className="scada-panel p-4 rounded-lg border border-cyan-500/30 space-y-2">
          <h3 className="font-bold text-cyan-300 flex items-center gap-2 border-b border-cyan-500/20 pb-2">
            <BookOpen size={16} /> MATHEMATICAL SIMULATION FORMULATIONS
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            <li><strong>Atkinson Aerodynamic Resistance:</strong> ΔP = R · Q² where R_eff = R₀ / (opening + 0.04)²</li>
            <li><strong>Fan Affinity Laws:</strong> Flow ∝ RPM, Pressure ∝ RPM², Power ∝ RPM³</li>
            <li><strong>Atmospheric Mass Conservation:</strong> dC/dt = (Generation / V) · 100 - (Q / V) · (C - C_ambient)</li>
            <li><strong>Thermodynamic Balance:</strong> dT/dt = (Q_geothermal + Q_fire - Q_vent) / (M_air · C_p)</li>
            <li><strong>Egress Pathfinding:</strong> Dijkstra shortest-path with hazard penalty weighting on toxic zones</li>
          </ul>
        </div>
      </div>

      {/* Working Zones Directory */}
      <div className="scada-panel p-4 rounded-lg border border-cyan-500/30 space-y-3">
        <h3 className="font-bold text-cyan-300 flex items-center gap-2 border-b border-cyan-500/20 pb-2">
          <Layers size={16} /> UNDERGROUND MINING INFRASTRUCTURE SECTORS
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#02050b] p-3 rounded border border-slate-800">
            <strong className="text-cyan-300">Zone 101: North Longwall Stope</strong>
            <p className="text-[11px] text-slate-400 mt-1">Depth: -120m | Extraction stope with coal cutting shearer, dust generation, and methane emissions.</p>
          </div>
          <div className="bg-[#02050b] p-3 rounded border border-slate-800">
            <strong className="text-emerald-300">Zone 202: South Advance Heading</strong>
            <p className="text-[11px] text-slate-400 mt-1">Depth: -140m | Continuous advance heading drift with drill-and-blast fumes and explosive dust risks.</p>
          </div>
          <div className="bg-[#02050b] p-3 rounded border border-slate-800">
            <strong className="text-amber-300">Zone 303: East Electrical Substation</strong>
            <p className="text-[11px] text-slate-400 mt-1">Depth: -95m | High-voltage step-down transformers, battery charging racks, and thermal hazards.</p>
          </div>
          <div className="bg-[#02050b] p-3 rounded border border-slate-800">
            <strong className="text-blue-300">Zone 404: Central Dewatering Sump</strong>
            <p className="text-[11px] text-slate-400 mt-1">Depth: -175m | Lowest elevation collection basin, multistage slurry pumps, and flood monitoring.</p>
          </div>
          <div className="bg-[#02050b] p-3 rounded border border-slate-800">
            <strong className="text-orange-300">Zone 505: West Conveyor Belt Drift</strong>
            <p className="text-[11px] text-slate-400 mt-1">Depth: -110m | Continuous haulage transfer chute, drive pulleys, friction fire, and CO monitoring.</p>
          </div>
          <div className="bg-[#02050b] p-3 rounded border border-slate-800">
            <strong className="text-rose-400">Zone 606: Deep Extraction Stope</strong>
            <p className="text-[11px] text-slate-400 mt-1">Depth: -280m | Deep high-temperature stope with geothermal heat (+34°C rock) and virgin gas desorption.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
