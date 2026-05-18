const { Router } = require('express');

const lettersController = require('../controllers/letters.controller');
const authenticate = require('../middlewares/authenticate.middleware');
const validate = require('../middlewares/validate.middleware');
const lettersValidation = require('../validations/letters.validation');

const router = Router();

router.use(authenticate);

router.post('/', validate(lettersValidation.createLetter), lettersController.create);
router.get('/', lettersController.findAll);
router.get('/:id', validate(lettersValidation.letterId), lettersController.findById);
router.patch('/:id', validate(lettersValidation.updateLetter), lettersController.update);
router.delete('/:id', validate(lettersValidation.letterId), lettersController.cancel);

module.exports = router;
