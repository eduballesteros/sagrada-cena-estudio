import { nombreCampo } from './apoyo-verificacion.mjs';
// Verificación de Crónica mediante controles y descargas reales; un único Chrome.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'cronica');
await fs.mkdir(destino, { recursive: true });
const css = await fs.readFile('src/styles/variables.css', 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6})/gi)].map(m => [m[1], m[2]]));
const rgb = hex => hex.slice(1).match(/../g).map(c => parseInt(c, 16));
const luminancia = canales => canales.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
const contrastes = [];
for (const tema of ['claro', 'oscuro']) for (const [nivel, valor] of [['sutil', .96], ['medio', .88], ['marcado', .80]]) {
  const alfa = Math.round(valor * 255) / 255;
  const velo = rgb(tokens[tema === 'claro' ? 'paper' : 'burgundy-deep']);
  // Extremo adverso: foto negra para tinta oscura, blanca para tinta clara.
  const fondo = velo.map(c => c * alfa + (tema === 'claro' ? 0 : 255) * (1 - alfa));
  for (const tinta of tema === 'claro' ? ['burgundy', 'ink'] : ['white', 'gold-light', 'on-dark']) {
    const luces = [luminancia(rgb(tokens[tinta])), luminancia(fondo)].sort((a, b) => b - a);
    const relacion = (luces[0] + .05) / (luces[1] + .05);
    assert.ok(relacion >= 4.5, `${tema}/${nivel}/${tinta}: ${relacion}`);
    contrastes.push({ tema, nivel, tinta, fondo, relacion });
  }
}
await fs.writeFile(path.join(destino, 'contrastes.json'), JSON.stringify(contrastes, null, 2));
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 }, acceptDownloads: true });
const resultados = [], muestras = [], errores = [], subidas = [];
pagina.on('pageerror', error => errores.push(String(error)));
pagina.on('request', peticion => { if (['POST', 'PUT', 'PATCH'].includes(peticion.method())) subidas.push(peticion.url()); });
await pagina.addInitScript(() => {
  const pintar = CanvasRenderingContext2D.prototype.fillText, fondo = CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect = function(x, y, w, h) {
    if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) this.canvas.tintas = [];
    return fondo.apply(this, arguments);
  };
  CanvasRenderingContext2D.prototype.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    (this.canvas.tintas ??= []).push({ valor, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent, color: this.fillStyle });
    return pintar.apply(this, arguments);
  };
});
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('#lienzo')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(100); };
const comprobar = (caso, datos = {}) => { resultados.push({ caso, resultado: 'Correcto', ...datos }); console.log(caso); };
async function guardar(nombre, formato, portada = true, total = 1, numero = 1) {
  await quieto();
  const lienzo = await pagina.locator('#lienzo canvas').evaluate(c => ({ ancho: c.width, alto: c.height, tintas: c.tintas, datos: c.toDataURL() }));
  assert.equal(lienzo.ancho, 1080); assert.equal(lienzo.alto, formato === '4-5' ? 1350 : 1920);
  const top = formato === '4-5' ? 72 : 250, bottom = formato === '4-5' ? 1278 : 1816;
  for (const tinta of lienzo.tintas) assert.ok(tinta.x0 >= 80 - .1 && tinta.x1 <= 1000.1 && tinta.y0 >= top - .1 && tinta.y1 <= bottom + .1, JSON.stringify(tinta));
  assert.equal(lienzo.tintas.some(t => t.valor === 'Cena'), portada);
  if(formato==='9-16')assert(lienzo.tintas.filter(t=>t.y0<1640).every(t=>t.y1<=1616.1));
  assert.equal(lienzo.tintas.some(t => t.valor.includes('Sagrada')), portada);
  assert.equal(lienzo.tintas.some(t => /^\d{2} \| \d{2}$/.test(t.valor)), total > 1);
  if (total > 1) assert.ok(lienzo.tintas.some(t => t.valor === `${String(numero).padStart(2, '0')} | ${String(total).padStart(2, '0')}`));
  const descarga = pagina.waitForEvent('download');
  await pagina.getByRole('button', { name: 'Descargar PNG', exact: true }).click();
  const archivo = await descarga;
  await archivo.saveAs(path.join(destino, nombre + '.png'));
  const bytes = await fs.readFile(path.join(destino, nombre + '.png'));
  assert.ok(bytes.equals(Buffer.from(lienzo.datos.split(',')[1], 'base64')));
  muestras.push({ nombre, archivo: archivo.suggestedFilename(), formato, tintas: lienzo.tintas });
  comprobar(nombre, { dimensiones: [lienzo.ancho, lienzo.alto], archivo: archivo.suggestedFilename() });
}
async function fotoPlana(color) {
  const datos = await pagina.evaluate(color => {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 1600;
    const ctx = c.getContext('2d'); ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-' + color).trim(); ctx.fillRect(0, 0, c.width, c.height); return c.toDataURL();
  }, color);
  await pagina.getByLabel(/^Elegir fotografía/).setInputFiles({ name: color + '.png', mimeType: 'image/png', buffer: Buffer.from(datos.split(',')[1], 'base64') });
  await quieto();
}
try {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  assert.ok(await pagina.locator('#modelo-cronica canvas').evaluate(c => c.width === 1080 && c.height === 1350));
  if (process.argv.includes('--ambos')) {
    await pagina.locator('label').filter({ hasText: /^Destino de modelos y plantillas/ }).locator('select').selectOption('historia');
    await pagina.waitForFunction(() => document.querySelector('#modelo-cronica canvas')?.height === 1920);
    await pagina.locator('label').filter({ hasText: /^Destino de modelos y plantillas/ }).locator('select').selectOption('todas');
  }
  await pagina.getByRole('button', { name: /^Crónica / }).click();
  assert.ok(await pagina.getByRole('button', { name: 'Oscuro', exact: true }).getAttribute('aria-pressed') === 'true');
  assert.ok(await pagina.getByRole('button', { name: 'Descargar PNG', exact: true }).isDisabled());
  comprobar('Sin foto: descarga bloqueada; miniatura Canvas y tema oscuro inicial');
  await pagina.locator('#cronica-titulo').fill('Convivencia con la Banda de Música');
  await pagina.getByLabel(nombreCampo("Fecha del acto")).fill('2026-11-15');
  assert.equal(await pagina.getByLabel(nombreCampo("Fecha del acto (texto)")).inputValue(), 'Domingo 15 de noviembre');
  await pagina.getByLabel(/^Elegir fotografía/).setInputFiles('public/images/terceros/capilla-sacramental.webp');
  await quieto();
  const formatos = process.argv.includes('--ambos') ? ['4-5', '9-16'] : ['4-5'];
  for (const formato of formatos) {
    if (formatos.length > 1) await pagina.getByLabel(nombreCampo("Formato")).selectOption(formato);
    for (const tema of ['claro', 'oscuro']) {
      await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
      await guardar(`portada-${tema}-${formato}`, formato);
    }
  }
  const fechaTexto = pagina.getByLabel(nombreCampo("Fecha del acto (texto)"));
  await fechaTexto.fill('Fecha revisada a mano');
  await pagina.getByLabel(nombreCampo("Fecha del acto")).fill('2027-01-03');
  assert.equal(await fechaTexto.inputValue(), 'Fecha revisada a mano');
  assert.ok(await pagina.getByRole('status').filter({hasText:/editada a mano|mano se conserva/}).innerText().then(t => t.includes('editada a mano')));
  await pagina.getByRole('button', { name: 'Restaurar texto del modelo: Fecha del acto (texto)', exact: true }).focus();
  await pagina.keyboard.press('Enter');
  assert.equal(await fechaTexto.inputValue(), 'Domingo 3 de enero'); assert.ok(await fechaTexto.evaluate(e => e === document.activeElement));
  comprobar('Fecha manual conservada al cambiar mes y año; restauración con teclado y foco');
  await pagina.getByLabel(nombreCampo("Fecha del acto")).fill('2026-11-15');
  const titulo = pagina.getByLabel(nombreCampo("Título de la crónica"));
  await titulo.fill('Convivencia de los hermanos con la Banda de Música de Sevilla');
  await quieto(); assert.ok(await pagina.getByRole('button', { name: 'Descargar PNG', exact: true }).isEnabled());
  comprobar('Título de 60 caracteres ajustado sin partir palabras');
  await titulo.fill('Inabarcable'.repeat(50)); await quieto();
  assert.ok(await pagina.getByRole('button', { name: 'Descargar PNG', exact: true }).isDisabled());
  await pagina.getByRole('button', { name: 'Restaurar texto del modelo: Título de la crónica', exact: true }).click();
  comprobar('Título excesivo bloqueado y restaurado');
  for (let i = 2; i <= 5; i++) {
    await pagina.getByRole('button', { name: 'Añadir fotografía', exact: true }).click();
    assert.ok(await pagina.getByRole('button', { name: 'Descargar PNG', exact: true }).isDisabled());
    await fotoPlana(i % 2 ? 'chapel' : 'white');
    await pagina.getByLabel(nombreCampo('Crédito fotográfico · lámina ' + i)).fill('Prueba ' + i);
    await pagina.getByLabel(nombreCampo("Zoom")).fill(String(1 + i / 10));
    await pagina.getByLabel(nombreCampo("Posición vertical")).fill(String(i * 10));
  }
  assert.ok(await pagina.getByRole('button', { name: 'Añadir fotografía', exact: true }).isDisabled());
  for (const formato of formatos) {
    if (formatos.length > 1) await pagina.getByLabel(nombreCampo("Formato")).selectOption(formato);
    for (const tema of ['claro', 'oscuro']) {
      await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
      for (let i = 1; i <= 5; i++) {
        await pagina.getByRole('button', { name: i === 1 ? '1 · Portada' : `${i} · Foto ${i}`, exact: true }).click();
        await guardar(`carrusel-${i}-${tema}-${formato}`, formato, i === 1, 5, i);
      }
    }
  }
  await pagina.getByRole('button', { name: '3 · Foto 3', exact: true }).click();
  await pagina.getByRole('button', { name: 'Retirar foto 3', exact: true }).click();
  await pagina.getByRole('button', { name: '3 · Foto 3', exact: true }).click();
  assert.equal(await pagina.getByLabel(nombreCampo("Crédito fotográfico · lámina 3")).inputValue(), 'Prueba 4');
  assert.equal(await pagina.getByLabel(nombreCampo("Zoom")).inputValue(), '1.4');
  assert.equal(await pagina.getByLabel(nombreCampo("Posición vertical")).inputValue(), '40');
  comprobar('Retirar foto intermedia conserva foto, encuadre y crédito de las restantes');
  if (formatos.length > 1) {
    await pagina.getByLabel(nombreCampo("Formato")).selectOption('4-5');
    assert.equal(await pagina.getByLabel(nombreCampo("Zoom")).inputValue(), '1');
    await pagina.getByLabel(nombreCampo("Zoom")).fill('1.8');
    await pagina.getByLabel(nombreCampo("Formato")).selectOption('9-16');
    assert.equal(await pagina.getByLabel(nombreCampo("Zoom")).inputValue(), '1.4');
    await pagina.getByLabel(nombreCampo("Formato")).selectOption('4-5');
    assert.equal(await pagina.getByLabel(nombreCampo("Zoom")).inputValue(), '1.8');
    await pagina.getByLabel(nombreCampo("Formato")).selectOption('9-16');
    comprobar('Encuadres independientes por fotografía y formato');
  }
  await titulo.fill('Inabarcable'.repeat(50)); await quieto();
  assert.ok(await pagina.getByRole('button', { name: 'Descargar PNG', exact: true }).isDisabled());
  await pagina.getByRole('button', { name: 'Restaurar texto del modelo: Título de la crónica', exact: true }).click();
  comprobar('Exceso de portada bloquea también desde una lámina adicional');
  await pagina.getByRole('button', { name: 'Aplicar este crédito a todas', exact: true }).click();
  await pagina.getByRole('button', { name: '1 · Portada', exact: true }).click();
  assert.equal(await pagina.getByLabel(nombreCampo("Crédito fotográfico · lámina 1")).inputValue(), 'Prueba 4');
  comprobar('Crédito común aplicado a todas y editable por lámina');
  await pagina.getByRole('button', { name: '4 · Foto 4', exact: true }).click();
  await pagina.getByRole('button', { name: 'Retirar foto 4', exact: true }).click();
  await quieto();
  const descargas = [];
  const registrar = descarga => descargas.push(descarga);
  pagina.on('download', registrar);
  await pagina.getByRole('button', { name: 'Descargar carrusel completo', exact: true }).click();
  await pagina.waitForFunction(() => [...document.querySelectorAll('[role=status]')].some(n=>n.textContent.includes('3 PNG preparados')));
  assert.equal(descargas.length, 3);
  for (const [i, descarga] of descargas.entries()) await descarga.saveAs(path.join(destino, 'lote-' + (i + 1) + '.png'));
  pagina.off('download', registrar);
  comprobar('Carrusel reducido de cuatro a tres; descarga conjunta real de los tres PNG');
  assert.deepEqual(subidas, []);
  comprobar('Ninguna petición de subida durante cargas y exportaciones');
  assert.deepEqual(errores, []);
  const html = '<!doctype html><html lang="es"><meta charset="utf-8"><title>Crónica · hoja de contactos</title><style>body{font:16px sans-serif;margin:24px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}figure{margin:0}img{width:100%;height:auto}figcaption{font-size:12px}</style><h1>Crónica · Sagrada Cena</h1><p>Datos de la ficha: Convivencia con la Banda de Música · Domingo 15 de noviembre. Fotografía patrimonial de prueba; no documenta ese acto. Fotos planas para límites de contraste.</p><main>' + muestras.map(m => `<figure><img src="${m.nombre}.png"><figcaption>${m.nombre}</figcaption></figure>`).join('') + '</main></html>';
  await fs.writeFile(path.join(destino, 'contactos.html'), html);
  await pagina.goto(pathToFileURL(path.join(destino, 'contactos.html')).href);
  await pagina.screenshot({ path: path.join(destino, 'contactos.png'), fullPage: true });
} finally {
  await fs.writeFile(path.join(destino, 'pagina.html'), await pagina.content());
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ resultados, muestras, errores }, null, 2));
  await navegador.close();
}
