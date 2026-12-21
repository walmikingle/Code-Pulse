
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '..', '..', '.env');

dotenv.config({ path: envPath });

const portValue = process.env.PORT;
const port = portValue === undefined ? 5000 : Number(portValue);

if (
  portValue !== undefined &&
  (!/^\d+$/.test(portValue) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535)
) {
  console.error('PORT must be an integer between 1 and 65535');
  process.exit(1);
}

const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
  console.error('MONGODB_URI environment variable is required');
  process.exit(1);
}

if (!jwtSecret || jwtSecret.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters long');
  process.exit(1);
}

export const config = {
  port,
  mongoUri,
  jwtSecret,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
