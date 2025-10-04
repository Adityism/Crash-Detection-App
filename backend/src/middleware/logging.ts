import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';
import { Request, Response, NextFunction } from 'express';

export const logger = pino({
  level: 'info',
  transport: { target: 'pino-pretty' },
});

export function loggingMiddleware(req: Request, res: Response, next: NextFunction) {
  let correlationId = req.headers['x-correlation-id'] || uuidv4();
  if (Array.isArray(correlationId)) {
    correlationId = correlationId[0];
  }
  (req as any).correlationId = correlationId as string;
  logger.info({
    correlationId,
    method: req.method,
    url: req.url,
    ip: req.ip,
  }, 'request');
  next();
}
