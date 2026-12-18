import { env } from '../config/env.js';

export const getHealth = (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Movie Watchlist backend is running',
    service: 'movie-watchlist-backend',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Number(process.uptime().toFixed(2)),
  });
};
