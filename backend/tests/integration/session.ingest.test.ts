import request from 'supertest';
import polyline from '@mapbox/polyline';
import { createApp } from '../../src/server';

describe('Session ingest integration', () => {
  const app = createApp();

  let sessionId: string;
  let token: string;

  it('should create a session and return ingest token', async () => {
    const res = await request(app)
      .post('/api/session')
      .send({ victimId: 'v1', ttlMinutes: 60 });

    expect(res.status).toBe(200);
    sessionId = res.body.sessionId;
    token = res.body.token;

    expect(sessionId).toBeDefined();
    expect(token).toBeDefined();
  });

  it('should accept points with valid bearer token, sort, dedupe and batch write', async () => {
    const base = Date.now() - 60000;
    // include duplicate and out-of-order
    const raw = [
      { lat: 12.91, lng: 77.51, ts: base + 20000 },
      { lat: 12.9, lng: 77.5, ts: base + 10000 },
      { lat: 12.92, lng: 77.52, ts: base + 30000 },
      { lat: 12.92, lng: 77.52, ts: base + 30000 }, // duplicate
    ];

    const res = await request(app)
      .post(`/api/session/${sessionId}/points`)
      .set('Authorization', `Bearer ${token}`)
      .send({ points: raw });

    expect([200, 207]).toContain(res.status);
    expect(res.body.written).toBeGreaterThanOrEqual(3);
    expect((res.body.failed || []).length).toBe(0);
  });

  it('should return polyline matching ingested points', async () => {
    const res = await request(app).get(`/api/session/${sessionId}/polyline`);
    expect(res.status).toBe(200);

    const encoded = res.body.polyline;
    const decoded = polyline.decode(encoded);

    // We expect at least 3 points back
    expect(decoded.length).toBeGreaterThanOrEqual(3);

    // Validate the first point is close to what we ingested
    const [lat, lng] = decoded[0];
    expect(Math.abs(lat - 12.9)).toBeLessThan(0.001);
    expect(Math.abs(lng - 77.5)).toBeLessThan(0.001);
  });
});