import express from 'express';
import { firestore } from '../services/firestore';
import { encodePolyline, Point } from '../services/polyline';
import { computeStats } from '../services/stats';

const router = express.Router();

// GET /api/session/:id/polyline
router.get('/:id/polyline', async (req, res) => {
  const { id } = req.params;
  const col = firestore.collection('sessions').doc(id).collection('points');
  const pageSize = 1000;
  let lastDoc: FirebaseFirestore.QueryDocumentSnapshot | undefined;
  const points: Point[] = [];

  while (true) {
    let q = col.orderBy('ts').limit(pageSize) as FirebaseFirestore.Query;
    if (lastDoc) q = q.startAfter(lastDoc);
    const snap = await q.get();
    if (snap.empty) break;
    points.push(...snap.docs.map(d => d.data() as Point));
    lastDoc = snap.docs[snap.docs.length - 1];
    if (snap.size < pageSize) break;
  }

  if (!points.length) return res.status(404).json({ error: 'No points found' });
  const poly = encodePolyline(points);
  const stats = computeStats(points);
  res.json({ polyline: poly, pointsCount: points.length, ...stats });
});

export default router;
