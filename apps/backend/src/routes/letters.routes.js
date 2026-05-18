const { Router } = require('express');

const lettersController = require('../controllers/letters.controller');
const authenticate = require('../middlewares/authenticate.middleware');

const router = Router();

router.use(authenticate);

router.post('/', lettersController.create);
router.get('/', lettersController.findAll);
router.get('/:id', lettersController.findById);
router.patch('/:id', lettersController.update);
router.delete('/:id', lettersController.cancel);

module.exports = router;
