/**
 * 3D Working Zones & Stope Chambers
 * Interactive bounding volumes with glowing wireframes and floating HUD telemetry cards.
 */
import React from 'react';
import { Html } from '@react-three/drei';
import { ZoneData } from '../types/mine';
import { toThreeCoords } from './TunnelNetwork';

interface WorkingZonesProps {
  zones: ZoneData[];
  selectedZoneId?: number | null;
  onSelectZone: (zone: ZoneData) => void;
}

export const WorkingZones: React.FC<WorkingZonesProps> = ({
  zones,
  selectedZoneId,
  onSelectZone,
}) => {
  return (
    <group>
      {zones.map((z) => {
        const [x, y, zPos] = toThreeCoords(z.center);
        const isSelected = selectedZoneId === z.id;
        const isHazardous = z.ch4 >= 1.0 || z.co >= 25 || z.o2 <= 19.5 || z.temp >= 32;
        const isEmergency = z.ch4 >= 1.5 || z.co >= 50 || z.o2 <= 18 || z.temp >= 38;

        const cageColor = isEmergency
          ? '#ff0033'
          : isHazardous
          ? '#ffaa00'
          : z.color || '#00e5ff';

        return (
          <group
            key={z.id}
            position={[x, y, zPos]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectZone(z);
            }}
          >
            {/* Volumetric Stope Box */}
            <mesh>
              <boxGeometry args={[18, 12, 18]} />
              <meshStandardMaterial
                color={cageColor}
                transparent
                opacity={isSelected ? 0.35 : 0.18}
                roughness={0.4}
                depthWrite={false}
              />
            </mesh>

            {/* Glowing Wireframe Cage */}
            <mesh>
              <boxGeometry args={[18.2, 12.2, 18.2]} />
              <meshBasicMaterial
                color={cageColor}
                wireframe={true}
                transparent
                opacity={isSelected ? 0.95 : 0.55}
              />
            </mesh>

            {/* Pulsing Core Sphere */}
            <mesh>
              <sphereGeometry args={[2.5, 16, 16]} />
              <meshBasicMaterial
                color={cageColor}
                wireframe={true}
                transparent
                opacity={0.7}
              />
            </mesh>

            {/* Floating 3D HUD Tag */}
            <Html position={[0, 9, 0]} center distanceFactor={110}>
              <div
                className={`cursor-pointer transition-all duration-200 transform hover:scale-105 px-2.5 py-1.5 rounded border text-[11px] font-mono shadow-xl backdrop-blur-md whitespace-nowrap select-none ${
                  isEmergency
                    ? 'bg-red-950/90 border-red-500 text-red-300 ring-2 ring-red-500/50'
                    : isHazardous
                    ? 'bg-amber-950/90 border-amber-500 text-amber-300'
                    : isSelected
                    ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400/50'
                    : 'bg-slate-950/80 border-slate-700/80 text-slate-300 hover:border-cyan-500'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <span
                    className="w-2 h-2 rounded-full inline-block animate-pulse"
                    style={{ backgroundColor: cageColor }}
                  />
                  <span>{z.code}</span>
                  <span className="text-[10px] opacity-75">(-{z.depth_m}m)</span>
                </div>
                <div className="grid grid-cols-2 gap-x-2 text-[10px] mt-0.5 opacity-90">
                  <span>CH4: <strong className={z.ch4 >= 1.0 ? 'text-red-400' : 'text-cyan-300'}>{z.ch4}%</strong></span>
                  <span>CO: <strong className={z.co >= 25 ? 'text-red-400' : 'text-emerald-300'}>{z.co}ppm</strong></span>
                  <span>O2: <strong className={z.o2 <= 19.5 ? 'text-red-400' : 'text-blue-300'}>{z.o2}%</strong></span>
                  <span>Air: <strong>{z.airflow}m/s</strong></span>
                </div>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};
