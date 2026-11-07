/**
 * Historical Telemetry Analytics, Trends, and Data Export Page
 */
import React, { useState, useEffect } from 'react';
import {
  BarChart2,
  Download,
  FileText,
  Layers,
  Database,
  Calendar,
  Filter,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { TelemetryPoint } from '../types/mine';
import { api } from '../services/api';
import { GasTrendsChart, VentilationTrendsChart, SafetyIndexChart } from '../charts/TelemetryCharts';

interface AnalyticsPageProps {
  telemetryRecent: TelemetryPoint[];
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ telemetryRecent }) => {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    api.getSafetyReport()
      .then((data) => setReport(data))
      .catch((err) => console.error('Failed to load safety report:', err));
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#030711] text-slate-200 font-mono space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <BarChart2 className="text-cyan-400" />
            HISTORICAL ANALYTICS & TELEMETRY AUDIT
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Time-series telemetry regressions, fan power efficiency records, and compliance data exports.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <a
            href={api.getExportCsvUrl()}
            download="mine_telemetry.csv"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs transition"
          >
            <FileSpreadsheet size={13} />
            EXPORT CSV
          </a>
          <a
            href={api.getExportJsonUrl()}
            download="mine_telemetry.json"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs transition"
          >
            <Download size={13} />
            EXPORT JSON
          </a>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Gas Trends */}
        <div className="scada-panel p-4 rounded-lg border border-cyan-500/30">
          <div className="flex justify-between items-center mb-2 pb-1 border-b border-cyan-500/20">
            <span className="font-bold text-xs text-cyan-300">EXPLOSIVE & TOXIC GAS TELEMETRY</span>
            <span className="text-[10px] text-slate-400">CH4 (%) / CO (PPM)</span>
          </div>
          <GasTrendsChart data={telemetryRecent} />
        </div>

        {/* Ventilation & Power */}
        <div className="scada-panel p-4 rounded-lg border border-cyan-500/30">
          <div className="flex justify-between items-center mb-2 pb-1 border-b border-cyan-500/20">
            <span className="font-bold text-xs text-cyan-300">VENTILATION FLOW & POWER CONSUMPTION</span>
            <span className="text-[10px] text-slate-400">FLOW (M³/S) / VFD (KW)</span>
          </div>
          <VentilationTrendsChart data={telemetryRecent} />
        </div>

        {/* Safety Index Evolution */}
        <div className="scada-panel p-4 rounded-lg border border-cyan-500/30 md:col-span-2">
          <div className="flex justify-between items-center mb-2 pb-1 border-b border-cyan-500/20">
            <span className="font-bold text-xs text-cyan-300">MINE INTEGRITY & COMPLIANCE INDEX</span>
            <span className="text-[10px] text-emerald-400">0% TO 100% SCALE</span>
          </div>
          <SafetyIndexChart data={telemetryRecent} />
        </div>
      </div>

      {/* Audit Report Summary Card */}
      {report && (
        <div className="scada-panel p-5 rounded-lg border border-cyan-500/30 space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
            <span className="font-bold text-sm text-cyan-300 flex items-center gap-2">
              <FileText size={16} /> {report.report_title}
            </span>
            <span className="text-[10px] text-slate-400">Generated: {new Date(report.generated_at).toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#02050b] p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400">Simulation Ticks</div>
              <div className="text-base font-bold text-cyan-300 mt-0.5">{report.total_simulation_ticks}</div>
            </div>
            <div className="bg-[#02050b] p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400">Safety Index Rating</div>
              <div className="text-base font-bold text-emerald-400 mt-0.5">{report.overall_safety_index}%</div>
            </div>
            <div className="bg-[#02050b] p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400">Ventilation Power</div>
              <div className="text-base font-bold text-amber-300 mt-0.5">{report.ventilation_power_consumption_kw} kW</div>
            </div>
            <div className="bg-[#02050b] p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400">Active Incidents</div>
              <div className="text-base font-bold text-slate-200 mt-0.5">{report.total_active_alerts}</div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 italic border-t border-slate-800/80 pt-2">
            Disclaimer: {report.system_disclaimer}
          </div>
        </div>
      )}
    </div>
  );
};
