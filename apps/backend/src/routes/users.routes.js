const { Router } = require('express');

const usersController = require('../controllers/users.controller');
const validate = require('../middlewares/validate.middleware');
const usersValidation = require('../validations/users.validation');

const router = Router();

router.post('/', validate(usersValidation.createUser), usersController.create);
router.get('/:id', validate(usersValidation.userId), usersController.findById);

module.exports = router;
