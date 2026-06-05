const express = require('express');
const router = express.Router();
const { listarUsuarios, agregarCreditos, historialCompleto } = require('../controllers/adminController');
const { verificarToken } = require('../middleware/auth');
const { soloAdmin } = require('../middleware/roles');

// Todas las rutas admin requieren token válido + rol admin
router.get('/usuarios', verificarToken, soloAdmin, listarUsuarios);
router.post('/topup', verificarToken, soloAdmin, agregarCreditos);
router.get('/historial', verificarToken, soloAdmin, historialCompleto);

module.exports = router;