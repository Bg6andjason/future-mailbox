const usersModel = require('../models/users.model');
const AppError = require('../errors/app-error');

function normalizeUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

async function createUser(payload) {
  const name = payload?.name?.trim();
  const email = payload?.email?.trim().toLowerCase();
  const passwordHash = payload?.passwordHash || payload?.password_hash;

  if (!name || !email || !passwordHash) {
    throw new AppError('name、email、passwordHash 為必填欄位', 400);
  }

  const existingUser = await usersModel.findByEmail(email);

  if (existingUser) {
    throw new AppError('Email 已被使用', 409);
  }

  const userId = await usersModel.create({
    name,
    email,
    passwordHash,
  });

  return findUserById(userId);
}

async function findUserById(id) {
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AppError('使用者 id 格式不正確', 400);
  }

  const user = await usersModel.findById(userId);

  if (!user) {
    throw new AppError('找不到使用者', 404);
  }

  return normalizeUser(user);
}

module.exports = {
  createUser,
  findUserById,
};
