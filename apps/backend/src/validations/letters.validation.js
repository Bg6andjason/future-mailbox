const { z } = require('zod');

const { positiveId } = require('./common.validation');

const createLetter = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(150),
    content: z.string().trim().min(1),
    deliverAt: z.string().datetime({ offset: true }),
  }),
});

const updateLetter = z.object({
  params: z.object({
    id: positiveId,
  }),
  body: z
    .object({
      title: z.string().trim().min(1).max(150).optional(),
      content: z.string().trim().min(1).optional(),
      deliverAt: z.string().datetime({ offset: true }).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: '至少需要提供一個可更新欄位',
    }),
});

const letterId = z.object({
  params: z.object({
    id: positiveId,
  }),
});

module.exports = {
  createLetter,
  updateLetter,
  letterId,
};
