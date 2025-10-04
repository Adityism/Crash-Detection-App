import { firestore } from './firestore';

export interface IngestPoint {
  lat: number;
  lng: number;
  ts: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}

function buildPointDocId(point: IngestPoint): string {
  // Deterministic ID for idempotency and dedupe: ts_lat_lng with fixed precision
  const lat = point.lat.toFixed(6);
  const lng = point.lng.toFixed(6);
  return `${point.ts}_${lat}_${lng}`;
}

export async function writePointsBatched(sessionId: string, points: IngestPoint[]): Promise<{ written: number; failed: { id: string; error: string }[] }>{
  const failed: { id: string; error: string }[] = [];
  let written = 0;

  // Chunk into batches of 500
  for (let i = 0; i < points.length; i += 500) {
    const chunk = points.slice(i, i + 500);
    const batch = firestore.batch();
    const docs = chunk.map(p => ({ p, id: buildPointDocId(p) }));

    for (const { p, id } of docs) {
      const ref = firestore.collection('sessions').doc(sessionId).collection('points').doc(id);
      batch.set(ref, p, { merge: false });
    }

    try {
      await batch.commit();
      written += docs.length;
    } catch (err: any) {
      // Retry once for this chunk as individual writes to capture partial failures
      for (const { p, id } of docs) {
        try {
          await firestore.collection('sessions').doc(sessionId).collection('points').doc(id).set(p, { merge: false });
          written += 1;
        } catch (e: any) {
          failed.push({ id, error: e?.message || 'unknown' });
        }
      }
    }
  }

  return { written, failed };
}

export async function updateSessionLastUpdateAt(sessionId: string, lastUpdateAt: number): Promise<void> {
  // Use transaction to avoid racing updates; only increase lastUpdateAt
  await firestore.runTransaction(async (tx) => {
    const ref = firestore.collection('sessions').doc(sessionId);
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error('session_not_found');
    const prev = snap.get('lastUpdateAt') as number | undefined;
    if (!prev || lastUpdateAt > prev) {
      tx.update(ref, { lastUpdateAt });
    }
  });
}

