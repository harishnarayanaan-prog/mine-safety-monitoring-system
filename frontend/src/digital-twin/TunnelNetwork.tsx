/**
 * 3D Underground Tunnel Network Geometry
 * Renders tubular drift corridors, shafts, junctions, and damper housings.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TopologyNode, TopologyBranch } from '../types/mine';

interface TunnelNetworkProps {
  nodes: Record<string, TopologyNode>;
  branches: TopologyBranch[];
  blockedTunnels: string[];
  visible: boolean;
  onSelectTunnel?: (branch: TopologyBranch) => void;
}

export function toThreeCoords(minePos: [number, number, number]): [number, number, number] {
  // Mapping: Three X = mine X, Three Y = mine Z (depth * scale), Three Z = mine Y
  return [minePos[0], minePos[2] * 0.4, minePos[1]];
}

export const TunnelNetwork: React.FC<TunnelNetworkProps> = ({
  nodes,
  branches,
  blockedTunnels,
  visible,
  onSelectTunnel,
}) => {
  if (!visible) return null;

  return (
    <group>
      {/* Tunnel Branches */}
      {branches.map((b) => {
        const fromNode = nodes[b.from_node];
        const toNode = nodes[b.to_node];
        if (!fromNode || !toNode) return null;

        const p1 = new THREE.Vector3(...toThreeCoords(fromNode.pos));
        const p2 = new THREE.Vector3(...toThreeCoords(toNode.pos));

        const dist = p1.distanceTo(p2);
        const center = p1.clone().add(p2).multiplyScalar(0.5);

        // Compute rotation quaternion to align cylinder with line between p1 and p2
        const offset = p2.clone().sub(p1);
        const up = new THREE.Vector3(0, 1, 0);
        const quaternion = new THREE.Quaternion().setFromUnitVectors(up, offset.clone().normalize());

        const isBlocked = blockedTunnels.includes(b.id) || b.is_blocked;
        const radius = b.has_fan ? 2.8 : 2.2;

        return (
          <group key={b.id} onClick={(e) => { e.stopPropagation(); onSelectTunnel?.(b); }}>
            {/* Main Tunnel Tube */}
            <mesh position={center} quaternion={quaternion}>
              <cylinderGeometry args={[radius, radius, dist, 12, 1, true]} />
              <meshStandardMaterial
                color={isBlocked ? '#ff0033' : '#14304d'}
                emissive={isBlocked ? '#660011' : '#041324'}
                transparent
                opacity={0.45}
                roughness={0.7}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Glowing Wireframe Ribs / Arches */}
            <mesh position={center} quaternion={quaternion}>
              <cylinderGeometry args={[radius * 1.05, radius * 1.05, dist, 8, Math.max(2, Math.floor(dist / 8)), true]} />
              <meshBasicMaterial
                color={isBlocked ? '#ff3355' : b.damper_code ? '#ffaa00' : '#00e5ff'}
                wireframe={true}
                transparent
                opacity={isBlocked ? 0.9 : 0.4}
              />
            </mesh>

            {/* Damper Regulator Icon if present */}
            {b.damper_code && (
              <mesh position={center}>
                <torusGeometry args={[radius * 1.4, 0.4, 8, 16]} />
                <meshStandardMaterial color="#ffaa00" emissive="#ff6600" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Junction & Hub Nodes */}
      {Object.values(nodes).map((n) => {
        const [x, y, z] = toThreeCoords(n.pos);
        const isRefuge = n.is_refuge_chamber;
        const isExit = n.is_safe_exit;

        return (
          <group key={n.id} position={[x, y, z]}>
            <mesh>
              <sphereGeometry args={[isRefuge ? 3.8 : 2.2, 16, 16]} />
              <meshStandardMaterial
                color={isRefuge ? '#00ff88' : isExit ? '#00e5ff' : '#0a223a'}
                emissive={isRefuge ? '#008833' : isExit ? '#006688' : '#000000'}
                roughness={0.3}
              />
            </mesh>
            {isRefuge && (
              <mesh>
                <ringGeometry args={[4.2, 4.8, 16]} />
                <meshBasicMaterial color="#00ff88" side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};
