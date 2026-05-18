const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const usersModel = require('../models/users.model');
const AppError = require('../errors/app-error');

const SALT_ROUNDS = 12;

function getJwtSecret() {
  return process.env.JWT_SECRET || 'development-only-secret';
}

function getJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN || '7d';
}

function normalizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
    },
    getJwtSecret(),
    {
      expiresIn: getJwtExpiresIn(),
    },
  );
}

function buildAuthResponse(user) {
  return {
    user: normalizeUser(user),
    token: signToken(user),
  };
}

async function register(payload) {
  const name = payload?.name?.trim();
  const email = payload?.email?.trim().toLowerCase();
  const password = payload?.password;

  if (!name || !email || !password) {
    throw new AppError('name、email、password 為必填欄位', 400);
  }

  const existingUser = await usersModel.findByEmail(email);

  if (existingUser) {
    throw new AppError('Email 已被使用', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const userId = await usersModel.create({
    name,
    email,
    passwordHash,
  });
  const user = await usersModel.findById(userId);

  return buildAuthResponse(user);
}

async function login(payload) {
  const email = payload?.email?.trim().toLowerCase();
  const password = payload?.password;

  if (!email || !password) {
    throw new AppError('email、password 為必填欄位', 400);
  }

  const user = await usersModel.findAuthByEmail(email);

  if (!user) {
    throw new AppError('Email 或密碼不正確', 401);
  }

  const passwordMatched = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatched) {
    throw new AppError('Email 或密碼不正確', 401);
  }

  return buildAuthResponse(user);
}

async function getCurrentUser(id) {
  const user = await usersModel.findById(id);

  if (!user) {
    throw new AppError('找不到目前會員', 404);
  }

  return normalizeUser(user);
}

function verifyToken(token) {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    throw new AppError('登入狀態已失效', 401);
  }
}

module.exports = {
  register,
  login,
  getCurrentUser,
  verifyToken,
};
