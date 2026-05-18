const cron = require('node-cron');

const lettersModel = require('../models/letters.model');
const logger = require('../utils/logger');

const DEFAULT_CRON_EXPRESSION = '*/1 * * * *';

async function deliverDueLetters() {
  const deliveredCount = await lettersModel.markDueAsDelivered();

  if (deliveredCount > 0) {
    logger.info(`Delivered ${deliveredCount} due future letters`);
  }

  return deliveredCount;
}

function startLettersDeliveryJob() {
  const isEnabled = process.env.LETTERS_DELIVERY_JOB_ENABLED !== 'false';

  if (!isEnabled) {
    logger.info('Letters delivery job is disabled');
    return null;
  }

  const cronExpression = process.env.LETTERS_DELIVERY_CRON || DEFAULT_CRON_EXPRESSION;

  if (!cron.validate(cronExpression)) {
    throw new Error('LETTERS_DELIVERY_CRON is invalid');
  }

  return cron.schedule(cronExpression, () => {
    deliverDueLetters().catch((error) => {
      logger.error('Letters delivery job failed', {
        stack: error.stack,
      });
    });
  });
}

module.exports = {
  deliverDueLetters,
  startLettersDeliveryJob,
};
