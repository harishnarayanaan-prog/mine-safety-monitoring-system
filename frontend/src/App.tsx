/**
 * Smart Underground Mine Safety SCADA & Digital Twin Main Application Entry
 */
import React, { useState, useEffect, useCallback } from 'react';
import { useTelemetry } from './hooks/useTelemetry';
import { api } from './services/api';
import { SensorData, WorkerData, EvacuationPlan } from './types/mine';

import { TopNavbar } from './components/TopNavbar';
import { MainOverviewDashboard } from './dashboard/MainOverviewDashboard';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { EnvironmentalMonitoringPage } from './pages/EnvironmentalMonitoringPage';
import { SensorManagementPage } from './pages/SensorManagementPage';
import { WorkerMonitoringPage } from './pages/WorkerMonitoringPage';
import { VentilationControlPage } from './pages/VentilationControlPage';
import { SafetyAlertsPage } from './pages/SafetyAlertsPage';
import { EmergencySimulatorPage } from './pages/EmergencySimulatorPage';
import { EvacuationManagementPage } from './pages/EvacuationManagementPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SimulationSettingsPage } from './pages/SimulationSettingsPage';
import { SystemInfoPage } from './pages/SystemInfoPage';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const { telemetry, connected: wsConnected } = useTelemetry();

  const [sensors, setSensors] = useState<SensorData[]>([]);
  const [workers, setWorkers] = useState<WorkerData[]>([]);
  const [evacuationPlan, setEvacuationPlan] = useState<EvacuationPlan | null>(null);

  const refreshAuxiliaryData = useCallback(() => {
    api.getSensors().then(setSensors).catch(console.error);
    api.getWorkers().then(setWorkers).catch(console.error);
    api.getEvacuationPlan().then(setEvacuationPlan).catch(console.error);
  }, []);

  useEffect(() => {
    refreshAuxiliaryData();
    // Poll auxiliary details every 3 seconds
    const interval = setInterval(refreshAuxiliaryData, 3000);
    return () => clearInterval(interval);
  }, [refreshAuxiliaryData]);

  const handleToggleSim = async () => {
    if (!telemetry) return;
    const action = telemetry.is_running ? 'pause' : 'resume';
    await api.controlSimulation(action);
    refreshAuxiliaryData();
  };

  const handleResetSim = async () => {
    await api.controlSimulation('reset');
    refreshAuxiliaryData();
  };

  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden bg-[#02050b] text-slate-100">
      {/* SCADA Top Navigation Bar */}
      <TopNavbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        safetyIndex={telemetry?.overall_safety_index ?? 98.5}
        activeAlertsCount={telemetry?.active_alerts_count ?? 0}
        simRunning={telemetry?.is_running ?? true}
        simSpeed={telemetry?.speed_multiplier ?? 1.0}
        controlMode={telemetry?.control_mode ?? 'AUTO'}
        wsConnected={wsConnected}
        onToggleSim={handleToggleSim}
        onResetSim={handleResetSim}
      />

      {/* Primary SCADA Viewport */}
      <div className="flex-1 flex overflow-hidden w-full h-full relative">
        {currentTab === 'overview' && (
          <MainOverviewDashboard
            telemetry={telemetry}
            sensors={sensors}
            workers={workers}
            evacuationPlan={evacuationPlan}
            onRefresh={refreshAuxiliaryData}
          />
        )}

        {currentTab === 'digital-twin' && (
          <DigitalTwinPage
            telemetry={telemetry}
            sensors={sensors}
            workers={workers}
            evacuationPlan={evacuationPlan}
          />
        )}

        {currentTab === 'monitoring' && (
          <EnvironmentalMonitoringPage telemetry={telemetry} />
        )}

        {currentTab === 'sensors' && (
          <SensorManagementPage sensors={sensors} onRefresh={refreshAuxiliaryData} />
        )}

        {currentTab === 'workers' && (
          <WorkerMonitoringPage workers={workers} onRefresh={refreshAuxiliaryData} />
        )}

        {currentTab === 'ventilation' && (
          <VentilationControlPage telemetry={telemetry} onRefresh={refreshAuxiliaryData} />
        )}

        {currentTab === 'alerts' && (
          <SafetyAlertsPage
            activeAlerts={telemetry ? telemetry.active_alerts : []}
            onRefresh={refreshAuxiliaryData}
          />
        )}

        {currentTab === 'simulator' && (
          <EmergencySimulatorPage
            activeScenarios={telemetry ? telemetry.active_scenarios : []}
            onRefresh={refreshAuxiliaryData}
          />
        )}

        {currentTab === 'evacuation' && (
          <EvacuationManagementPage
            evacuationPlan={evacuationPlan}
            onRefresh={refreshAuxiliaryData}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsPage telemetryRecent={telemetry ? telemetry.telemetry_recent : []} />
        )}

        {currentTab === 'settings' && (
          <SimulationSettingsPage telemetry={telemetry} onRefresh={refreshAuxiliaryData} />
        )}

        {currentTab === 'system' && <SystemInfoPage />}
      </div>
    </div>
  );
}

export default App;
