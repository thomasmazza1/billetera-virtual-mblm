require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

console.log('Iniciando el servidor...');

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
