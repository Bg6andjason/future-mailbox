require('dotenv').config();

const app = require('./app');
const { pool } = require('./config/database');
const { startLettersDeliveryJob } = require('./jobs/letters-delivery.job');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

let lettersDeliveryJob = null;

const server = app.listen(PORT, () => {
  logger.info(`Backend server is running on port ${PORT}`);
  lettersDeliveryJob = startLettersDeliveryJob();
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
