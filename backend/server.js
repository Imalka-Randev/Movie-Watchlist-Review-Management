import app from './src/app.js';
import { env } from './src/config/env.js';

const server = app.listen(env.port, () => {
  console.log(
    `Movie Watchlist backend listening on http://localhost:${env.port} (${env.nodeEnv})`
  );
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(
      `Port ${env.port} is already in use. Set a different PORT in backend/.env and retry.`
    );
  } else {
    console.error('Failed to start server:', error);
  }
  process.exit(1);
});
