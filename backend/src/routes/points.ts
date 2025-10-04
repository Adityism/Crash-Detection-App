
import express from 'express';
import { validatePointBatch } from '../services/messageSchema';
import { requireServerAuth } from '../middleware/auth';
import { writePointsBatched, updateSessionLastUpdateAt } from '../services/firestoreBatchWriter';

const router = express.Router();


// POST /api/session/:id/points
router.post('/:id/points', requireServerAuth, async (req, res) => {
  const { id } = req.params;
  const { points } = req.body;
  if (!validatePointBatch(points)) {
    return res.status(400).json({ error: 'Invalid points batch' });
  }
  // Normalize, dedupe, sort by ts
  const seen = new Set<string>();
  const normalized = points.map((p: any) => ({
    lat: Number(p.lat),
    lng: Number(p.lng),
    ts: Number(p.ts),
    accuracy: p.accuracy !== undefined ? Number(p.accuracy) : undefined,
    speed: p.speed !== undefined ? Number(p.speed) : undefined,
    heading: p.heading !== undefined ? Number(p.heading) : undefined,
  })).filter(p => !Number.isNaN(p.lat) && !Number.isNaN(p.lng) && !Number.isNaN(p.ts));

  const deduped = normalized.filter(p => {
    const key = `${p.ts}_${p.lat.toFixed(6)}_${p.lng.toFixed(6)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => a.ts - b.ts);

  const result = await writePointsBatched(id, deduped);
  if (deduped.length > 0) {
    await updateSessionLastUpdateAt(id, deduped[deduped.length - 1].ts);
  }
  const ok = result.failed.length === 0;
  res.status(ok ? 200 : 207).json({ ok, written: result.written, failed: result.failed });
});

export default router;
