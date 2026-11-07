/**
 * 3D Virtual Worker Markers & Biometrics Telemetry
 */
import React from 'react';
import { Html } from '@react-three/drei';
import { WorkerData } from '../types/mine';
import { toThreeCoords } from './TunnelNetwork';

interface WorkerMarkersProps {
  workers: WorkerData[];
  selectedWorkerId?: number | null;
  visible: boolean;
  onSelectWorker: (worker: WorkerData) => void;
}

export const WorkerMarkers: React.FC<WorkerMarkersProps> = ({
  workers,
  selectedWorkerId,
  visible,
  onSelectWorker,
}) => {
  if (!visible) return null;

  return (
    <group>
      {workers.map((w) => {
        const [x, y, z] = toThreeCoords([w.pos_x, w.pos_y, w.pos_z]);
        const isSelected = selectedWorkerId === w.id;
        const isTrapped = w.movement_status === 'TRAPPED';
        const isEvacuating = w.movement_status === 'EVACUATING';
        const isDanger = w.safety_status === 'CRITICAL' || isTrapped;

        const statusColor = isDanger
          ? '#ff0033'
          : isEvacuating
          ? '#ffaa00'
          : '#00ff88';

        return (
          <group
            key={w.id}
            position={[x, y, z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWorker(w);
            }}
          >
            {/* Hardhat / Head */}
            <mesh position={[0, 2.2, 0]}>
              <sphereGeometry args={[0.9, 12, 12]} />
              <meshStandardMaterial color="#ffe600" metalness={0.2} roughness={0.5} />
            </mesh>

            {/* Miner Torso Capsule */}
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.7, 0.7, 1.8, 10]} />
              <meshStandardMaterial color="#0a2a44" roughness={0.6} />
            </mesh>

            {/* Glowing Biometric Status Base Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
              <ringGeometry args={[1.2, 1.6, 16]} />
              <meshBasicMaterial color={statusColor} side={2} />
            </mesh>

            {/* Selection Halo */}
            {isSelected && (
              <mesh position={[0, 1.5, 0]}>
                <sphereGeometry args={[2.5, 12, 12]} />
                <meshBasicMaterial color="#00e5ff" wireframe transparent opacity={0.4} />
              </mesh>
            )}

            {/* Floating Telemetry Tag */}
            <Html position={[0, 3.8, 0]} center distanceFactor={90}>
              <div
                className={`cursor-pointer px-1.5 py-0.5 rounded text-[9px] font-mono shadow whitespace-nowrap border ${
                  isDanger
                    ? 'bg-red-950/90 border-red-500 text-red-200 animate-bounce'
                    : isEvacuating
                    ? 'bg-amber-950/90 border-amber-500 text-amber-200'
                    : 'bg-black/75 border-slate-700 text-slate-300 hover:border-cyan-400'
                }`}
              >
                <span>{w.name}</span>
                <span className="ml-1 opacity-75">({w.heart_rate} bpm)</span>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};
