import express from 'express';
import { createToken, getTokenDoc } from '../services/tokens';
import { SessionDoc, createSession, getSession, endSession, addPoint, getPoints } from '../services/firestore';
import { validateRateLimiter } from '../middleware/rateLimit';
import { RtcTokenBuilder, RtcRole } from 'agora-token';
import polyline from '@mapbox/polyline';

const router = express.Router();

// POST /api/session
router.post('/', async (req, res) => {
  const { victimId, ttlMinutes, label } = req.body;
  if (!victimId || !ttlMinutes) return res.status(400).json({ error: 'Missing required fields' });
  const sessionId = require('crypto').randomUUID();
  const now = Date.now();
  const expiresAt = now + ttlMinutes * 60 * 1000;
  const victimIdHash = require('crypto').createHash('sha256').update(victimId).digest('hex');
  const ingestToken = require('crypto').randomBytes(24).toString('base64url');

  const sessionDoc: SessionDoc = {
    sessionId,
    createdAt: now,
    expiresAt,
    victimIdHash,
    status: 'active',
    ingestToken,
    ...(label && { label }),
  };
  await createSession(sessionDoc);
  const token = await createToken(sessionId, expiresAt);
  const publicUrl = `${process.env.ORIGIN_URL}/t/${token}`;
  res.json({ sessionId, token, ingestToken, publicUrl, expiresAt });
});

// GET /api/session/validate?token=...
router.get('/validate', validateRateLimiter, async (req, res) => {
  const { token } = req.query;
  if (!token || typeof token !== 'string') return res.status(400).json({ error: 'Missing token' });
  const tokenDoc = await getTokenDoc(token);
  if (!tokenDoc || tokenDoc.expiresAt < Date.now()) return res.status(401).json({ error: 'Invalid or expired token' });
  const session = await getSession(tokenDoc.sessionId);
  if (!session || session.status !== 'active' || session.expiresAt < Date.now()) return res.status(401).json({ error: 'Session ended or expired' });
  res.json({ sessionId: session.sessionId, expiresAt: session.expiresAt, status: session.status, mapVendor: process.env.MAP_VENDOR || 'google' });
});

// (moved) POST /api/session/:id/points is implemented in routes/points.ts with server auth and batching


// POST /api/session/:id/end
router.post('/:id/end', async (req, res) => {
  // TODO: Add server-to-server auth
  const { id } = req.params;
  await endSession(id);
  res.json({ ok: true });
});

// GET /api/session/:id/polyline
router.get('/:id/polyline', async (req, res) => {
  const { id } = req.params;
  const points = await getPoints(id);
  if (!points || points.length === 0) return res.status(404).json({ error: 'No points found' });

  const coordinates = points.map(p => [p.lat, p.lng]);
  const encoded = polyline.encode(coordinates as [number, number][]);
  res.json({ polyline: encoded });
});


export default router;
