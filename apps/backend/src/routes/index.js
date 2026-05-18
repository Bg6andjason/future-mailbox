const { Router } = require('express');

const authRoutes = require('./auth.routes');
const healthRoutes = require('./health.routes');
const usersRoutes = require('./users.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/health', healthRoutes);
router.use('/users', usersRoutes);

module.exports = router;
