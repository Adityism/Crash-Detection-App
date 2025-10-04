import { nanoid } from 'nanoid';
import { firestore } from './firestore';

const TOKENS_COLLECTION = 'tokens';

export interface TokenDoc {
  token: string;
  sessionId: string;
  expiresAt: number;
}

export async function createToken(sessionId: string, expiresAt: number): Promise<string> {
  const token = nanoid(10);
  await firestore.collection(TOKENS_COLLECTION).doc(token).set({
    token,
    sessionId,
    expiresAt,
  });
  return token;
}

export async function getTokenDoc(token: string): Promise<TokenDoc | null> {
  const doc = await firestore.collection(TOKENS_COLLECTION).doc(token).get();
  if (!doc.exists) return null;
  return doc.data() as TokenDoc;
}
