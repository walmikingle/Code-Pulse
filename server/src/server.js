import { config } from './config/env.js';
import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';

let server;
let isShuttingDown = false;

// Graceful shutdown: stop accepting new requests, finish in-flight, close DB, exit 0
const gracefulShutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`🛑 Received ${signal}. Shutting down...`);
  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      console.log('✅ HTTP server closed');
    }
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    forceExit('shutdown failure', err);
  }
};

// Force exit non-zero on uncaught exceptions
const forceExit = (signal, err) => {
  if (err) {
    console.error(`⚠️  Uncaught exception: ${err.message}`);
  }
  console.error(`⚠️  Received ${signal}. Exiting...`);
  process.exit(1);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('uncaughtException', (err) => forceExit('uncaughtException', err));
process.on('unhandledRejection', (err) => forceExit('unhandledRejection', err));

// Do not accept requests until the database connection is ready.
const startServer = async () => {
  await connectDB();
  server = app.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
  });
};

startServer().catch((err) => forceExit('startup failure', err));
