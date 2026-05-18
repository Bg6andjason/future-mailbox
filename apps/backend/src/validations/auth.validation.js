const { z } = require('zod');

const register = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(100),
    email: z
      .string()
      .trim()
      .email()
      .max(255)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(128),
  }),
});

const login = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email()
      .max(255)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(1).max(128),
  }),
});

module.exports = {
  register,
  login,
};
