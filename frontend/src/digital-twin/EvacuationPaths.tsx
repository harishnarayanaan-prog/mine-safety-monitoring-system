/**
 * 3D Dynamic Dijkstra Evacuation Escape Corridors
 * Renders glowing egress vectors leading workers to safe portals & refuge chambers.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { EvacuationRoute } from '../types/mine';
import { toThreeCoords } from './TunnelNetwork';

interface EvacuationPathsProps {
  routes: EvacuationRoute[];
  visible: boolean;
}

export const EvacuationPaths: React.FC<EvacuationPathsProps> = ({ routes, visible }) => {
  if (!visible || !routes || routes.length === 0) return null;

  return (
    <group>
      {routes.map((r, idx) => {
        if (!r.path || r.path.length < 2) return null;

        const points = r.path.map((pt) => new THREE.Vector3(...toThreeCoords(pt as [number, number, number])));
        const curve = new THREE.CatmullRomCurve3(points);
        const tubeGeom = new THREE.TubeGeometry(curve, Math.max(10, points.length * 6), 0.6, 8, false);

        return (
          <group key={`route-${r.worker_id}-${idx}`}>
            {/* Glowing Egress Escape Tube */}
            <mesh geometry={tubeGeom}>
              <meshBasicMaterial
                color={r.is_trapped ? '#ff0033' : '#00ff88'}
                transparent
                opacity={0.8}
                wireframe={false}
              />
            </mesh>

            {/* Wireframe Aura */}
            <mesh geometry={tubeGeom}>
              <meshBasicMaterial
                color={r.is_trapped ? '#ff3355' : '#77ffaa'}
                wireframe={true}
                transparent
                opacity={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
