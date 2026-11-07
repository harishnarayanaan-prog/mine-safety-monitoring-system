/**
 * 3D Topographic Terrain Surface with Surface Portals & Shaft Heads
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

interface TerrainSurfaceProps {
  visible: boolean;
}

export const TerrainSurface: React.FC<TerrainSurfaceProps> = ({ visible }) => {
  const { geometry } = useMemo(() => {
    // Generate mountain terrain elevation with valleys and surface ridge
    const size = 180;
    const segments = 36;
    const geom = new THREE.PlaneGeometry(size, size, segments, segments);
    const pos = geom.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Topographic mountain ridge formula
      const dist = Math.sqrt(x * x + y * y);
      const elevation =
        Math.sin(x * 0.04) * 8 +
        Math.cos(y * 0.04) * 6 +
        Math.sin((x + y) * 0.06) * 4 +
        (1 - Math.min(1, dist / 90)) * 10;
      pos.setZ(i, elevation);
    }
    geom.computeVertexNormals();
    return { geometry: geom };
  }, []);

  if (!visible) return null;

  return (
    <group position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Semi-transparent Terrain Shell */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#0f283d"
          wireframe={false}
          transparent
          opacity={0.18}
          roughness={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Futuristic Contour Wireframe Grid */}
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color="#00e5ff"
          wireframe={true}
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Surface Portal Marker */}
      <group position={[0, -70, 4]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[14, 8, 10]} />
          <meshStandardMaterial color="#ffaa00" roughness={0.4} metalness={0.6} />
        </mesh>
        <Html position={[0, 0, 10]} center distanceFactor={140}>
          <div className="bg-black/80 border border-amber-500/80 text-amber-400 text-[10px] font-mono px-2 py-0.5 rounded shadow whitespace-nowrap pointer-events-none">
            MAIN ADIT PORTAL (0m)
          </div>
        </Html>
      </group>

      {/* Surface Intake Shaft Head */}
      <group position={[-25, -60, 6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[5, 6, 8, 16]} />
          <meshStandardMaterial color="#00e5ff" wireframe />
        </mesh>
        <Html position={[0, 0, 12]} center distanceFactor={140}>
          <div className="bg-black/80 border border-cyan-500/80 text-cyan-400 text-[10px] font-mono px-2 py-0.5 rounded shadow whitespace-nowrap pointer-events-none">
            DOWNCAST INTAKE SHAFT HEAD
          </div>
        </Html>
      </group>

      {/* Surface Exhaust Shaft Head */}
      <group position={[30, 60, 8]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[6, 7, 10, 16]} />
          <meshStandardMaterial color="#ff4444" wireframe />
        </mesh>
        <Html position={[0, 0, 14]} center distanceFactor={140}>
          <div className="bg-black/80 border border-red-500/80 text-red-400 text-[10px] font-mono px-2 py-0.5 rounded shadow whitespace-nowrap pointer-events-none">
            UPCAST EXHAUST SHAFT FAN (VF-01)
          </div>
        </Html>
      </group>
    </group>
  );
};
