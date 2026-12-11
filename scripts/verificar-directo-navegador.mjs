import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { inflateSync } from 'node:zlib';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Comprobación funcional D1 sobre build, sin referencias ni archivos de imágenes.
const raiz = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const reserva = createServer();
reserva.listen(0, '127.0.0.1'); await once(reserva, 'listening');
const puerto = reserva.address().port;
await new Promise(resolve => reserva.close(resolve));
const base = `http://127.0.0.1:${puerto}`;
const password = 'prueba-local-directo-d1';
const servidor = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(puerto)], {
  env: { ...process.env, ESTUDIO_PASSWORD: password }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
});
let salida = '';
servidor.stdout.on('data', datos => { salida += datos; });
servidor.stderr.on('data', datos => { salida += datos; });
let navegador;
try {
  let listo = false;
  for (let intento = 0; intento < 100; intento++) {
    try { if ((await fetch(`${base}/directo/overlay`)).ok) { listo = true; break; } } catch { /* Espera de arranque. */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  assert.ok(listo, salida);
  for (const ruta of ['/directo/panel', '/directo/overlay/privado', '/']) {
    const respuesta = await fetch(base + ruta, { redirect: 'manual' });
    assert.equal(respuesta.status, 307, ruta);
    assert.equal(new URL(respuesta.headers.get('location'), base).pathname, '/acceso');
  }
  assert.equal((await fetch(`${base}/images/institucional/escudo.webp`)).status, 200);
  navegador = await chromium.launch({ channel: 'chrome', headless: true });
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 1080 } });
  const errores = [];
  contexto.on('page', pagina => {
    pagina.on('pageerror', error => { errores.push(String(error)); console.error('Error de página:', String(error)); });
    pagina.on('console', mensaje => { if (mensaje.type() === 'error') errores.push(mensaje.text()); });
  });
  const overlay = await contexto.newPage();
  await overlay.goto(`${base}/directo/overlay`);
  const escena = overlay.getByRole('main');
  assert.deepEqual(await escena.evaluate(e => [e.clientWidth, e.clientHeight]), [1920, 1080]);
  assert.deepEqual(await overlay.evaluate(() => [document.documentElement, document.body].map(e => getComputedStyle(e).backgroundColor)), ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
  // El alfa del primer píxel debe ser cero incluso en la imagen compuesta por Chromium.
  const png = await overlay.screenshot({ omitBackground: true });
  const bloques = [];
  assert.equal(png[25], 6, 'PNG RGBA');
  for (let pos = 8; pos < png.length;) {
    const largo = png.readUInt32BE(pos), tipo = png.toString('ascii', pos + 4, pos + 8);
    if (tipo === 'IDAT') bloques.push(png.subarray(pos + 8, pos + 8 + largo));
    pos += largo + 12;
  }
  assert.equal(inflateSync(Buffer.concat(bloques))[4], 0, 'Alfa del fondo transparente');

  const acceso = await contexto.request.post(`${base}/api/acceso`, { headers: { Origin: base }, data: { password } });
  assert.equal(acceso.status(), 200);
  const valorCookie = acceso.headers()['set-cookie'].match(/estudio_sesion=([^;]+)/)[1];
  await contexto.addCookies([{ name: 'estudio_sesion', value: valorCookie, url: base, httpOnly: true, sameSite: 'Lax' }]);
  const panel = await contexto.newPage();
  await panel.setViewportSize({ width: 380, height: 1000 });
  await panel.goto(`${base}/directo/panel`);
  await panel.getByText('● overlay conectado', { exact: true }).waitFor();
  assert.ok(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await panel.getByLabel('Nombre', { exact: true }).fill('Prueba D1');
  await panel.getByLabel('Cargo (opcional)', { exact: true }).fill('Control de emisión');
  await panel.getByRole('button', { name: 'Lanzar rótulo 1' }).click();
  await overlay.getByText('Prueba D1', { exact: true }).waitFor();
  await overlay.locator('[data-phase="visible"]').waitFor({ state: 'attached', timeout: 5000 }).catch(async error => {
    console.error(await overlay.locator('main').innerHTML());
    throw error;
  });
  await panel.getByText(/En antena: Prueba D1/).waitFor();
  await panel.getByLabel('Nombre', { exact: true }).focus();
  await panel.keyboard.press('Escape');
  assert.equal(await overlay.locator('[data-phase="visible"]').count(), 1, 'Esc ignorada al editar');
  await panel.getByRole('button', { name: 'OCULTAR', exact: true }).click();
  await overlay.getByText('Prueba D1', { exact: true }).waitFor({ state: 'detached' });
  await panel.getByLabel('Ocultar solo').fill('1');
  await panel.locator('h1').click();
  await panel.keyboard.press('1');
  await overlay.getByText('Prueba D1', { exact: true }).waitFor();
  await overlay.getByText('Prueba D1', { exact: true }).waitFor({ state: 'detached' });
  await panel.getByRole('tab', { name: 'Créditos' }).click();
  await panel.getByText('disponible en D2', { exact: true }).waitFor();
  await panel.getByRole('tab', { name: 'Mosca' }).click();
  await panel.getByRole('switch', { name: 'Mostrar mosca' }).check();
  await overlay.getByText('La Cena TV', { exact: true }).waitFor();
  await panel.getByRole('tab', { name: 'Estilo', exact: true }).click();
  await panel.getByLabel(/^Fondo/).selectOption('burgundy-darker');
  await overlay.waitForFunction(() => JSON.parse(localStorage.getItem('sagrada-cena-directo-estilo-v1')).background === 'burgundy-darker');
  await overlay.reload();
  await overlay.getByText('La Cena TV', { exact: true }).waitFor();
  await panel.getByRole('button', { name: 'Ocultar todo', exact: true }).click();
  await overlay.getByText('La Cena TV', { exact: true }).waitFor({ state: 'detached' });
  for (const demo of ['1', 'banda']) {
    await overlay.goto(`${base}/directo/overlay?demo=${demo}`);
    await overlay.getByText('Demostración de rótulo · OBS', { exact: true }).waitFor();
  }
  await overlay.close();
  await panel.getByText('● overlay desconectado', { exact: true }).waitFor({ timeout: 10000 });
  assert.deepEqual(errores, []);
  console.log('Navegador D1 correcto: proxy con contraseña, alfa real, 1920×1080, dock 380 px, conexión, antena, teclado, autoocultado, mosca, estilo, hello al recargar, demos y desconexión; sin errores de ejecución.');
} finally {
  await navegador?.close();
  servidor.kill();
}
