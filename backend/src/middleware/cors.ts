import cors from 'cors';

export const corsMiddleware = cors({
  origin: process.env.ORIGIN_URL,
  credentials: true,
});
