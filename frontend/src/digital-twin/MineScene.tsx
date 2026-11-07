/**
 * Central 3D Interactive Digital Twin Mine Scene
 * Integrates Three.js Canvas, OrbitControls, terrain, tunnels, zones, airflow, sensors, and evacuation corridors.
 */
import React, { useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Layers,
  Compass,
  Eye,
  RotateCcw,
  Wind,
  Users,
  Radio,
  Flame,
  Maximize2
} from 'lucide-react';

import { TerrainSurface } from './TerrainSurface';
import { TunnelNetwork } from './TunnelNetwork';
import { WorkingZones } from './WorkingZones';
import { AirflowParticles } from './AirflowParticles';
import { SensorMarkers } from './SensorMarkers';
import { WorkerMarkers } from './WorkerMarkers';
import { EvacuationPaths } from './EvacuationPaths';
import { EntityInspectorModal } from './EntityInspectorModal';

import {
  ZoneData,
  SensorData,
  WorkerData,
  TopologyNode,
  TopologyBranch,
  EvacuationRoute
} from '../types/mine';
import { api } from '../services/api';

interface MineSceneProps {
  zones: ZoneData[];
  sensors: SensorData[];
  workers: WorkerData[];
  airflowSpeed: number;
  evacuationRoutes?: EvacuationRoute[];
  isEvacuationActive?: boolean;
}

