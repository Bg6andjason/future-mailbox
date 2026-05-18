const { Router } = require('express');

const usersController = require('../controllers/users.controller');

const router = Router();

router.post('/', usersController.create);
router.get('/:id', usersController.findById);

module.exports = router;
