const express = require('express');
const router = express.Router();
const { registro, login } = require('../controllers/authController');
const rateLimit = require('express-rate-limit');

// Rate limiting en login: máximo 5 intentos cada 15 minutos (bonus)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { error: 'Demasiados intentos de login, esperá 15 minutos' }
});

router.post('/registro', registro);
router.post('/login', loginLimiter, login);

module.exports = router;