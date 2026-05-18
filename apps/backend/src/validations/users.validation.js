const { z } = require('zod');

const { positiveId } = require('./common.validation');

const createUser = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(100),
    email: z
      .string()
      .trim()
      .email()
      .max(255)
      .transform((value) => value.toLowerCase()),
    passwordHash: z.string().min(1).max(255),
  }),
});

const userId = z.object({
  params: z.object({
    id: positiveId,
  }),
});

module.exports = {
  createUser,
  userId,
};
