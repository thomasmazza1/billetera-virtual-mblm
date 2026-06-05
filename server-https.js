require('dotenv').config();
const https = require('https');
const fs = require('fs');
const app = require('./src/app');

const opciones = {
    key: fs.readFileSync('./certs/cert.key'),
    cert: fs.readFileSync('./certs/cert.crt')
};

const PORT = process.env.HTTPS_PORT || 3443;

https.createServer(opciones, app).listen(PORT, () => {
    console.log(`✅ Servidor HTTPS corriendo en https://localhost:${PORT}`);
});