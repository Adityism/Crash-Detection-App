import express from 'express';
import { mintAgoraToken } from '../services/agora';

const router = express.Router();

// GET /api/agora/token?sessionId=...
router.get('/token', async (req, res) => {
  const { sessionId } = req.query;
  if (!sessionId || typeof sessionId !== 'string') return res.status(400).json({ error: 'Missing sessionId' });
  try {
    const { token, channel } = mintAgoraToken(sessionId);
  res.json({ token, channel: sessionId });
  } catch (e) {
    res.status(500).json({ error: 'Failed to mint Agora token' });
  }
});

export default router;
