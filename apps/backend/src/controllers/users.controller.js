const usersService = require('../services/users.service');
const response = require('../utils/response');

async function create(req, res, next) {
  try {
    const user = await usersService.createUser(req.body);

    response.created(res, user, '使用者建立成功');
  } catch (error) {
    next(error);
  }
}

async function findById(req, res, next) {
  try {
    const user = await usersService.findUserById(req.params.id);

    response.ok(res, user, '使用者查詢成功');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  create,
  findById,
};
