/**
 * Dedicated Fullscreen 3D Underground Mine Digital Twin Page
 */
import React from 'react';
import { TelemetryPacket, SensorData, WorkerData, EvacuationPlan } from '../types/mine';
import { MineScene } from '../digital-twin/MineScene';

interface DigitalTwinPageProps {
  telemetry: TelemetryPacket | null;
  sensors: SensorData[];
  workers: WorkerData[];
  evacuationPlan: EvacuationPlan | null;
}

export const DigitalTwinPage: React.FC<DigitalTwinPageProps> = ({
  telemetry,
  sensors,
  workers,
  evacuationPlan,
}) => {
  return (
    <div className="flex-1 flex flex-col p-4 w-full h-full bg-[#02050b] text-slate-200">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-lg font-bold font-mono text-cyan-300 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            3D DIGITAL TWIN // UNDERGROUND MINE SIMULATION
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Spatial representation of tunnels, stope chambers, sensor telemetry nodes, and dynamic ventilation vectors.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            MINING SECTION: <strong>NORTH/SOUTH ADVANCE</strong>
          </span>
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-cyan-400">
            TOTAL FLOW: <strong>{telemetry?.total_mine_airflow_m3s || 120} m³/s</strong>
          </span>
        </div>
      </div>

      <div className="flex-1 relative min-h-[500px]">
        <MineScene
          zones={telemetry ? telemetry.zones : []}
          sensors={sensors}
          workers={workers}
          airflowSpeed={telemetry ? telemetry.total_mine_airflow_m3s : 120}
          evacuationRoutes={evacuationPlan ? evacuationPlan.routes : []}
          isEvacuationActive={evacuationPlan ? evacuationPlan.active_emergency : false}
        />
      </div>
    </div>
  );
};
