const express = require('express');
const router = express.Router();

const authRoutes = require('./v1/auth.routes');
const taskRoutes = require('./v1/task.routes');
const adminRoutes = require('./v1/admin.routes');

router.use('/v1/auth', authRoutes);
router.use('/v1/tasks', taskRoutes);
router.use('/v1/admin', adminRoutes);

module.exports = router;
