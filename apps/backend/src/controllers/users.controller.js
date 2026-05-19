const asyncHandler = require('../middlewares/async-handler.middleware');
const usersService = require('../services/users.service');
const response = require('../utils/response');

const create = asyncHandler(async (req, res) => {
  const user = await usersService.createUser(req.body);

  response.created(res, user, '使用者建立成功');
});

const findById = asyncHandler(async (req, res) => {
  const user = await usersService.findUserById(req.params.id);

  response.ok(res, user, '使用者查詢成功');
});

module.exports = {
  create,
  findById,
};
