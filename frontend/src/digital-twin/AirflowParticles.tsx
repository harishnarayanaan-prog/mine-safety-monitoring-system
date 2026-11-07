/**
 * 3D Dynamic Ventilation Airflow Particles
 * Animates glowing particles along mine tunnel pathways proportional to ventilation velocity.
 */
import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TopologyNode, TopologyBranch } from '../types/mine';
import { toThreeCoords } from './TunnelNetwork';

interface AirflowParticlesProps {
  nodes: Record<string, TopologyNode>;
  branches: TopologyBranch[];
  airflowSpeed: number; // m3/s total mine flow
  visible: boolean;
}

export const AirflowParticles: React.FC<AirflowParticlesProps> = ({
  nodes,
  branches,
  airflowSpeed,
  visible,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  // Precompute segments along all branches
  const { segments, totalParticles } = useMemo(() => {
    const segs: { p1: THREE.Vector3; p2: THREE.Vector3; length: number }[] = [];
    branches.forEach((b) => {
      const fromNode = nodes[b.from_node];
      const toNode = nodes[b.to_node];
      if (fromNode && toNode) {
        const p1 = new THREE.Vector3(...toThreeCoords(fromNode.pos));
        const p2 = new THREE.Vector3(...toThreeCoords(toNode.pos));
        segs.push({ p1, p2, length: p1.distanceTo(p2) });
      }
    });

    const particlesPerSeg = 8;
    return {
      segments: segs,
      totalParticles: segs.length * particlesPerSeg,
    };
  }, [nodes, branches]);

  // Particle positions & progress offsets
  const [positions, offsets] = useMemo(() => {
    const pos = new Float32Array(totalParticles * 3);
    const offs = new Float32Array(totalParticles);
    let idx = 0;

    segments.forEach((seg) => {
      for (let i = 0; i < 8; i++) {
        const progress = i / 8;
        offs[idx] = progress;
        const current = seg.p1.clone().lerp(seg.p2, progress);
        pos[idx * 3] = current.x;
        pos[idx * 3 + 1] = current.y;
        pos[idx * 3 + 2] = current.z;
        idx++;
      }
    });

    return [pos, offs];
  }, [segments, totalParticles]);

  useFrame((_, delta) => {
    if (!pointsRef.current || !visible || segments.length === 0) return;

    const speedRate = Math.max(0.05, (airflowSpeed / 120.0) * 0.4);
    const geom = pointsRef.current.geometry;
    const posAttr = geom.attributes.position;
    const posArray = posAttr.array as Float32Array;

    let pIdx = 0;
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      for (let i = 0; i < 8; i++) {
        offsets[pIdx] = (offsets[pIdx] + delta * speedRate) % 1.0;
        const current = seg.p1.clone().lerp(seg.p2, offsets[pIdx]);

        posArray[pIdx * 3] = current.x;
        posArray[pIdx * 3 + 1] = current.y;
        posArray[pIdx * 3 + 2] = current.z;
        pIdx++;
      }
    }
    posAttr.needsUpdate = true;
  });

  if (!visible || totalParticles === 0) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={1.6}
        color="#00f0ff"
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
