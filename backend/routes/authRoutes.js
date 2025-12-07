const express = require('express');
const router = express.Router();
const { register, login, refreshToken, logout, generateQRToken, checkQRStatus, verifyQRToken } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

// QR login endpoints
router.get('/qr/generate', generateQRToken);     // Web requests new QR token
router.get('/qr/status', checkQRStatus);        // Web polls status
router.post('/qr/verify', verifyQRToken);       // Mobile verifies token

module.exports = router;
