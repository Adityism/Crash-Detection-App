import { firestore } from '../src/services/firestore';

async function cleanupExpiredSessions() {
  const now = Date.now();
  const sessionsSnap = await firestore.collection('sessions').where('expiresAt', '<', now).get();
  for (const doc of sessionsSnap.docs) {
    await doc.ref.delete();
    // Optionally: delete points subcollection and token doc
  }
  console.log(`Cleaned up ${sessionsSnap.size} expired sessions.`);
}

cleanupExpiredSessions().catch(console.error);
