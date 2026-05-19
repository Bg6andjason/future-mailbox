const asyncHandler = require('../middlewares/async-handler.middleware');
const lettersService = require('../services/letters.service');
const response = require('../utils/response');

const create = asyncHandler(async (req, res) => {
  const letter = await lettersService.createLetter(req.user.id, req.body);

  response.created(res, letter, '未來信件建立成功');
});

const findAll = asyncHandler(async (req, res) => {
  const letters = await lettersService.findLetters(req.user.id);

  response.ok(res, letters, '未來信件列表查詢成功');
});

const findById = asyncHandler(async (req, res) => {
  const letter = await lettersService.findLetterById(req.user.id, req.params.id);

  response.ok(res, letter, '未來信件查詢成功');
});

const update = asyncHandler(async (req, res) => {
  const letter = await lettersService.updateLetter(req.user.id, req.params.id, req.body);

  response.ok(res, letter, '未來信件更新成功');
});

const cancel = asyncHandler(async (req, res) => {
  const letter = await lettersService.cancelLetter(req.user.id, req.params.id);

  response.ok(res, letter, '未來信件取消成功');
});

module.exports = {
  create,
  findAll,
  findById,
  update,
  cancel,
};
