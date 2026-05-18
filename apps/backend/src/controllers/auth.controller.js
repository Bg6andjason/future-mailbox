const authService = require('../services/auth.service');
const response = require('../utils/response');

async function register(req, res, next) {
  try {
    const auth = await authService.register(req.body);

    response.created(res, auth, '會員註冊成功');
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const auth = await authService.login(req.body);

    response.ok(res, auth, '會員登入成功');
  } catch (error) {
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);

    response.ok(res, user, '目前會員查詢成功');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  me,
};
