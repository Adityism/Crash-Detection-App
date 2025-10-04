import { Request, Response, NextFunction } from 'express';
import { getSession } from '../services/firestore';

export async function requireServerAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing auth' });
  }
  const token = auth.split(' ')[1];
  // Accept either global API secret or per-session ingestToken
  if (token === process.env.API_SECRET) return next();
  const sessionId = req.params.id;
  if (!sessionId) return res.status(400).json({ error: 'Missing session id' });
  try {
    const session = await getSession(sessionId);
    if (session && session.ingestToken === token && session.expiresAt > Date.now() && session.status === 'active') {
      return next();
    }
  } catch (_e) {}
  return res.status(403).json({ error: 'Invalid auth' });
}
