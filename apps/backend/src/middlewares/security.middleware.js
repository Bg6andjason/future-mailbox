const cors = require('cors');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

function parseOrigins(value) {
  if (!value) {
    return '*';
  }

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const securityMiddleware = [
  helmet(),
  cors({
    origin: parseOrigins(process.env.CORS_ORIGIN),
    credentials: true,
  }),
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    limit: Number(process.env.RATE_LIMIT_MAX || 100),
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: '請求過於頻繁，請稍後再試',
      errors: null,
    },
  }),
];

module.exports = securityMiddleware;
