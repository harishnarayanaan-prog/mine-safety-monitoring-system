/**
 * 3D Sensor Markers with status indicator gems
 */
import React from 'react';
import { SensorData } from '../types/mine';
import { toThreeCoords } from './TunnelNetwork';

interface SensorMarkersProps {
  sensors: SensorData[];
  selectedSensorId?: number | null;
  visible: boolean;
  onSelectSensor: (sensor: SensorData) => void;
}

export const SensorMarkers: React.FC<SensorMarkersProps> = ({
  sensors,
  selectedSensorId,
  visible,
  onSelectSensor,
}) => {
  if (!visible) return null;

  // Render representative subset of sensors on the 3D map to keep the scene clean and readable
  // Group by zone to display primary transducers
  const primarySensors = sensors.filter(
    (s) => s.sensor_type === 'CH4' || s.sensor_type === 'CO' || s.sensor_type === 'AIRFLOW'
  );

  return (
    <group>
      {primarySensors.map((s, idx) => {
        // Offset slightly per sensor type so they don't overlap inside zone
        const angle = (idx % 3) * ((2 * Math.PI) / 3);
        const radiusOffset = 5.0;

        // Use zone id to derive approximate pos
        const zoneOffsets: Record<number, [number, number, number]> = {
          1: [-45.0, 15.0, -120.0],
          2: [50.0, 10.0, -140.0],
          3: [35.0, -35.0, -95.0],
          4: [-10.0, -40.0, -175.0],
          5: [-30.0, -10.0, -110.0],
          6: [15.0, 50.0, -280.0],
        };

        const basePos = zoneOffsets[s.zone_id] || [0, 0, -100];
        const rawPos: [number, number, number] = [
          basePos[0] + Math.cos(angle) * radiusOffset,
          basePos[1] + Math.sin(angle) * radiusOffset,
          basePos[2] + 4.0,
        ];

        const [x, y, z] = toThreeCoords(rawPos);
        const isSelected = selectedSensorId === s.id;
        const isOffline = s.communication_status === 'OFFLINE' || s.status === 'DISCONNECTED';
        const isDanger = s.alert_level === 'CRITICAL' || s.alert_level === 'EMERGENCY';
        const isWarn = s.alert_level === 'WARNING';

        const color = isOffline
          ? '#64748b'
          : isDanger
          ? '#ff0044'
          : isWarn
          ? '#ffaa00'
          : '#00e5ff';

        return (
          <group
            key={s.id}
            position={[x, y, z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSensor(s);
            }}
          >
            {/* Octahedron Sensor Transducer */}
            <mesh>
              <octahedronGeometry args={[1.4, 0]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isSelected ? 0.9 : 0.4}
                roughness={0.2}
              />
            </mesh>

            {/* Glowing Sensor Aura Ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.8, 2.2, 12]} />
              <meshBasicMaterial color={color} side={2} transparent opacity={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
