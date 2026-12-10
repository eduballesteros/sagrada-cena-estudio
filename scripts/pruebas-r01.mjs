// Pruebas de recursos y cabeceras; fotografías sintéticas solo en TEMP.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit'), destino = path.join(raiz, 'p22-r01');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const resultados = [], errores = [], subidas = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  page.on('pageerror', e => errores.push(String(e)));
  page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method()) && !r.url().includes('/__nextjs')) subidas.push(r.url()); });
  await page.addInitScript(() => {
    window.recursos = { activas: 0, maximas: 0, decodes: 0, bitmaps: 0, urls: 0 };
    const r = window.recursos, urls = new Set();
    const crear = URL.createObjectURL, revocar = URL.revokeObjectURL;
    URL.createObjectURL = function(b) { const u = crear.call(this, b); urls.add(u); r.urls = urls.size; return u; };
    URL.revokeObjectURL = function(u) { urls.delete(u); r.urls = urls.size; return revocar.call(this, u); };
    const bitmap = createImageBitmap, close = ImageBitmap.prototype.close;
    window.createImageBitmap = async function(...args) { r.activas++; r.decodes++; r.maximas = Math.max(r.maximas, r.activas); try { const b = await bitmap(...args); r.bitmaps++; return b; } finally { r.activas--; } };
    ImageBitmap.prototype.close = function() { r.bitmaps--; return close.call(this); };
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function() { const local = this.src.startsWith('blob:'); if (local) { r.activas++; r.decodes++; r.maximas = Math.max(r.maximas, r.activas); } try { return await decode.call(this); } finally { if (local) r.activas--; } };
    const dibujar = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function(i, ...args) { if (i.src?.startsWith('local:') || i.src?.startsWith('blob:')) this.canvas.fotoPrueba = { ancho: i.naturalWidth, alto: i.naturalHeight, args }; return dibujar.call(this, i, ...args); };
  });
  await page.goto('http://127.0.0.1:3103');
  await page.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  const entrada = page.locator('#photo');
  const quieto = () => page.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false');
  const png = Buffer.alloc(24); Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').copy(png); png.writeUInt32BE(12000, 16); png.writeUInt32BE(12000, 20);
  const jpg = Buffer.from([255,216,255,192,0,8,8,0x2e,0xe0,0x2e,0xe0,1]);
  const webp = Buffer.alloc(30); webp.write('RIFF'); webp.writeUInt32LE(22,4); webp.write('WEBPVP8X',8); webp.writeUInt32LE(10,16); webp.writeUIntLE(11999,24,3); webp.writeUIntLE(11999,27,3);
  for (const [tipo, buffer] of [['png', png], ['jpeg', jpg], ['webp', webp]]) {
    const antes = await page.evaluate(() => window.recursos.decodes);
    await entrada.setInputFiles({ name: `gigante.${tipo}`, mimeType: 'image/' + tipo, buffer });
    await page.getByText(/La imagen supera los 20 MiB o los 48 megapíxeles/).waitFor();
    assert.equal(await page.evaluate(() => window.recursos.decodes), antes);
    resultados.push({ prueba: `Cabecera ${tipo}: 144 MP rechazada antes del decode`, correcto: true });
  }
  const datos = [...await fs.readFile(path.join(destino, 'foto-8000x6000.jpg'))];
  await entrada.evaluate(async (input, datos) => {
    for (let i = 1; i <= 3; i++) {
      const d = new DataTransfer(); d.items.add(new File([new Uint8Array(datos)], `rapida-${i}.jpg`, { type: 'image/jpeg' }));
      input.files = d.files; input.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 20));
    }
  }, datos);
  await page.getByText('rapida-3.jpg', { exact: true }).waitFor(); await quieto();
  const recursos = await page.evaluate(() => window.recursos);
  assert.equal(recursos.maximas, 1); assert.equal(recursos.bitmaps, 1); assert.equal(recursos.urls, 0); assert.equal(recursos.activas, 0);
  const foto = await page.locator('#lienzo canvas').evaluate(c => c.fotoPrueba);
  assert.deepEqual([foto.ancho, foto.alto], [6336, 4752]);
  resultados.push({ prueba: 'Tres cargas rápidas: solo la última; un decode simultáneo; un bitmap vigente; cero URLs pendientes', recursos, correcto: true });
  await page.locator('#texto-title').fill('PRUEBA · revisión de memoria');
  await page.locator('#credit').fill('Autoría sintética de prueba');
  const zoom = page.locator('label').filter({ hasText: /^Zoom/ }).locator('input'); await zoom.fill('2');
  await quieto();
  const tablero = page.locator('#lienzo canvas'); await tablero.scrollIntoViewIfNeeded();
  const caja = await tablero.boundingBox();
  const antes = await tablero.evaluate(c => c.fotoPrueba.args);
  await page.mouse.move(caja.x + caja.width * .45, caja.y + caja.height * .28); await page.mouse.down();
  await page.mouse.move(caja.x + caja.width * .45 + 40, caja.y + caja.height * .28 + 35, { steps: 8 }); await page.mouse.up(); await quieto();
  assert.notDeepEqual(await tablero.evaluate(c => c.fotoPrueba.args), antes);
  const descargar = page.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ });
  const promesa = page.waitForEvent('download'); await descargar.click();
  const descarga = await promesa; const archivo = path.join(destino, 'descarga-encuadre.png'); await descarga.saveAs(archivo);
  const salida = await fs.readFile(archivo); assert.deepEqual([salida.readUInt32BE(16), salida.readUInt32BE(20)], [1080,1350]);
  resultados.push({ prueba: 'Zoom y arrastre modifican el encuadre; descarga PNG 1080 × 1350', correcto: true });
  await page.screenshot({ path: path.join(destino, 'r01-encuadre.png'), fullPage: true });
  await page.getByRole('button', { name: 'Retirar foto', exact: true }).click(); await quieto();
  assert.equal(await page.evaluate(() => window.recursos.bitmaps), 0);
  const exif = Buffer.from('ffe1002245786966000049492a0008000000010012010300010000000600000000000000', 'hex');
  const original = Buffer.from(datos), orientada = Buffer.concat([original.subarray(0, 2), exif, original.subarray(2)]);
  await entrada.setInputFiles({ name: 'orientada.jpg', mimeType: 'image/jpeg', buffer: orientada });
  await page.getByText('orientada.jpg', { exact: true }).waitFor(); await quieto();
  const rotada = await tablero.evaluate(c => c.fotoPrueba);
  assert.deepEqual([rotada.ancho, rotada.alto], [4752,6336]);
  await page.getByRole('button', { name: 'Retirar foto', exact: true }).click(); await quieto();
  assert.equal(await page.evaluate(() => window.recursos.bitmaps), 0);
  resultados.push({ prueba: 'JPEG EXIF 6: giro respetado y proporción 4752 × 6336; close al retirar', correcto: true });
  for (const tipo of ['jpeg', 'png', 'webp']) {
    const imagen = await page.evaluate(tipo => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-burgundy'); x.fillRect(0,0,128,128); return c.toDataURL('image/' + tipo).split(',')[1]; }, tipo);
    await entrada.setInputFiles({ name: 'pequena.' + tipo, mimeType: 'image/' + tipo, buffer: Buffer.from(imagen, 'base64') });
    await page.getByText('pequena.' + tipo, { exact: true }).waitFor(); await quieto();
    const pequena = await tablero.evaluate(c => c.fotoPrueba);
    assert.deepEqual([pequena.ancho, pequena.alto], [256,128]);
  }
  resultados.push({ prueba: 'JPEG, PNG y WebP válidos pequeños: dimensiones conservadas sin reducción', correcto: true });
  // Fuerza la alternativa con un panorama sintético pequeño en memoria.
  const panorama = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 6400; c.height = 64; window.createImageBitmap = undefined; return c.toDataURL('image/png').split(',')[1]; });
  await entrada.setInputFiles({ name: 'alternativa.png', mimeType: 'image/png', buffer: Buffer.from(panorama, 'base64') });
  await page.getByText('alternativa.png', { exact: true }).waitFor(); await quieto();
  assert.equal((await tablero.evaluate(c => c.fotoPrueba)).ancho, 6336);
  await page.getByRole('button', { name: 'Retirar foto', exact: true }).click(); await quieto();
  resultados.push({ prueba: 'Alternativa sin createImageBitmap: reducción local con canvas y retirada', correcto: true });
  // La URL de la descarga tiene su plazo propio de revocación (60 s).
  await page.waitForFunction(() => window.recursos.urls === 0, undefined, { timeout: 65000 });
  assert.equal(await page.evaluate(() => window.recursos.urls), 0);
  resultados.push({ prueba: 'Retirada: bitmap cerrado y URLs liberadas', correcto: true });
  assert.deepEqual(errores, []); assert.deepEqual(subidas, []);
  await fs.writeFile(path.join(destino, 'pruebas-r01.json'), JSON.stringify({ resultados, errores, subidas }, null, 2));
  console.log(JSON.stringify(resultados));
} finally { await browser.close(); }
