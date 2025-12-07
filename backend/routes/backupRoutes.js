// backend/routes/backupRoutes.js
const express = require('express');
const router = express.Router();
const { exportBackup, importBackup } = require('../controllers/backupController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/export', verifyToken, exportBackup);
router.post('/import', verifyToken, importBackup);

module.exports = router;

