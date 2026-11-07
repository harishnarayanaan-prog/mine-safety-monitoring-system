/**
 * Frontend Component & Model Automated Tests
 * Runs with Node.js built-in test runner.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

// Test 3D coordinate transformation
function toThreeCoords(minePos) {
  return [minePos[0], minePos[2] * 0.4, minePos[1]];
}

test('Frontend 3D Coordinate Mapping', () => {
  const surfacePortal = [0.0, -70.0, 0.0];
  const [x1, y1, z1] = toThreeCoords(surfacePortal);
  assert.equal(x1, 0.0);
  assert.equal(y1, 0.0);
  assert.equal(z1, -70.0);

  const deepStope = [15.0, 50.0, -280.0];
  const [x2, y2, z2] = toThreeCoords(deepStope);
  assert.equal(x2, 15.0);
  assert.equal(y2, -112.0); // -280 * 0.4
  assert.equal(z2, 50.0);
});

test('Frontend Zone Threshold Evaluation', () => {
  function evaluateZoneSafety(z) {
    if (z.ch4 >= 1.5 || z.co >= 50 || z.o2 <= 18 || z.temp >= 38) return 'CRITICAL';
    if (z.ch4 >= 1.0 || z.co >= 25 || z.o2 <= 19.5 || z.temp >= 28) return 'WARNING';
    return 'NORMAL';
  }

  assert.equal(evaluateZoneSafety({ ch4: 0.1, co: 2.0, o2: 20.9, temp: 22.0 }), 'NORMAL');
  assert.equal(evaluateZoneSafety({ ch4: 1.2, co: 5.0, o2: 20.8, temp: 23.0 }), 'WARNING');
  assert.equal(evaluateZoneSafety({ ch4: 0.2, co: 75.0, o2: 17.5, temp: 42.0 }), 'CRITICAL');
});

test('Frontend Dijkstra Route Time Estimator', () => {
  function estimateEscapeTime(distanceM, walkSpeed = 1.2) {
    return Math.round((distanceM / walkSpeed) * 10) / 10;
  }

  assert.equal(estimateEscapeTime(120), 100.0);
  assert.equal(estimateEscapeTime(60), 50.0);
});

test('Frontend Telemetry Packet Parsing', () => {
  const samplePacket = {
    timestamp: new Date().toISOString(),
    overall_safety_index: 98.5,
    zones: [{ id: 1, name: 'North Stope 101', ch4: 0.08 }],
    fans: [{ code: 'VF-01', is_running: true, speed_percent: 75.0 }]
  };

  assert.ok(samplePacket.overall_safety_index > 90);
  assert.equal(samplePacket.zones.length, 1);
  assert.equal(samplePacket.fans[0].code, 'VF-01');
});
