import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
// Evidencias y dependencias del navegador fuera del repositorio.
const destino = path.join(os.tmpdir(), 'estudio-redes-audit/youtube-culto');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(os.tmpdir(), 'estudio-redes-audit/node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const errores = [], resultados = [];
pagina.on('pageerror', e => errores.push(String(e)));
// La tinta se rasteriza en auxiliares; seguimos su composición en el lienzo final.
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype;
  const texto = proto.fillText, imagen = proto.drawImage, rectangulo = proto.fillRect;
  proto.fillRect = function(x, y, w, h) {
    if (w === 1280 && h === 720) this.canvas.tintas = [];
    return rectangulo.apply(this, arguments);
  };
  proto.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    this.canvas.tinta = { valor, fuente: this.font, color: this.fillStyle, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent };
    return texto.apply(this, arguments);
  };
  proto.drawImage = function(fuente, x, y) {
    if (this.canvas.width === 1280 && fuente.tinta && arguments.length === 3) {
      const t = fuente.tinta;
      const luminancia = rgb => rgb.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
      const lTexto = luminancia(t.color.match(/[a-f\d]{2}/gi).map(c => parseInt(c, 16)));
      const fondo = luminancia([...this.getImageData(Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y)), 1, 1).data].slice(0, 3));
      (this.canvas.tintas ??= []).push({ ...t, x0: x + t.x0, x1: x + t.x1, y0: y + t.y0, y1: y + t.y1, contraste: (Math.max(lTexto, fondo) + .05) / (Math.min(lTexto, fondo) + .05) });
    }
    return imagen.apply(this, arguments);
  };
});
const quieto = async () => {
  await pagina.waitForTimeout(300);
  await pagina.waitForFunction(() => document.querySelector('#lienzo [aria-busy]')?.getAttribute('aria-busy') === 'false');
};
const campo = async (id, valor) => { await pagina.locator('#texto-' + id).fill(valor); await pagina.locator('#texto-' + id).press('Tab'); await quieto(); };
const hash = b => createHash('sha256').update(b).digest('hex');
try {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  await pagina.locator('#modelo-culto-titular').click();
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  await pagina.getByRole('combobox', { name: 'Formato de Culto', exact: true }).selectOption('16-9'); await quieto();
  for (const [id, valor] of Object.entries({ eyebrow: 'Solemne Quinario', title: 'Señor de la Sagrada Cena', details: 'Viernes 11 de diciembre', openingHours: '20:30', reference: 'Los Terceros', body: '' })) await campo(id, valor);
  await pagina.locator('input[type=file][accept*=image]').first().setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp'); await quieto();
  for (const nombre of ['claro', 'oscuro', 'titulo-largo', 'titulo-largo-claro']) {
    await pagina.getByRole('button', { name: nombre.includes('claro') ? 'Claro' : 'Oscuro', exact: true }).click();
    if (nombre.startsWith('titulo-largo')) await campo('title', 'Nuestra Señora del Subterráneo, Reina de Cielos y Tierra');
    await quieto();
    const dato = await pagina.locator('#lienzo canvas').evaluate(c => ({ ancho: c.width, alto: c.height, tintas: c.tintas, png: c.toDataURL() }));
    await pagina.locator('#lienzo').screenshot({ path: path.join(destino, nombre + '-editor.png') });
    console.log(nombre + ': 1280 × 720, título y contraste comprobados.');
    assert.equal(dato.ancho, 1280); assert.equal(dato.alto, 720);
    assert.ok(dato.tintas.some(t => t.valor === 'Los Terceros'));
    assert.ok(dato.tintas.length >= 8);

    assert.ok(dato.tintas.every(t => t.x0 >= 56 && t.x1 <= 737 && t.y0 >= 43 && t.y1 <= 677), 'Tinta fuera de la zona segura');
    assert.ok(dato.tintas.every(t => t.contraste >= 4.5), 'Contraste insuficiente');
    const boton = pagina.getByRole('region', { name: 'Descargar imágenes', exact: true }).getByRole('button', { name: 'Descargar imagen', exact: true });
    assert.ok(await boton.isEnabled(), await pagina.locator('#resumen-problemas').innerText());
    const [descarga] = await Promise.all([pagina.waitForEvent('download'), boton.click()]);
    const archivo = path.join(destino, nombre + '.png'); await descarga.saveAs(archivo);
    const bytes = await fs.readFile(archivo);
    assert.equal(bytes.readUInt32BE(16), 1280); assert.equal(bytes.readUInt32BE(20), 720);
    assert.match(descarga.suggestedFilename(), /16-9\.png$/);
    // Las guías son HTML y su visibilidad no modifica el bitmap.
    const conGuias = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
    await pagina.getByRole('button', { name: 'Ocultar zonas seguras', exact: true }).click(); await quieto();
    assert.equal(hash(await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL())), hash(conGuias));
    await pagina.getByRole('button', { name: 'Mostrar zonas seguras', exact: true }).click();
    resultados.push({ nombre, archivo: descarga.suggestedFilename(), bytes: bytes.length, tintas: dato.tintas });
  }
  // El encuadre manual se conserva solo en el formato seleccionado.
  await pagina.locator('#zoom-culto').focus(); await pagina.locator('#zoom-culto').press('End'); await quieto();
  assert.equal(await pagina.locator('#zoom-culto').inputValue(), '3');
  await pagina.getByRole('combobox', { name: 'Formato de Culto', exact: true }).selectOption('4-5'); await quieto();
  assert.equal(await pagina.locator('#zoom-culto').inputValue(), '1');
  assert.equal(await pagina.getByRole('button', { name: 'Descargar JPG (calidad 0,92)', exact: true }).count(), 0);
  await pagina.getByRole('combobox', { name: 'Formato de Culto', exact: true }).selectOption('16-9'); await quieto();
  assert.equal(await pagina.locator('#zoom-culto').inputValue(), '3');
  await pagina.locator('details').evaluateAll(nodos => nodos.forEach(n => n.open = true));
  const [ficha] = await Promise.all([pagina.waitForEvent('download'), pagina.getByRole('button', { name: 'Guardar ficha', exact: true }).click()]);
  const rutaFicha = path.join(destino, 'encuadre-16-9.json'); await ficha.saveAs(rutaFicha);
  const datosFicha = JSON.parse(await fs.readFile(rutaFicha, 'utf8')).datos;
  assert.equal(datosFicha.youtube, true); assert.equal(datosFicha.encuadreYoutube.zoom, 3);
  assert.equal(datosFicha.encuadresCulto['4-5'].zoom, 1);
  await pagina.locator('#zoom-culto').press('Home'); await quieto();
  await pagina.getByRole('checkbox', { name: 'Mostrar EN DIRECTO', exact: true }).check(); await quieto();
  assert.ok(await pagina.locator('#lienzo canvas').evaluate(c => c.tintas.some(t => t.valor === 'EN DIRECTO' && t.x1 < 1020 && t.y1 <= 676)));
  await pagina.getByRole('checkbox', { name: 'Mostrar EN DIRECTO', exact: true }).uncheck();
  // Simula un PNG con metadatos voluminosos para comprobar el umbral exacto sin una foto artificial.
  await pagina.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function(cb, tipo, calidad) {
      if (this.width === 1280 && tipo === 'image/jpeg') window.calidadJpg = calidad;
      return original.call(this, blob => cb(this.width === 1280 && tipo === 'image/png' ? new Blob([blob, new Uint8Array(2_097_153 - blob.size)], { type: blob.type }) : blob), tipo, calidad);
    };
  });
  const descargar = pagina.getByRole('region', { name: 'Descargar imágenes', exact: true });
  const [pngGrande] = await Promise.all([pagina.waitForEvent('download'), descargar.getByRole('button', { name: 'Descargar imagen', exact: true }).click()]);
  await pngGrande.saveAs(path.join(destino, 'umbral-mayor-2mb.png'));
  const alternativa = descargar.getByRole('button', { name: 'Descargar JPG (calidad 0,92)', exact: true });
  await alternativa.waitFor();
  const [jpg] = await Promise.all([pagina.waitForEvent('download'), alternativa.click()]);
  await jpg.saveAs(path.join(destino, 'alternativa.jpg'));
  assert.equal(await pagina.evaluate(() => window.calidadJpg), .92);
  const dimensiones = await pagina.evaluate(async url => { const r = await fetch(url); const imagen = await createImageBitmap(await r.blob()); return [imagen.width, imagen.height]; }, 'data:image/jpeg;base64,' + (await fs.readFile(path.join(destino, 'alternativa.jpg'))).toString('base64'));
  assert.deepEqual(dimensiones, [1280, 720]);
  resultados.push({ prueba: 'encuadre independiente, distintivo, umbral >2 MB y JPG 0,92', correcto: true });
  // El exceso al mínimo bloquea la exportación.
  await campo('title', 'Nuestra Señora del Subterráneo, Reina de Cielos y Tierra '.repeat(5));
  assert.ok(await descargar.getByRole('button', { name: 'Descargar imagen', exact: true }).isDisabled());
  assert.deepEqual(errores, []);
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify(resultados, null, 2));
} finally { await navegador.close(); }
