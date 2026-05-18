const morgan = require('morgan');

const logger = require('../utils/logger');

const requestLogger = morgan('combined', {
  stream: {
    write(message) {
      logger.info(message.trim());
    },
  },
});

function skipRequestLogger(req, res, next) {
  next();
}

module.exports = process.env.NODE_ENV === 'test' ? skipRequestLogger : requestLogger;
