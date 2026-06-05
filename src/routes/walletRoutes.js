const express = require('express');
const router = express.Router();
const { obtenerSaldo, transferir, obtenerHistorial } = require('../controllers/walletController');
const { verificarToken } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Rate limiting en transferir: máximo 1 por segundo (bonus)
const transferLimiter = rateLimit({
    windowMs: 1000,
    max: 1,
    message: { error: 'Máximo 1 transferencia por segundo' }
});

router.get('/saldo', verificarToken, obtenerSaldo);
router.post('/transferir', verificarToken, transferLimiter, transferir);
router.get('/historial', verificarToken, obtenerHistorial);

module.exports = router;