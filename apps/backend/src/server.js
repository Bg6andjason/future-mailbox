const path = require('node:path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const { pool } = require('./config/database');
const { startLettersDeliveryJob } = require('./jobs/letters-delivery.job');
const logger = require('./utils/logger');

const DEFAULT_PORT = 4000;
const PORT = Number(process.env.PORT || DEFAULT_PORT);

let lettersDeliveryJob = null;

const server = app.listen(PORT, () => {
  logger.info(`Backend server is running on port ${PORT}`);
  lettersDeliveryJob = startLettersDeliveryJob();
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    logger.error(
      `Port ${PORT} is already in use. Stop the process using it or set a different PORT in apps/backend/.env.`,
    );
    process.exit(1);
  }

  logger.error('Backend server failed to start', { stack: error.stack });
  process.exit(1);
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down backend server`);

  if (lettersDeliveryJob) {
    lettersDeliveryJob.stop();
  }

  server.close(async () => {
    await pool.end();
    logger.info('Backend server shutdown completed');
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  shutdown('SIGINT').catch((error) => {
    logger.error('Backend server shutdown failed', { stack: error.stack });
    process.exit(1);
  });
});

process.on('SIGTERM', () => {
  shutdown('SIGTERM').catch((error) => {
    logger.error('Backend server shutdown failed', { stack: error.stack });
    process.exit(1);
  });
});
