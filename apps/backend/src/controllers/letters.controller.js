const lettersService = require('../services/letters.service');
const response = require('../utils/response');

async function create(req, res, next) {
  try {
    const letter = await lettersService.createLetter(req.user.id, req.body);

    response.created(res, letter, '未來信件建立成功');
  } catch (error) {
    next(error);
  }
}

async function findAll(req, res, next) {
  try {
    const letters = await lettersService.findLetters(req.user.id);

    response.ok(res, letters, '未來信件列表查詢成功');
  } catch (error) {
    next(error);
  }
}

async function findById(req, res, next) {
  try {
    const letter = await lettersService.findLetterById(req.user.id, req.params.id);

    response.ok(res, letter, '未來信件查詢成功');
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const letter = await lettersService.updateLetter(req.user.id, req.params.id, req.body);

    response.ok(res, letter, '未來信件更新成功');
  } catch (error) {
    next(error);
  }
}

async function cancel(req, res, next) {
  try {
    const letter = await lettersService.cancelLetter(req.user.id, req.params.id);

    response.ok(res, letter, '未來信件取消成功');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  create,
  findAll,
  findById,
  update,
  cancel,
};
