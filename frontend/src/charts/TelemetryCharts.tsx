/**
 * Real-time SCADA Telemetry & Historical Trends Charts using Recharts
 */
import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { TelemetryPoint } from '../types/mine';

interface GasTrendsChartProps {
  data: TelemetryPoint[];
}

export const GasTrendsChart: React.FC<GasTrendsChartProps> = ({ data }) => {
  return (
    <div className="w-full h-44">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#0e2338" />
          <XAxis dataKey="timestamp" stroke="#475569" tick={{ fontSize: 9, fill: '#64748b' }} />
          <YAxis stroke="#475569" tick={{ fontSize: 9, fill: '#64748b' }} domain={[0, 'auto']} />
          <Tooltip
            contentStyle={{ backgroundColor: '#061220', borderColor: '#00e5ff33', fontSize: '10px' }}
            itemStyle={{ padding: 1 }}
          />
          <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }} />
          <Line
            type="monotone"
            dataKey="ch4_z1"
            name="CH4 Face 101 (%)"
            stroke="#00f0ff"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="ch4_z6"
            name="CH4 Deep 606 (%)"
            stroke="#ff0055"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="co_z1"
            name="CO Face 101 (ppm)"
            stroke="#ffe600"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

interface VentilationTrendsChartProps {
  data: TelemetryPoint[];
}

export const VentilationTrendsChart: React.FC<VentilationTrendsChartProps> = ({ data }) => {
  return (
    <div className="w-full h-44">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorAirflow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#00e5ff" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffaa00" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#ffaa00" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#0e2338" />
          <XAxis dataKey="timestamp" stroke="#475569" tick={{ fontSize: 9, fill: '#64748b' }} />
          <YAxis stroke="#475569" tick={{ fontSize: 9, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#061220', borderColor: '#00e5ff33', fontSize: '10px' }}
          />
          <Legend wrapperStyle={{ fontSize: '10px' }} />
          <Area
            type="monotone"
            dataKey="airflow_total"
            name="Total Airflow (m³/s)"
            stroke="#00e5ff"
            fillOpacity={1}
            fill="url(#colorAirflow)"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="power_kw"
            name="Fan Power (kW)"
            stroke="#ffaa00"
            fillOpacity={1}
            fill="url(#colorPower)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

interface SafetyIndexChartProps {
  data: TelemetryPoint[];
}

export const SafetyIndexChart: React.FC<SafetyIndexChartProps> = ({ data }) => {
  return (
    <div className="w-full h-36">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorSafety" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00ff88" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#00ff88" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#0e2338" />
          <XAxis dataKey="timestamp" stroke="#475569" tick={{ fontSize: 9, fill: '#64748b' }} />
          <YAxis domain={[0, 100]} stroke="#475569" tick={{ fontSize: 9, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#061220', borderColor: '#00ff8833', fontSize: '10px' }}
          />
          <Area
            type="monotone"
            dataKey="safety_index"
            name="Mine Safety Index (%)"
            stroke="#00ff88"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorSafety)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
