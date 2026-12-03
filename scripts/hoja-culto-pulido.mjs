// Comparación del pulido con HEAD 041ebcf y recortes de las transiciones.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const dir = path.join(raiz, 'culto-pulido');
const antes = JSON.parse(await fs.readFile(path.join(dir, 'antes/resultados.json'), 'utf8'));
const despues = JSON.parse(await fs.readFile(path.join(dir, 'despues/resultados.json'), 'utf8'));
for (const muestra of antes.muestras) {
  const actual = despues.muestras.find(m => m.nombre === muestra.nombre);
  const firma = m => m.tintas.filter(t => ['Sagrada', 'Cena', 'Sevilla'].includes(t.valor)).map(({ tracking: _tracking, ...t }) => t);
  assert.deepEqual(firma(actual), firma(muestra), 'Firma común idéntica: ' + muestra.nombre);
}
const css = await fs.readFile('src/styles/variables.css', 'utf8');
const token = nombre => css.match(new RegExp('--color-' + nombre + ':\\s*(#[a-f0-9]{6})', 'i'))[1];
const imagen = async (estado, nombre) => 'data:image/png;base64,' + (await fs.readFile(path.join(dir, estado, nombre + '.png'))).toString('base64');
let tarjetas = '';
for (const tipo of ['cristo', 'virgen']) for (const tema of ['claro', 'oscuro']) for (const formato of ['4-5', '9-16']) {
  const nombre = `${tipo}-${tema}-${formato}`;
  tarjetas += `<section><h2>${nombre}</h2><div class="pareja">`;
  for (const estado of ['antes', 'despues']) tarjetas += `<figure><figcaption>${estado === 'antes' ? 'Antes · dirección A · 041ebcf' : 'Después · pulido'}</figcaption><img src="${await imagen(estado, nombre)}"></figure>`;
  tarjetas += '</div></section>';
}
let recortes = '';
for (const [titulo, nombre, y, h] of [['Cabecera 9:16 · potencias y disolución', 'virgen-oscuro-9-16', 0, 440], ['Transición inferior en claro · foto, acto y datos', 'cristo-claro-9-16', 640, 740]]) {
  recortes += `<h2>${titulo}</h2><div class="pareja ampliada">`;
  for (const estado of ['antes', 'despues']) recortes += `<figure><figcaption>${estado}</figcaption><div class="recorte" style="aspect-ratio:1080/${h}"><img style="top:-${y / h * 100}%" src="${await imagen(estado, nombre)}"></div></figure>`;
  recortes += '</div>';
}
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Sagrada Cena · Culto · pulido</title><style>body{margin:32px;background:${token('paper')};color:${token('ink')};font:18px Arial}h1,h2{color:${token('burgundy')}}h2{font-size:20px}main{display:grid;grid-template-columns:1fr 1fr;gap:28px}.pareja{display:flex;gap:16px}figure{margin:0;flex:1;min-width:0}img{width:100%;height:auto;display:block}figcaption{margin:8px 0}.recorte{position:relative;overflow:hidden}.recorte img{position:absolute;width:100%}.ampliada{margin-bottom:28px}</style><h1>Sagrada Cena · Culto con Titular · pulido</h1><p>Antes: dirección A en HEAD 041ebcf. Después: auditoría de agy, puntos 1–4. Mismos datos, fotografías y encuadres; firma idéntica en los 16 pares.</p><main>${tarjetas}</main><h1>Recortes ampliados</h1>${recortes}`;
await fs.writeFile(path.join(dir, 'contactos.html'), html);
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const b = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.setContent(html); await p.locator('img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode())));
  await p.screenshot({ path: path.join(dir, 'contactos.png'), fullPage: true });
  for (const [i, recorte] of (await p.locator('.ampliada').all()).entries()) await recorte.screenshot({ path: path.join(dir, `recorte-${i + 1}.png`) });
} finally { await b.close(); }
console.log('16 firmas idénticas. Hoja: ' + path.join(dir, 'contactos.png'));
