// Auditoría local: un navegador, imágenes y resultados fuera del repositorio.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'encuadre');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 }, hasTouch: true, reducedMotion: 'reduce' });
const resultados = [], muestras = [], errores = [], subidas = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (!['GET', 'HEAD'].includes(r.method()) && !r.url().includes('/__nextjs')) subidas.push(r.url()); });
await pagina.addInitScript(() => {
  const p = CanvasRenderingContext2D.prototype, texto = p.fillText, fondo = p.fillRect, imagen = p.drawImage;
  p.fillRect = function(x, y, w, h) {
    if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) { this.canvas.tintas = []; this.canvas.fotos = []; }
    return fondo.apply(this, arguments);
  };
  p.fillText = function(valor, x, y) {
    (this.canvas.tintas ??= []).push({ valor, x, y, fuente: this.font, tracking: this.letterSpacing });
    return texto.apply(this, arguments);
  };
  p.drawImage = function(i, ...args) {
    if (i instanceof HTMLImageElement && i.src.startsWith('blob:')) { this.canvas.ultimaFoto = { args, iw: i.naturalWidth, ih: i.naturalHeight }; (this.canvas.fotos ??= []).push(this.canvas.ultimaFoto); }
    return imagen.call(this, i, ...args);
  };
  document.addEventListener('gotpointercapture', () => { window.capturas = (window.capturas ?? 0) + 1; }, true);
});
const local = 'public/images/titulares/encarnacion/imagen-2026.webp';
const quieto = async () => {
  await pagina.waitForFunction(() => {
    const nodos = [...document.querySelectorAll('#lienzo [aria-busy], #lienzo[aria-busy]')];
    return nodos.length && nodos.every(n => n.getAttribute('aria-busy') === 'false');
  });
  await pagina.waitForTimeout(100);
};
const abrir = async id => {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  if (id) await pagina.locator('#modelo-' + id).click();
  else await pagina.getByRole('button', { name: 'Abrir composición libre', exact: true }).click();
};
const control = nombre => pagina.locator('label').filter({ hasText: new RegExp('^' + nombre) }).locator('input[type=range]');
const x = () => control('Posición horizontal');
const y = () => control('Posición vertical').first();
const zoom = () => control('Zoom').first();
const tablero = () => pagina.locator('#lienzo [data-foto]');
async function guardar(nombre) {
  await quieto();
  const png = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
  await fs.writeFile(path.join(destino, nombre + '.png'), Buffer.from(png.split(',')[1], 'base64'));
  muestras.push(nombre);
}
async function arrastrar(dx, dy, punto) {
  await tablero().scrollIntoViewIfNeeded();
  const r = await tablero().boundingBox();
  const inicio = punto ?? { x: r.x + r.width * .45, y: r.y + r.height * .28 };
  await pagina.mouse.move(inicio.x, inicio.y); await pagina.mouse.down();
  await pagina.mouse.move(inicio.x + dx, inicio.y + dy, { steps: 8 }); await pagina.mouse.up();
  await quieto();
}
async function limites(nombre, zona) {
  const foto = await pagina.locator('#lienzo canvas').evaluate(c => c.ultimaFoto);
  assert.ok(foto, nombre + ': foto local dibujada');
  const [fx, fy, fw, fh] = foto.args;
  assert.ok(fx <= zona.x + .01 && fy <= zona.y + .01 && fx + fw >= zona.x + zona.w - .01 && fy + fh >= zona.y + zona.h - .01, nombre + ': cover sin huecos');
  assert.ok(Number(await x().inputValue()) >= 0 && Number(await x().inputValue()) <= 100);
  assert.ok(Number(await y().inputValue()) >= 0 && Number(await y().inputValue()) <= 100);
}
try {
  await abrir('culto-titular');
  await pagina.locator('input[type=date]').fill('2026-12-07');
  await pagina.locator('#texto-title').fill('Nuestra Señora de la Encarnación');
  await pagina.locator('#texto-eyebrow').fill('Reposición al culto');
  await pagina.locator('input[type=file][accept*=image]').first().setInputFiles(local);
  await pagina.locator('#credit').fill('Autoría de prueba');
  const actos = await pagina.locator('#actos-culto option').evaluateAll(ns => ns.map(n => n.value));
  assert.equal(actos.length, 6);
  for (const tema of (process.env.ENCUADRE_RAPIDO ? [] : ['claro', 'oscuro'])) {
    await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
    for (const formato of ['4-5', '9-16']) {
      await pagina.getByRole('button', { name: formato === '4-5' ? '1 · Publicación 4:5' : '2 · Historia 9:16', exact: true }).click();
      for (const [indice, acto] of actos.entries()) {
        await pagina.locator('#texto-eyebrow').fill(acto); await quieto();
        const tintas = await pagina.locator('#lienzo canvas').evaluate(c => c.tintas.filter(t => t.fuente.includes('600')));
        assert.equal(new Set(tintas.map(t => t.y)).size, 1, acto + ' en una línea');
        assert.ok(tintas.every(t => parseFloat(t.tracking) === (formato === '4-5' ? 2 : 2.5)));
        resultados.push({ prueba: 'Acto en una línea', tema, formato, acto, fuente: tintas[0].fuente, correcto: true });
        await guardar(`acto-${indice + 1}-${tema}-${formato}`);
      }
    }
  }
  await pagina.locator('#texto-eyebrow').fill('Solemne Triduo en honor de Nuestra Señora'); await quieto();
  const filasActo = await pagina.locator('#lienzo canvas').evaluate(c => {
    const filas = new Map();
    for (const t of c.tintas.filter(t => t.fuente.includes('600'))) filas.set(t.y, (filas.get(t.y) ?? '') + t.valor);
    return [...filas.values()];
  });
  assert.equal(filasActo.length, 2);
  assert.ok(!/\b(a|al|ante|bajo|con|contra|de|del|desde|durante|en|entre|hacia|hasta|mediante|para|por|según|sin|sobre|tras|el|la|los|las|un|una)$/i.test(filasActo[0]));
  assert.ok(filasActo[1].trim().split(/\s+/).length > 1 || filasActo[1].trim().length > 6);
  await guardar('acto-largo-equilibrado');
  resultados.push({ prueba: 'Acto largo: dos líneas equilibradas sin preposición final ni viuda corta', correcto: true });
  await pagina.locator('#texto-eyebrow').fill(actos[0]);
  for (const formato of ['4-5', '9-16']) {
    await pagina.getByRole('button', { name: formato === '4-5' ? '1 · Publicación 4:5' : '2 · Historia 9:16', exact: true }).click();
    await zoom().fill('2'); await quieto();
    const previoX = Number(await x().inputValue()), previoY = Number(await y().inputValue());
    await arrastrar(-35, 40);
    assert.notEqual(Number(await x().inputValue()), previoX, 'Arrastre horizontal ' + formato);
    assert.notEqual(Number(await y().inputValue()), previoY, 'Arrastre vertical ' + formato);
    const altura = formato === '4-5' ? 1350 : 1920;
    await limites(formato, { x: 0, y: 0, w: 1080, h: altura });
    await arrastrar(-1800, -1800); await limites(formato, { x: 0, y: 0, w: 1080, h: altura });
    assert.equal(Number(await x().inputValue()), 100); assert.equal(Number(await y().inputValue()), 100);
    await arrastrar(1800, 1800); await limites(formato, { x: 0, y: 0, w: 1080, h: altura });
    assert.equal(Number(await x().inputValue()), 0); assert.equal(Number(await y().inputValue()), 0);
    await tablero().focus(); await pagina.keyboard.press('ArrowRight'); await pagina.keyboard.press('Shift+ArrowDown');
    assert.equal(Number(await x().inputValue()), 1); assert.equal(Number(await y().inputValue()), 5);
    await pagina.keyboard.press('+'); assert.equal(Number(await zoom().inputValue()), 2.05);
    await pagina.keyboard.press('-'); assert.equal(Number(await zoom().inputValue()), 2);
    const r = await tablero().boundingBox(); await pagina.mouse.move(r.x + 30, r.y + 60); await pagina.mouse.wheel(0, -100); await quieto();
    assert.ok(Number(await zoom().inputValue()) > 2);
    await guardar('culto-arrastre-' + formato);
    const [archivo] = await Promise.all([pagina.waitForEvent('download'), pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).click()]);
    const ruta = path.join(destino, 'descarga-' + formato + '.png'); await archivo.saveAs(ruta);
    assert.ok((await fs.readFile(ruta)).equals(await fs.readFile(path.join(destino, 'culto-arrastre-' + formato + '.png'))));
    resultados.push({ prueba: 'Arrastre X/Y, extremos cover, captura, teclado, rueda y PNG real', formato, correcto: true });
  }
  const valor = await x().inputValue();
  await pagina.getByRole('button', { name: 'Claro', exact: true }).click(); await quieto(); assert.equal(await x().inputValue(), valor);
  await pagina.getByRole('button', { name: '1 · Publicación 4:5', exact: true }).click(); await quieto(); assert.equal(await x().inputValue(), '1');
  const bloque = pagina.locator('[data-campo="texto-title"]'); await bloque.click();
  await pagina.waitForFunction(() => document.activeElement?.id === 'texto-title');
  assert.equal(await pagina.locator('#texto-title').evaluate(n => n === document.activeElement), true, 'P04 clic');
  const rbloque = await bloque.boundingBox();
  await arrastrar(-25, 30, { x: rbloque.x + rbloque.width / 2, y: rbloque.y + rbloque.height / 2 });
  assert.equal(await tablero().evaluate(n => n === document.activeElement), false, 'El bloque no fuerza el foco del contenedor');
  assert.equal(await pagina.locator('#texto-title').evaluate(n => n === document.activeElement), false, 'Un arrastre sobre texto no abre P04');
  await pagina.locator('input[type=file][accept*=image]').first().setInputFiles(local); await quieto();
  assert.equal(await x().inputValue(), '50'); assert.equal(await y().inputValue(), '18'); assert.equal(await zoom().inputValue(), '1');
  await pagina.setViewportSize({ width: 390, height: 844 });
  await pagina.getByRole('button', { name: 'Revisar', exact: true }).click();
  await tablero().scrollIntoViewIfNeeded();
  await tablero().focus(); await pagina.keyboard.press('+'); await pagina.keyboard.press('+'); await quieto();
  const r = await tablero().boundingBox(), cdp = await pagina.context().newCDPSession(pagina);
  const tx = r.x + r.width * .4, ty = r.y + r.height * .28;
  const scroll = await pagina.evaluate(() => scrollY);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tx, y: ty, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: tx - 30, y: ty + 35, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await quieto();
  assert.equal(await pagina.evaluate(() => scrollY), scroll, 'Sin scroll táctil');
  assert.notEqual(await x().inputValue(), '50');
  const z = Number(await zoom().inputValue());
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tx - 20, y: ty, id: 1 }, { x: tx + 20, y: ty, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: tx - 40, y: ty, id: 1 }, { x: tx + 40, y: ty, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await quieto();
  assert.ok(Number(await zoom().inputValue()) > z, 'Pellizco');
  await pagina.screenshot({ path: path.join(destino, 'movil-390.png') });
  await pagina.locator('[data-campo="texto-title"]').tap();
  await pagina.waitForFunction(() => document.activeElement?.id === 'texto-title');
  assert.equal(await pagina.locator('#texto-title').evaluate(n => n === document.activeElement), true, 'P04 toque');
  assert.ok(await pagina.evaluate(() => window.capturas > 0), 'setPointerCapture utilizado');
  await cdp.detach();
  resultados.push({ prueba: '390 px: arrastre táctil, sin scroll, pellizco, P04 toque, captura', correcto: true });
  await pagina.setViewportSize({ width: 1440, height: 1100 });
  for (const id of ['cronica', 'evento-inscripcion', 'evento-externo', 'campana']) {
    await abrir(id);
    await pagina.locator('input[type=file][accept*=image]').first().setInputFiles(local); await quieto();
    if (id === 'campana') await pagina.locator('label').filter({ hasText: /^Modo de imagen/ }).locator('select').selectOption('encuadre');
    await zoom().fill('2'); await quieto();
    // Las fotos rectangulares ocupan su propio área, medida durante drawImage.
    const f = await pagina.locator('#lienzo canvas').evaluate(c => c.ultimaFoto.args);
    await tablero().scrollIntoViewIfNeeded();
    const rb = await tablero().boundingBox();
    const cy = id === 'cronica' ? 300 : id === 'evento-inscripcion' ? 200 : f[1] + f[3] / 2;
    const p = { x: rb.x + rb.width / 2, y: rb.y + cy / 1350 * rb.height };
    const inicial = await y().inputValue();
    await arrastrar(-25, 30, p);
    assert.notEqual(await y().inputValue(), inicial, id + ' arrastre vertical');
    assert.notEqual(await x().inputValue(), '50', id + ' arrastre horizontal');
    await limites(id, id === 'cronica' ? { x: 0, y: 0, w: 1080, h: 1350 } : id === 'evento-inscripcion' ? { x: 0, y: 132, w: 1080, h: 230 } : { x: 80, y: f[1] - ((id === 'campana' ? 210 : 240) - f[3]) / 2, w: 920, h: id === 'campana' ? 210 : 240 });
    const horizontal = await x().inputValue(), vertical = await y().inputValue();
    const otroTema = await pagina.getByRole('button', { name: 'Claro', exact: true }).getAttribute('aria-pressed') === 'true' ? 'Oscuro' : 'Claro';
    await pagina.getByRole('button', { name: otroTema, exact: true }).click(); await quieto();
    assert.equal(await x().inputValue(), horizontal); assert.equal(await y().inputValue(), vertical);
    await guardar(id + '-arrastre');
    await pagina.getByRole('button', { name: 'Centrar encuadre', exact: true }).click(); await quieto();
    assert.equal(await x().inputValue(), '50'); assert.equal(await y().inputValue(), '50'); assert.equal(await zoom().inputValue(), '1');
    resultados.push({ prueba: id + ': foto local, arrastre X/Y y centrar', correcto: true });
  }
  for (const plantilla of ['M01', 'M04']) {
    await abrir();
    await pagina.locator('label').filter({ hasText: /^Plantilla oficial/ }).locator('select').selectOption(plantilla);
    if (await pagina.getByRole('dialog').count()) await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click();
    await pagina.locator('input[type=file][accept*=image]').first().setInputFiles(local); await quieto();
    await zoom().fill('2'); await quieto();
    await tablero().scrollIntoViewIfNeeded(); const r = await tablero().boundingBox();
    const cy = plantilla === 'M01' ? 250 : 132 + 190;
    const inicial = await y().inputValue();
    await arrastrar(-25, 30, { x: r.x + r.width / 2, y: r.y + cy / 1350 * r.height });
    assert.notEqual(await x().inputValue(), '50'); assert.notEqual(await y().inputValue(), inicial);
    await guardar(plantilla + '-arrastre');
    resultados.push({ prueba: plantilla + ': foto local y arrastre X/Y', correcto: true });
  }
  assert.deepEqual(errores, []); assert.deepEqual(subidas, []);
  resultados.push({ prueba: 'Sin errores de página ni subidas de fotografías', correcto: true });
} catch (error) {
  resultados.push({ prueba: String(error.stack), correcto: false });
  await pagina.screenshot({ path: path.join(destino, 'fallo.png') });
  throw error;
} finally {
  await navegador.close();
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ resultados, errores, subidas }, null, 2));
  const css = await fs.readFile('src/styles/variables.css', 'utf8');
  await fs.writeFile(path.join(destino, 'hoja.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><title>Encuadre · Sagrada Cena</title><style>${css}body{background:var(--color-paper);color:var(--color-ink);font-family:serif;margin:32px}section{display:flex;flex-wrap:wrap;gap:24px}figure{width:280px;margin:0}img{width:100%;height:auto}pre{white-space:pre-wrap}</style><h1>Sagrada Cena · encuadre manual</h1><p>24 comprobaciones de actos: seis actos × dos formatos × dos temas. Gestos, teclado y descarga local.</p><pre>${JSON.stringify(resultados, null, 2).replaceAll('<', '&lt;')}</pre><section>${muestras.map(n => `<figure><img src="${n}.png" loading="lazy" alt="${n}"><figcaption>${n}</figcaption></figure>`).join('')}</section></html>`);
}
console.log('Encuadre: ' + resultados.length + ' comprobaciones correctas. Hoja: ' + path.join(destino, 'hoja.html'));
