# 💸 Billetera Virtual Segura

**Escuela Técnica N° 20 — Procesamiento de la Información**  
**Profesor:** Fernandez Bogarin, Nicolas Nahuel  
**Actividad:** 14 — Mini Billetera Virtual Segura

---

## 📋 Descripción

Aplicación web de billetera virtual que permite a los usuarios registrarse,
iniciar sesión, consultar su saldo y transferir créditos entre sí.
Incluye panel de administración y todas las protecciones de seguridad requeridas.

**Stack:** Node.js + Express + MySQL + HTML/CSS/JS vanilla

---

## 🚀 Cómo levantar la aplicación

### Requisitos previos
- Node.js (versión LTS)
- MySQL Server
- Git

### Pasos

**1. Clonar el repositorio**
```bash
git clone <url-del-repo>
cd billetera-virtual
```

**2. Instalar dependencias**
```bash
npm install
```

**3. Configurar variables de entorno**

Crear un archivo `.env` en la raíz con este contenido:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=billetera_virtual
JWT_SECRET=clave_secreta_larga_y_segura
JWT_EXPIRES_IN=8h
```

**4. Crear la base de datos**

Abrir MySQL Workbench, conectarse y ejecutar el archivo `schema.sql`.

**5. Iniciar el servidor**
```bash
npm run dev
```

**6. Abrir en el navegador**

http://localhost:3000

### Para correr con HTTPS (bonus)
```bash
npm run https
```
Luego abrir `https://localhost:3000`

---

## ✅ Checklist de las 10 protecciones implementadas

### 1. 🔐 Contraseñas hasheadas con BCrypt
**Implementación:** `src/controllers/authController.js`  
Las contraseñas nunca se almacenan en texto plano. Se usa bcryptjs con
costo 12, lo que significa que el algoritmo realiza 2^12 iteraciones
de hashing, haciendo los ataques de fuerza bruta extremadamente lentos.

```javascript
const password_hash = await bcrypt.hash(password, 12);
```

**Cómo se probó:** Registrar un usuario y verificar en MySQL Workbench
que la columna `password_hash` contiene una cadena como
`$2a$12$...` y nunca la contraseña original.

---

### 2. 🛡️ Queries con parámetros (PreparedStatements)
**Implementación:** Todos los controllers  
Cero concatenación de strings en queries SQL. Todos los valores
del usuario se pasan como parámetros con `?`, lo que previene
inyección SQL.

```javascript
await pool.execute('SELECT * FROM usuarios WHERE email = ?', [email]);
```

**Cómo se probó:** Intentar ingresar `' OR '1'='1` como email
en el login. El sistema lo trata como texto literal y devuelve
"Credenciales inválidas" en lugar de dar acceso.

---

### 3. 🎫 Autenticación con JWT
**Implementación:** `src/controllers/authController.js` y `src/middleware/auth.js`  
El login devuelve un token JWT firmado con una clave secreta del `.env`.
Cada request a endpoints protegidos debe incluir el token en el header
`Authorization: Bearer <token>`. Si el token es inválido o expiró,
el acceso es denegado.

```javascript
const token = jwt.sign(
    { id: usuario.id, username: usuario.username, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
);
```

**Cómo se probó:** Hacer un request a `/api/wallet/saldo` sin token.
El servidor responde con `401 - Acceso denegado: token requerido`.

---

### 4. ✔️ Validación de inputs en el servidor
**Implementación:** `src/controllers/authController.js` y `src/controllers/walletController.js`  
Toda validación ocurre en el backend, no solo en el frontend.
Se valida formato de email, longitud mínima de contraseña,
que el monto sea numérico y positivo, y que el destinatario exista.

```javascript
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Formato de email inválido' });
}
if (password.length < 8) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
}
```

**Cómo se probó:** Enviar requests con Postman con campos vacíos,
email sin formato válido y montos negativos. Todos son rechazados
con mensajes descriptivos.

---

### 5. 👮 Autorización por rol
**Implementación:** `src/middleware/roles.js` y `src/routes/adminRoutes.js`  
Los endpoints del panel admin (`/api/admin/*`) requieren dos
middlewares encadenados: primero verificación de token válido,
luego verificación de rol admin. Un usuario común recibe `403`
aunque tenga un token válido.

```javascript
router.get('/usuarios', verificarToken, soloAdmin, listarUsuarios);
```

**Cómo se probó:** Iniciar sesión como usuario común y hacer un
request a `/api/admin/usuarios` con su token. El servidor responde
`403 - Acceso denegado: se requiere rol admin`.

---

### 6. 🔒 Aislamiento por usuario
**Implementación:** `src/controllers/walletController.js`  
El historial y el saldo se consultan usando el ID del usuario
extraído del token JWT, nunca de un parámetro de la URL.
Un usuario no puede ver los datos de otro aunque manipule la URL.

```javascript
WHERE t.emisor_id = ? OR t.receptor_id = ?
[req.usuario.id, req.usuario.id]
```

**Cómo se probó:** Intentar acceder a `/api/wallet/historial`
con el token de Ana. Solo aparecen las transferencias de Ana,
nunca las de Bruno.

