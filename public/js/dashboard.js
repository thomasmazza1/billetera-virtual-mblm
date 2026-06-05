const API = `${window.location.origin}/api`;

const token = localStorage.getItem('token');
const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

// Redirigir si no hay sesión
if (!token) window.location.href = '/';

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

async function cargarSaldo() {
    try {
        const res = await fetch(`${API}/wallet/saldo`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
            document.getElementById('saldo-monto').textContent =
                parseFloat(data.saldo).toLocaleString('es-AR');
        }
    } catch (e) {
        document.getElementById('saldo-monto').textContent = 'Error';
    }
}

async function cargarHistorial() {
    try {
        const res = await fetch(`${API}/wallet/historial`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        const lista = document.getElementById('historial-lista');

        if (!res.ok || !data.historial.length) {
            lista.innerHTML = '<p class="empty">No tenés transferencias aún</p>';
            return;
        }

        lista.innerHTML = data.historial.map(t => `
            <div class="transferencia-item">
                <div class="t-info">
                    <p>${t.tipo === 'enviada' ? '↑ Enviada a' : '↓ Recibida de'} <strong>${t.contraparte}</strong></p>
                    <span>${new Date(t.fecha).toLocaleString('es-AR')}</span>
                </div>
                <div class="t-monto ${t.tipo}">
                    ${t.tipo === 'enviada' ? '-' : '+'}${parseFloat(t.monto).toLocaleString('es-AR')}
                </div>
            </div>
        `).join('');
    } catch (e) {
        document.getElementById('historial-lista').innerHTML =
            '<p class="empty">Error al cargar historial</p>';
    }
}

async function transferir() {
    const destEmail = document.getElementById('dest-email').value.trim();
    const monto = document.getElementById('monto').value;

    if (!destEmail || !monto) {
        return mostrarMensaje('transfer-mensaje', 'Completá todos los campos', 'error');
    }

    try {
        const res = await fetch(`${API}/wallet/transferir`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ destinatario_email: destEmail, monto: parseFloat(monto) })
        });

        const data = await res.json();

        if (!res.ok) {
            return mostrarMensaje('transfer-mensaje', data.error, 'error');
        }

        mostrarMensaje('transfer-mensaje', data.mensaje, 'exito');
        document.getElementById('dest-email').value = '';
        document.getElementById('monto').value = '';

        // Actualizar saldo e historial automáticamente
        cargarSaldo();
        cargarHistorial();

    } catch (error) {
        mostrarMensaje('transfer-mensaje', 'Error de conexión', 'error');
    }
}

// Inicializar página
document.getElementById('nav-username').textContent = usuario.username || 'Usuario';
document.getElementById('info-username').textContent = usuario.username || '-';
document.getElementById('info-email').textContent = usuario.email || '-';
document.getElementById('info-rol').textContent = usuario.rol || '-';

cargarSaldo();
cargarHistorial();