export const MineScene: React.FC<MineSceneProps> = ({
  zones,
  sensors,
  workers,
  airflowSpeed,
  evacuationRoutes = [],
  isEvacuationActive = false,
}) => {
  // Layer toggles
  const [showTerrain, setShowTerrain] = useState<boolean>(true);
  const [showTunnels, setShowTunnels] = useState<boolean>(true);
  const [showAirflow, setShowAirflow] = useState<boolean>(true);
  const [showSensors, setShowSensors] = useState<boolean>(true);
  const [showWorkers, setShowWorkers] = useState<boolean>(true);
  const [showEvac, setShowEvac] = useState<boolean>(true);

  // Topology data
  const [nodes, setNodes] = useState<Record<string, TopologyNode>>({});
  const [branches, setBranches] = useState<TopologyBranch[]>([]);

  // Selection state
  const [selectedEntity, setSelectedEntity] = useState<{
    type: 'ZONE' | 'SENSOR' | 'WORKER' | 'TUNNEL';
    data: any;
  } | null>(null);

  const controlsRef = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    // Load static 3D network topology
    Promise.all([api.getTopologyNodes(), api.getTopologyBranches()])
      .then(([nodeList, branchList]) => {
        const nodeMap: Record<string, TopologyNode> = {};
        nodeList.forEach((n) => {
          nodeMap[n.id] = n;
        });
        setNodes(nodeMap);
        setBranches(branchList);
      })
      .catch((err) => console.error('Failed to load mine topology:', err));
  }, []);

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const blockedTunnels = branches.filter((b) => b.is_blocked).map((b) => b.id);

  return (
    <div className="relative w-full h-full min-h-[520px] bg-[#030812] rounded-lg border border-cyan-500/25 overflow-hidden shadow-2xl">
      {/* 3D Canvas */}
      <Canvas
        gl={{ antialias: true, alpha: true }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <PerspectiveCamera
          makeDefault
          position={[0, 90, 150]}
          fov={50}
          near={0.5}
          far={1000}
        />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.06}
          minDistance={20}
          maxDistance={350}
          maxPolarAngle={Math.PI / 2 + 0.15}
        />

        {/* Ambient & Directional Industrial Cyberpunk Lighting */}
        <ambientLight intensity={0.65} color="#00e5ff" />
        <directionalLight position={[60, 100, 60]} intensity={1.2} color="#ffffff" />
        <pointLight position={[0, -40, -100]} intensity={1.5} color="#00e5ff" distance={160} />
        <pointLight position={[15, -112, 50]} intensity={2.0} color="#ff0055" distance={120} />

        {/* Digital Twin Scene Elements */}
        <TerrainSurface visible={showTerrain} />

        <TunnelNetwork
          nodes={nodes}
          branches={branches}
          blockedTunnels={blockedTunnels}
          visible={showTunnels}
          onSelectTunnel={(branch) => setSelectedEntity({ type: 'TUNNEL', data: branch })}
        />

        <WorkingZones
          zones={zones}
          selectedZoneId={selectedEntity?.type === 'ZONE' ? selectedEntity.data.id : null}
          onSelectZone={(zone) => setSelectedEntity({ type: 'ZONE', data: zone })}
        />

        <AirflowParticles
          nodes={nodes}
          branches={branches}
          airflowSpeed={airflowSpeed}
          visible={showAirflow}
        />

        <SensorMarkers
          sensors={sensors}
          selectedSensorId={selectedEntity?.type === 'SENSOR' ? selectedEntity.data.id : null}
          visible={showSensors}
          onSelectSensor={(sensor) => setSelectedEntity({ type: 'SENSOR', data: sensor })}
        />

        <WorkerMarkers
          workers={workers}
          selectedWorkerId={selectedEntity?.type === 'WORKER' ? selectedEntity.data.id : null}
          visible={showWorkers}
          onSelectWorker={(worker) => setSelectedEntity({ type: 'WORKER', data: worker })}
        />

        <EvacuationPaths
          routes={evacuationRoutes}
          visible={showEvac && (isEvacuationActive || evacuationRoutes.length > 0)}
        />
      </Canvas>

      {/* Top Left Digital Twin HUD Overlay */}
      <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none z-10">
        <div className="flex items-center gap-2 bg-[#040c18]/85 border border-cyan-500/40 px-3 py-1.5 rounded backdrop-blur-md shadow-lg">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-mono font-bold tracking-wider text-cyan-300">
            DIGITAL TWIN // 3D MINE GEOMETRY
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            DEPTH: 0m to -280m
          </span>
        </div>
        <div className="text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded w-max">
          Drag: Rotate | Right-Click: Pan | Scroll: Zoom
        </div>
      </div>

      {/* Top Right Quick Controls */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        <button
          onClick={handleResetCamera}
          title="Reset Camera View"
          className="flex items-center gap-1 bg-[#061220]/80 hover:bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 hover:text-cyan-100 px-2.5 py-1 rounded text-xs font-mono transition backdrop-blur-sm"
        >
          <RotateCcw size={13} />
          <span>Reset View</span>
        </button>
      </div>

      {/* Bottom Layer Toggles Bar */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#040c18]/90 border border-cyan-500/30 px-3 py-1.5 rounded-full shadow-2xl backdrop-blur-md z-10">
        <span className="text-[10px] font-mono text-cyan-400 mr-2 flex items-center gap-1">
          <Layers size={12} /> LAYERS:
        </span>

        <button
          onClick={() => setShowTerrain(!showTerrain)}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition border ${
            showTerrain
              ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          Terrain
        </button>

        <button
          onClick={() => setShowTunnels(!showTunnels)}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition border ${
            showTunnels
              ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          Tunnels
        </button>

        <button
          onClick={() => setShowAirflow(!showAirflow)}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition border flex items-center gap-1 ${
            showAirflow
              ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          <Wind size={10} /> Airflow
        </button>

        <button
          onClick={() => setShowSensors(!showSensors)}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition border flex items-center gap-1 ${
            showSensors
              ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          <Radio size={10} /> Sensors
        </button>

        <button
          onClick={() => setShowWorkers(!showWorkers)}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition border flex items-center gap-1 ${
            showWorkers
              ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          <Users size={10} /> Workers
        </button>

        <button
          onClick={() => setShowEvac(!showEvac)}
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition border flex items-center gap-1 ${
            showEvac
              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          Egress Routes
        </button>
      </div>

      {/* Entity Inspector Modal */}
      <EntityInspectorModal
        entity={selectedEntity}
        onClose={() => setSelectedEntity(null)}
      />
    </div>
  );
};
