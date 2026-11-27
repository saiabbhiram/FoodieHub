const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const { testConnection } = require('./config/db');

async function startServer() {
  try {
    await testConnection();
  } catch (err) {
    logger.error('Initial database connection check failed (will retry on requests)', {
      error: err.message
    });
  }

  const server = app.listen(env.port, () => {
    logger.info(`FoodieHub backend listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    logger.info(`Received ${signal}, shutting down gracefully`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
