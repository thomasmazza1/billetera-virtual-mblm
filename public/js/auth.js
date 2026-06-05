const API = `${window.location.origin}/api`;

function cambiarTab(tab, e) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.form-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(`panel-${tab}`).classList.add('active');
    const target = e ? e.target : (window.event ? window.event.target : null);
    if (target) target.classList.add('active');
}

function mostrarMensaje(id, texto, tipo) {
    const el = document.getElementById(id);
    el.textContent = texto;
    el.className = `mensaje ${tipo}`;
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 4000);
}

async function login(e) {
    if (e) e.preventDefault(); // Evita que el formulario recargue la página
    console.log('Intentando iniciar sesión...');

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
        return mostrarMensaje('login-mensaje', 'Completá todos los campos', 'error');
    }

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            return mostrarMensaje('login-mensaje', data.error, 'error');
        }

        // Guardar token y datos de usuario
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        // Redirigir según rol
        if (data.usuario.rol === 'admin') {
            window.location.href = '/admin.html';
        } else {
            window.location.href = '/dashboard.html';
        }

    } catch (error) {
        mostrarMensaje('login-mensaje', 'Error de conexión con el servidor', 'error');
    }
}

async function registro(e) {
    if (e) e.preventDefault(); // Evita que el formulario recargue la página
    console.log('Intentando registrar usuario...');

    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const rol = document.getElementById('reg-rol').value;

    if (!username || !email || !password) {
        return mostrarMensaje('registro-mensaje', 'Completá todos los campos', 'error');
    }

    try {
        const res = await fetch(`${API}/auth/registro`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, rol })
        });

        const data = await res.json();

        if (!res.ok) {
            return mostrarMensaje('registro-mensaje', data.error, 'error');
        }

        mostrarMensaje('registro-mensaje', '¡Cuenta creada! Ya podés iniciar sesión', 'exito');

    } catch (error) {
        mostrarMensaje('registro-mensaje', 'Error de conexión con el servidor', 'error');
    }
}
