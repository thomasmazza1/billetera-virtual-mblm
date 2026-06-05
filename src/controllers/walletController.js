const pool = require('../config/db');

// Mutex simple para control de concurrencia (bonus)
const transferLocks = new Map();

const obtenerSaldo = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT saldo FROM usuarios WHERE id = ?',
            [req.usuario.id]
        );
        res.json({ saldo: rows[0].saldo });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener saldo' });
    }
};

const transferir = async (req, res) => {
    const { destinatario_email, monto } = req.body;
    const emisor_id = req.usuario.id;

    // Validaciones del servidor
    if (!destinatario_email || !monto) {
        return res.status(400).json({ error: 'Destinatario y monto son requeridos' });
    }

    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
        return res.status(400).json({ error: 'El monto debe ser un número positivo' });
    }

    // Control de concurrencia: lock por usuario emisor
    if (transferLocks.get(emisor_id)) {
        return res.status(429).json({ error: 'Transferencia en proceso, esperá un momento' });
    }
    transferLocks.set(emisor_id, true);

    let connection;
    try {
        // Buscar destinatario con prepared statement
        const [destinatarios] = await pool.execute(
            'SELECT id, username FROM usuarios WHERE email = ?',
            [destinatario_email]
        );

        if (destinatarios.length === 0) {
            return res.status(404).json({ error: 'Destinatario no encontrado' });
        }

        const receptor = destinatarios[0];

        // Validar que no se transfiera a sí mismo
        if (receptor.id === emisor_id) {
            return res.status(400).json({ error: 'No podés transferirte a vos mismo' });
        }

        // Obtener conexión dedicada para la transacción atómica
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Verificar saldo con FOR UPDATE (bloquea la fila durante la transacción)
        const [emisorRows] = await connection.execute(
            'SELECT saldo FROM usuarios WHERE id = ? FOR UPDATE',
            [emisor_id]
        );

        const saldoActual = parseFloat(emisorRows[0].saldo);
        if (saldoActual < montoNum) {
            await connection.rollback();
            return res.status(400).json({ error: 'Saldo insuficiente' });
        }

        // Descontar al emisor
        await connection.execute(
            'UPDATE usuarios SET saldo = saldo - ? WHERE id = ?',
            [montoNum, emisor_id]
        );

        // Acreditar al receptor
        await connection.execute(
            'UPDATE usuarios SET saldo = saldo + ? WHERE id = ?',
            [montoNum, receptor.id]
        );

        // Registrar en historial (inmutable: solo INSERT)
        await connection.execute(
            'INSERT INTO transferencias (emisor_id, receptor_id, monto) VALUES (?, ?, ?)',
            [emisor_id, receptor.id, montoNum]
        );

        await connection.commit();

        res.json({ mensaje: `Transferencia de ${montoNum} créditos a ${receptor.username} realizada con éxito` });

    } catch (error) {
        if (connection) await connection.rollback();
        res.status(500).json({ error: 'Error en la transferencia' });
    } finally {
        if (connection) connection.release();
        transferLocks.delete(emisor_id);
    }
};

const obtenerHistorial = async (req, res) => {
    try {
        // Aislamiento por usuario: solo ve SUS transferencias
        const [rows] = await pool.execute(
            `SELECT 
                t.id,
                t.monto,
                t.fecha,
                CASE WHEN t.emisor_id = ? THEN 'enviada' ELSE 'recibida' END AS tipo,
                CASE WHEN t.emisor_id = ? THEN u2.username ELSE u1.username END AS contraparte
            FROM transferencias t
            JOIN usuarios u1 ON t.emisor_id = u1.id
            JOIN usuarios u2 ON t.receptor_id = u2.id
            WHERE t.emisor_id = ? OR t.receptor_id = ?
            ORDER BY t.fecha DESC`,
            [req.usuario.id, req.usuario.id, req.usuario.id, req.usuario.id]
        );
        res.json({ historial: rows });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener historial' });
    }
};

module.exports = { obtenerSaldo, transferir, obtenerHistorial };