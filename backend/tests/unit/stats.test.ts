import { computeStats, haversineDistanceMeters } from '../../src/services/stats';

describe('stats utilities', () => {
  it('computes haversine distance between two points', () => {
    const a = { lat: 12.9, lng: 77.5, ts: 0 };
    const b = { lat: 12.91, lng: 77.51, ts: 0 };
    const d = haversineDistanceMeters(a, b);
    expect(d).toBeGreaterThan(0);
  });

  it('computes distance, duration, avg speed', () => {
    const t = Date.now();
    const points = [
      { lat: 12.9, lng: 77.5, ts: t },
      { lat: 12.91, lng: 77.51, ts: t + 10000 },
      { lat: 12.92, lng: 77.52, ts: t + 20000 },
    ];
    const s = computeStats(points);
    expect(s.distanceMeters).toBeGreaterThan(0);
    expect(s.durationSeconds).toBeCloseTo(20, 0);
    expect(s.avgSpeedMps).toBeGreaterThan(0);
  });
});

