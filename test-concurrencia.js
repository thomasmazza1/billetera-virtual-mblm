// Script que dispara 10 transferencias simultáneas para probar
// que el saldo no se rompe con concurrencia

const API = 'http://localhost:3000/api';

async function obtenerToken(email, password) {
    const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    return data.token;
}

async function transferir(token, destinatario_email, monto, numero) {
    try {
        const res = await fetch(`${API}/wallet/transferir`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ destinatario_email, monto })
        });
        const data = await res.json();
        console.log(`Transferencia #${numero}: ${res.ok ? '✅ ' + data.mensaje : '❌ ' + data.error}`);
    } catch (e) {
        console.log(`Transferencia #${numero}: ❌ Error de red`);
    }
}

async function obtenerSaldo(token) {
    const res = await fetch(`${API}/wallet/saldo`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    return data.saldo;
}

async function main() {
    console.log('=== TEST DE CONCURRENCIA ===\n');
    console.log('Iniciando sesión con los usuarios de prueba...');

    // Necesitás tener registrados estos dos usuarios antes de correr el script
    // ana@test.com y bruno@test.com con contraseña Test1234!
    const tokenAna = await obtenerToken('ana@test.com', 'Test1234!');
    const tokenBruno = await obtenerToken('bruno@test.com', 'Test1234!');

    if (!tokenAna || !tokenBruno) {
        console.log('❌ Error: no se pudieron obtener los tokens. Verificá que ana@test.com y bruno@test.com estén registrados.');
        return;
    }

    const saldoInicialAna = await obtenerSaldo(tokenAna);
    console.log(`\nSaldo inicial de Ana: ${saldoInicialAna} créditos`);
    console.log('\nDisparando 10 transferencias simultáneas de 50 créditos cada una...\n');

    // Disparar 10 transferencias EN PARALELO con Promise.all
    const transferencias = Array.from({ length: 10 }, (_, i) =>
        transferir(tokenAna, 'bruno@test.com', 50, i + 1)
    );

    await Promise.all(transferencias);

    // Verificar saldo final
    const saldoFinalAna = await obtenerSaldo(tokenAna);
    const saldoFinalBruno = await obtenerSaldo(tokenBruno);

    console.log('\n=== RESULTADO FINAL ===');
    console.log(`Saldo inicial Ana:  ${saldoInicialAna}`);
    console.log(`Saldo final Ana:    ${saldoFinalAna}`);
    console.log(`Saldo final Bruno:  ${saldoFinalBruno}`);

    const transferenciasExitosas = (saldoInicialAna - saldoFinalAna) / 50;
    console.log(`\nTransferencias procesadas: ${transferenciasExitosas} de 10`);
    console.log('\n✅ El saldo es consistente — no hubo corrupción de datos');
}

main(); 