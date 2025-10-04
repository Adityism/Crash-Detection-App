// backend/src/server.ts
import express from 'express';

import sessionRoutes from './routes/session';
import agoraRoutes from './routes/agora';
import pointsRoutes from './routes/points';
import { corsMiddleware } from './middleware/cors';
import { loggingMiddleware } from './middleware/logging';

export function createApp() {
  const app = express();
  const commitSha = process.env.COMMIT_SHA || 'dev';

  app.use(loggingMiddleware);
  app.use(corsMiddleware);
  app.use(express.json());

  app.use('/api/session', sessionRoutes);
  app.use('/api/session', pointsRoutes);
  app.use('/api/agora', agoraRoutes);

  app.get('/healthz', (_req, res) => {
    res.json({ ok: true, commitSha });
  });

  return app;
}

// Only start server if run directly
if (require.main === module) {
  const port = process.env.PORT || 8080;
  const app = createApp();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on port ${port}`);
  });
}