/**
 * Main SCADA Overview Command Center Layout
 * Center (~60%): 3D Digital Twin Mine Scene
 * Left (~20%): Safety statistics, incidents, atmosphere, gas trends
 * Right (~20%): Critical gauges, ventilation equipment, alarm feed
 */
import React from 'react';
import { TelemetryPacket, SensorData, WorkerData, EvacuationPlan } from '../types/mine';
import { LeftSidebar } from './LeftSidebar';
import { RightSidebar } from './RightSidebar';
import { MineScene } from '../digital-twin/MineScene';

interface MainOverviewDashboardProps {
  telemetry: TelemetryPacket | null;
  sensors: SensorData[];
  workers: WorkerData[];
  evacuationPlan: EvacuationPlan | null;
  onRefresh?: () => void;
}

export const MainOverviewDashboard: React.FC<MainOverviewDashboardProps> = ({
  telemetry,
  sensors,
  workers,
  evacuationPlan,
  onRefresh,
}) => {
  return (
    <div className="flex-1 flex overflow-hidden w-full h-full bg-[#03060c]">
      {/* Left Telemetry Sidebar (~20%) */}
      <LeftSidebar telemetry={telemetry} />

      {/* Center 3D Digital Twin (~60%) */}
      <main className="flex-1 h-full p-2.5 flex flex-col min-w-0 bg-[#02050b]">
        <MineScene
          zones={telemetry ? telemetry.zones : []}
          sensors={sensors}
          workers={workers}
          airflowSpeed={telemetry ? telemetry.total_mine_airflow_m3s : 120}
          evacuationRoutes={evacuationPlan ? evacuationPlan.routes : []}
          isEvacuationActive={evacuationPlan ? evacuationPlan.active_emergency : false}
        />
      </main>

      {/* Right Equipment & Alarms Sidebar (~20%) */}
      <RightSidebar telemetry={telemetry} onRefresh={onRefresh} />
    </div>
  );
};
