const asyncHandler = require('../middlewares/async-handler.middleware');
const authService = require('../services/auth.service');
const response = require('../utils/response');

const register = asyncHandler(async (req, res) => {
  const auth = await authService.register(req.body);

  response.created(res, auth, '會員註冊成功');
});

const login = asyncHandler(async (req, res) => {
  const auth = await authService.login(req.body);

  response.ok(res, auth, '會員登入成功');
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  response.ok(res, user, '目前會員查詢成功');
});

module.exports = {
  register,
  login,
  me,
};
