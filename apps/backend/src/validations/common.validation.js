const { z } = require('zod');

const positiveId = z.coerce.number().int().positive();

module.exports = {
  positiveId,
};
