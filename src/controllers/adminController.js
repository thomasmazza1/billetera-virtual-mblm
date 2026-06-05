const pool = require('../config/db');

const listarUsuarios = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, username, email, rol, saldo, creado_en FROM usuarios ORDER BY creado_en DESC'
        );
        res.json({ usuarios: rows });
    } catch (error) {
        res.status(500).json({ error: 'Error al listar usuarios' });
    }
};

const agregarCreditos = async (req, res) => {
    const { usuario_id, monto } = req.body;

    if (!usuario_id || !monto) {
        return res.status(400).json({ error: 'usuario_id y monto son requeridos' });
    }

    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
        return res.status(400).json({ error: 'El monto debe ser positivo' });
    }

    try {
        const [result] = await pool.execute(
            'UPDATE usuarios SET saldo = saldo + ? WHERE id = ?',
            [montoNum, usuario_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json({ mensaje: `Se agregaron ${montoNum} créditos correctamente` });
    } catch (error) {
        res.status(500).json({ error: 'Error al agregar créditos' });
    }
};

const historialCompleto = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT 
                t.id,
                t.monto,
                t.fecha,
                u1.username AS emisor,
                u2.username AS receptor
            FROM transferencias t
            JOIN usuarios u1 ON t.emisor_id = u1.id
            JOIN usuarios u2 ON t.receptor_id = u2.id
            ORDER BY t.fecha DESC`
        );
        res.json({ historial: rows });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener historial' });
    }
};

module.exports = { listarUsuarios, agregarCreditos, historialCompleto };