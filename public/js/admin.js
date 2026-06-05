const API = `${window.location.origin}/api`;

const token = localStorage.getItem('token');
const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

// Redirigir si no es admin
if (!token || usuario.rol !== 'admin') window.location.href = '/';

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = '/';
}

function mostrarMensaje(id, texto, tipo) {
    const el = document.getElementById(id);
    el.textContent = texto;
    el.className = `mensaje ${tipo}`;
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 4000);
}

async function cargarUsuarios() {
    try {
        const res = await fetch(`${API}/admin/usuarios`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (!res.ok) {
            window.location.href = '/';
            return;
        }

        // Poblar select de top-up
        const select = document.getElementById('topup-usuario');
        select.innerHTML = data.usuarios
            .filter(u => u.rol !== 'admin')
            .map(u => `<option value="${u.id}">${u.username} (${u.email})</option>`)
            .join('');

        // Estadísticas
        const totalCreditos = data.usuarios.reduce((acc, u) => acc + parseFloat(u.saldo), 0);
        document.getElementById('stat-usuarios').textContent = data.usuarios.length;
        document.getElementById('stat-creditos').textContent =
            totalCreditos.toLocaleString('es-AR');

        // Tabla de usuarios
        document.getElementById('tabla-usuarios').innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Usuario</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Saldo</th>
                        <th>Registrado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.usuarios.map(u => `
                        <tr>
                            <td>#${u.id}</td>
                            <td>${u.username}</td>
                            <td>${u.email}</td>
                            <td><span class="badge ${u.rol}">${u.rol}</span></td>
                            <td>${parseFloat(u.saldo).toLocaleString('es-AR')}</td>
                            <td>${new Date(u.creado_en).toLocaleDateString('es-AR')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>`;

    } catch (e) {
        console.error(e);
    }
}

async function cargarHistorialCompleto() {
    try {
        const res = await fetch(`${API}/admin/historial`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        document.getElementById('stat-transferencias').textContent = data.historial.length;

        if (!data.historial.length) {
            document.getElementById('tabla-historial').innerHTML =
                '<p class="empty">No hay transferencias registradas</p>';
            return;
        }

        document.getElementById('tabla-historial').innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Emisor</th>
                        <th>Receptor</th>
                        <th>Monto</th>
                        <th>Fecha</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.historial.map(t => `
                        <tr>
                            <td>#${t.id}</td>
                            <td>${t.emisor}</td>
                            <td>${t.receptor}</td>
                            <td>${parseFloat(t.monto).toLocaleString('es-AR')}</td>
                            <td>${new Date(t.fecha).toLocaleString('es-AR')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>`;
    } catch (e) {
        console.error(e);
    }
}

async function agregarCreditos() {
    const usuario_id = document.getElementById('topup-usuario').value;
    const monto = document.getElementById('topup-monto').value;

    if (!monto) {
        return mostrarMensaje('topup-mensaje', 'Ingresá un monto', 'error');
    }

    try {
        const res = await fetch(`${API}/admin/topup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ usuario_id: parseInt(usuario_id), monto: parseFloat(monto) })
        });

        const data = await res.json();

        if (!res.ok) {
            return mostrarMensaje('topup-mensaje', data.error, 'error');
        }

        mostrarMensaje('topup-mensaje', data.mensaje, 'exito');
        document.getElementById('topup-monto').value = '';
        cargarUsuarios();

    } catch (error) {
        mostrarMensaje('topup-mensaje', 'Error de conexión', 'error');
    }
}

// Inicializar
cargarUsuarios();
cargarHistorialCompleto();
