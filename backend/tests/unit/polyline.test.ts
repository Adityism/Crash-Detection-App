import { encodePolyline, decodePolyline, computeStats, Point } from '../../src/services/polyline';

describe('Polyline encoding/decoding and stats', () => {
  const points: Point[] = [
    { lat: 12.9716, lng: 77.5946, ts: 1000 },
    { lat: 12.9720, lng: 77.5950, ts: 2000 },
    { lat: 12.9730, lng: 77.5960, ts: 3000 },
  ];

  it('encodes and decodes polyline within tolerance', () => {
    const encoded = encodePolyline(points);
    const decoded = decodePolyline(encoded);
    expect(decoded.length).toBe(points.length);
    for (let i = 0; i < points.length; i++) {
      expect(Math.abs(decoded[i].lat - points[i].lat)).toBeLessThan(0.0001);
      expect(Math.abs(decoded[i].lng - points[i].lng)).toBeLessThan(0.0001);
    }
  });

  it('computes stats correctly', () => {
    const stats = computeStats(points);
    expect(stats.distanceMeters).toBeGreaterThan(0);
    expect(stats.durationSeconds).toBe(2);
    expect(stats.avgSpeedMps).toBeGreaterThan(0);
  });
});