---

### 7. ⚛️ Transacciones atómicas
**Implementación:** `src/controllers/walletController.js`  
Cada transferencia usa `BEGIN / COMMIT / ROLLBACK`. Si falla
cualquier paso (descuento al emisor, acreditación al receptor
o registro en historial), toda la operación se revierte.
Además se usa `SELECT ... FOR UPDATE` para bloquear la fila
durante la transacción y evitar condiciones de carrera.

```javascript
await connection.beginTransaction();
// ... operaciones ...
await connection.commit();
// Si algo falla:
await connection.rollback();
```

**Cómo se probó:** El script `test-concurrencia.js` dispara
10 transferencias simultáneas. El saldo final siempre es
consistente, sin duplicaciones ni pérdidas de créditos.

---

### 8. 🌐 CORS configurado correctamente
**Implementación:** `src/app.js`  
No se usa el wildcard `*`. Solo se permiten requests desde
los orígenes explícitamente listados.

```javascript
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'https://localhost:3000',
        'https://127.0.0.1:3000'
    ],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**Cómo se probó:** Intentar hacer un request desde un origen
no listado (por ejemplo, `http://localhost:5500`). El navegador
bloquea el request con error de CORS.

---

### 9. 🔑 Variables sensibles en .env
**Implementación:** Archivo `.env` + `.gitignore`  
La clave JWT y la contraseña de la base de datos están en
variables de entorno, nunca hardcodeadas en el código.
El `.gitignore` asegura que el `.env` jamás se suba a GitHub.

.gitignore
node_modules/
.env
*.log
certs/

**Cómo se probó:** Verificar en GitHub que el archivo `.env`
no aparece en el repositorio. Auditoría con gitleaks
confirmó `leaks found: 0`.

---

### 10. 📄 .gitignore correcto + README
**Implementación:** Archivos `.gitignore` y `README.md`  
El `.gitignore` excluye `node_modules/`, `.env`, logs y
certificados SSL. El README explica cada protección
implementada con ejemplos de código y cómo se probó.

---

## 🎁 Bonus implementados

### +3 Test de concurrencia
Script `test-concurrencia.js` que dispara 10 transferencias
en paralelo con `Promise.all`. El mecanismo de `FOR UPDATE`
en la query SQL bloquea la fila durante cada transacción,
garantizando que el saldo no se corrompa.

```bash
node test-concurrencia.js
```

### +2 Rate limiting
Implementado con `express-rate-limit`:
- `/api/auth/login`: máximo 5 intentos cada 15 minutos
- `/api/wallet/transferir`: máximo 1 transferencia por segundo

### +2 HTTPS en localhost
Certificado generado con `mkcert`. Correr con:
```bash
npm run https
```

### +1 Auditoría con gitleaks
```bash
.\gitleaks.exe detect --source . --report-path reporte-gitleaks.json
```
Resultado: `leaks found: 0`

---

## 📁 Estructura del proyecto

billetera-virtual/
├── src/
│   ├── config/
│   │   └── db.js                 # Conexión pool a MySQL
│   ├── controllers/
│   │   ├── authController.js     # Registro y login
│   │   ├── walletController.js   # Saldo, transferencias, historial
│   │   └── adminController.js    # Panel de administración
│   ├── middleware/
│   │   ├── auth.js               # Verificación JWT
│   │   └── roles.js              # Control de acceso por rol
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/*
│   │   ├── walletRoutes.js       # /api/wallet/*
│   │   └── adminRoutes.js        # /api/admin/*
│   └── app.js                    # Configuración Express
├── public/
│   ├── index.html                # Login y registro
│   ├── dashboard.html            # Panel usuario
│   ├── admin.html                # Panel admin
│   └── js/
│       ├── auth.js
│       ├── dashboard.js
│       └── admin.js
├── certs/                        # Certificados HTTPS (en .gitignore)
├── .env                          # Variables de entorno (en .gitignore)
├── .gitignore
├── schema.sql                    # Estructura de la base de datos
├── server.js                     # Entrada HTTP
├── server-https.js               # Entrada HTTPS (bonus)
├── test-concurrencia.js          # Script bonus concurrencia
└── README.md

---

## 🧪 Reglas de negocio — Pruebas

| Escenario | Resultado esperado | Verificado |
|---|---|---|
| Transferencia monto negativo | Rechazada con error | ✅ |
| Transferencia monto cero | Rechazada con error | ✅ |
| Transferirse a uno mismo | Rechazada con error | ✅ |
| Transferencia con saldo insuficiente | Rechazada, saldo no cambia | ✅ |
| Transferencia exitosa | Saldo emisor baja, receptor sube | ✅ |
| Historial de otro usuario | No accesible | ✅ |
| Usuario común accede a admin | Bloqueado con 403 | ✅ |
| Login con credenciales incorrectas | Error genérico sin revelar cuál campo falló | ✅ |
| 10 transferencias simultáneas | Saldo final consistente | ✅ |
| Más de 5 intentos de login | Bloqueado 15 minutos | ✅ |