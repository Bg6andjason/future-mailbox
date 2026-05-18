const lettersModel = require('../models/letters.model');
const AppError = require('../errors/app-error');

const LETTER_STATUS = {
  PENDING: 'pending',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

function canReadContent(letter) {
  return letter.status === LETTER_STATUS.DELIVERED;
}

function normalizeLetter(letter) {
  return {
    id: letter.id,
    userId: letter.user_id,
    title: letter.title,
    content: canReadContent(letter) ? letter.content : null,
    deliverAt: letter.deliver_at,
    status: letter.status,
    isReadable: canReadContent(letter),
    createdAt: letter.created_at,
    updatedAt: letter.updated_at,
  };
}

function parsePositiveId(id, label) {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError(`${label} 格式不正確`, 400);
  }

  return parsedId;
}

function parseDeliverAt(value) {
  const date = new Date(value);

  if (!value || Number.isNaN(date.getTime())) {
    throw new AppError('deliverAt 格式不正確', 400);
  }

  if (date.getTime() <= Date.now()) {
    throw new AppError('deliverAt 必須晚於目前時間', 400);
  }

  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function validateLetterPayload(payload, { partial = false } = {}) {
  const title = payload?.title?.trim();
  const content = payload?.content?.trim();
  const deliverAt = payload?.deliverAt || payload?.deliver_at;

  if (!partial && (!title || !content || !deliverAt)) {
    throw new AppError('title、content、deliverAt 為必填欄位', 400);
  }

  const normalizedPayload = {};

  if (title !== undefined) {
    if (!title) {
      throw new AppError('title 不可為空', 400);
    }

    normalizedPayload.title = title;
  }

  if (content !== undefined) {
    if (!content) {
      throw new AppError('content 不可為空', 400);
    }

    normalizedPayload.content = content;
  }

  if (deliverAt !== undefined) {
    normalizedPayload.deliverAt = parseDeliverAt(deliverAt);
  }

  return normalizedPayload;
}

async function createLetter(userId, payload) {
  const ownerId = parsePositiveId(userId, '使用者 id');
  const letterPayload = validateLetterPayload(payload);
  const letterId = await lettersModel.create({
    userId: ownerId,
    ...letterPayload,
  });

  return findLetterById(ownerId, letterId);
}

async function findLetters(userId) {
  const ownerId = parsePositiveId(userId, '使用者 id');

  await lettersModel.markDueAsDeliveredByUserId(ownerId);

  const letters = await lettersModel.findAllByUserId(ownerId);

  return letters.map(normalizeLetter);
}

async function findLetterById(userId, id) {
  const ownerId = parsePositiveId(userId, '使用者 id');
  const letterId = parsePositiveId(id, '信件 id');

  await lettersModel.markDueAsDeliveredByUserId(ownerId);

  const letter = await lettersModel.findByIdAndUserId(letterId, ownerId);

  if (!letter) {
    throw new AppError('找不到未來信件', 404);
  }

  return normalizeLetter(letter);
}

async function updateLetter(userId, id, payload) {
  const ownerId = parsePositiveId(userId, '使用者 id');
  const letterId = parsePositiveId(id, '信件 id');

  await lettersModel.markDueAsDeliveredByUserId(ownerId);

  const letterPayload = validateLetterPayload(payload, { partial: true });

  if (Object.keys(letterPayload).length === 0) {
    throw new AppError('至少需要提供一個可更新欄位', 400);
  }

  const affectedRows = await lettersModel.updateByIdAndUserId(letterId, ownerId, letterPayload);

  if (affectedRows === 0) {
    throw new AppError('找不到可更新的未來信件', 404);
  }

  return findLetterById(ownerId, letterId);
}

async function cancelLetter(userId, id) {
  const ownerId = parsePositiveId(userId, '使用者 id');
  const letterId = parsePositiveId(id, '信件 id');

  await lettersModel.markDueAsDeliveredByUserId(ownerId);

  const letter = await findLetterById(ownerId, letterId);
  const affectedRows = await lettersModel.cancelByIdAndUserId(letterId, ownerId);

  if (affectedRows === 0) {
    throw new AppError('找不到可取消的未來信件', 404);
  }

  return {
    ...letter,
    status: LETTER_STATUS.CANCELLED,
    content: null,
    isReadable: false,
  };
}

module.exports = {
  createLetter,
  findLetters,
  findLetterById,
  updateLetter,
  cancelLetter,
};
