const express = require('express');

const errorHandler = require('./middlewares/error-handler.middleware');
const notFoundHandler = require('./middlewares/not-found.middleware');
const requestLogger = require('./middlewares/request-logger.middleware');
const securityMiddleware = require('./middlewares/security.middleware');
const apiRoutes = require('./routes');
const healthRoutes = require('./routes/health.routes');

const app = express();

if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number(process.env.TRUST_PROXY));
}

app.use(securityMiddleware);
app.use(requestLogger);
app.use(express.json());

app.use('/api', apiRoutes);
app.use('/health', healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
