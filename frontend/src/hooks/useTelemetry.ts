/**
 * React Hook for Real-Time Telemetry Streaming via WebSocket with HTTP fallback.
 */
import { useState, useEffect, useRef } from 'react';
import { TelemetryPacket } from '../types/mine';
import { api } from '../services/api';

export function useTelemetry() {
  const [telemetry, setTelemetry] = useState<TelemetryPacket | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    function connectWs() {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/telemetry`;

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) return;
          setConnected(true);
          setError(null);
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data: TelemetryPacket = JSON.parse(event.data);
            setTelemetry(data);
          } catch (err) {
            console.error('Failed to parse telemetry JSON:', err);
          }
        };

        ws.onerror = () => {
          if (!isMounted) return;
          setError('WebSocket connection error. Attempting reconnect...');
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setConnected(false);
          // Try reconnect after 2 seconds
          reconnectTimeoutRef.current = setTimeout(connectWs, 2000);
        };
      } catch (e: any) {
        if (!isMounted) return;
        setError(e.message);
        reconnectTimeoutRef.current = setTimeout(connectWs, 2000);
      }
    }

    connectWs();

    // Secondary HTTP fallback poll in case WebSocket is unavailable
    const pollInterval = setInterval(async () => {
      if (!connected && isMounted) {
        try {
          const stats = await api.getDashboardStats();
          if (stats && !telemetry) {
            // Minimal synthetic packet until ws connects
            setTelemetry({
              timestamp: new Date().toISOString(),
              sim_time: 0,
              total_ticks: 0,
              is_running: stats.simulation_running,
              speed_multiplier: stats.simulation_speed,
              control_mode: stats.control_mode,
              overall_safety_index: stats.overall_safety_index,
              active_alerts_count: stats.active_alerts_count,
              active_scenarios_count: 0,
              total_mine_airflow_m3s: stats.mine_airflow_m3s,
              total_power_kw: stats.system_power_kw,
              worker_stats: {
                total: stats.total_workers,
                safe: stats.workers_safe,
                warning: 0,
                critical: 0,
                evacuating: stats.workers_evacuating,
                evacuated: 0,
                trapped: stats.workers_trapped,
              },
              zones: stats.zone_summaries,
              fans: [],
              dampers: [],
              active_alerts: stats.top_alerts,
              active_scenarios: [],
              telemetry_recent: [],
              last_controller_reason: stats.last_controller_reason || 'Nominal',
            });
          }
        } catch {
          // ignore poll errors
        }
      }
    }, 2500);

    return () => {
      isMounted = false;
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      clearInterval(pollInterval);
    };
  }, []);

  return { telemetry, connected, error };
}
