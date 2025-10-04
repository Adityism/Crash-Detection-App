import admin from 'firebase-admin';

const projectId = process.env.FIRESTORE_PROJECT_ID;
const clientEmail = process.env.FIRESTORE_CLIENT_EMAIL;
const privateKey = process.env.FIRESTORE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!admin.apps.length) {
  if (clientEmail && privateKey && projectId) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    });
  } else {
    // Fallback to ADC or emulator. If FIRESTORE_EMULATOR_HOST is set, ADC is not required
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId,
    });
  }
}

export const firestore = admin.firestore();

export interface SessionDoc {
  sessionId: string;
  createdAt: number;
  expiresAt: number;
  victimIdHash: string;
  status: 'active' | 'ended' | 'expired';
  label?: string;
  ingestToken?: string;
}

export async function createSession(doc: SessionDoc) {
  await firestore.collection('sessions').doc(doc.sessionId).set(doc);
}

export async function getSession(sessionId: string): Promise<SessionDoc | null> {
  const doc = await firestore.collection('sessions').doc(sessionId).get();
  if (!doc.exists) return null;
  return doc.data() as SessionDoc;
}

export async function endSession(sessionId: string) {
  await firestore.collection('sessions').doc(sessionId).update({ status: 'ended' });
}

  export async function addPoint(sessionId: string, point: any) {
    await firestore.collection('sessions').doc(sessionId).collection('points').add(point);
  }

  export async function getPoints(sessionId: string) {
    const snap = await firestore.collection('sessions').doc(sessionId).collection('points').orderBy('ts').get();
    return snap.docs.map(doc => doc.data());
  }
