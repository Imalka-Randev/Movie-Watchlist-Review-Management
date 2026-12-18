import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env'), quiet: true });

const parsePort = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535 ? parsed : fallback;
};

const rawDataFilePath = process.env.DATA_FILE_PATH || './data/movies.json';
const resolvedDataFilePath = path.isAbsolute(rawDataFilePath)
  ? rawDataFilePath
  : path.resolve(backendRoot, rawDataFilePath);

export const env = {
  port: parsePort(process.env.PORT, 5001),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  dataFilePath: resolvedDataFilePath,
};
