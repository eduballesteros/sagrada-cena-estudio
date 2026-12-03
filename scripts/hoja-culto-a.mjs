// Hoja de contactos y comparación de la firma con el motor anterior al cambio.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const dir = path.join(raiz, 'culto-a');
const { muestras } = JSON.parse(await fs.readFile(path.join(dir, 'resultados.json'), 'utf8'));
const antes = JSON.parse(await fs.readFile(path.join(dir, 'firmas-antes.json'), 'utf8'));
for (const muestra of antes) {
  const actual = muestras.find(m => m.nombre === `${muestra.tipo}-${muestra.tema}-${muestra.f}`);
  const firma = actual.tintas.filter(t => ['Sagrada', 'Cena', 'Sevilla'].includes(t.valor)).map(({ color: _color, ...t }) => t);
  assert.deepEqual(firma, muestra.tintas);
}
const css = await fs.readFile('src/styles/variables.css', 'utf8');
const token = nombre => css.match(new RegExp('--color-' + nombre + ':\\s*(#[a-f0-9]{6})', 'i'))[1];
const imagen = async p => 'data:image/png;base64,' + (await fs.readFile(p)).toString('base64');
let tarjetas = '';
for (const tipo of ['cristo', 'virgen']) for (const tema of ['claro', 'oscuro']) for (const formato of ['4-5', '9-16']) {
  const nombre = `${tipo}-${tema}-${formato}`;
  tarjetas += `<section><h2>${nombre}</h2><div class="pareja"><figure><figcaption>Antes · HEAD original</figcaption><img src="${await imagen(path.join(dir, 'antes', nombre + '.png'))}"></figure><figure><figcaption>Después · dirección A</figcaption><img src="${await imagen(path.join(dir, nombre + '.png'))}"></figure></div></section>`;
}
let adicionales = '';
for (const nombre of ['varios-dias-4-5', 'varios-dias-9-16', 'sin-opcionales-4-5', 'sin-opcionales-9-16']) adicionales += `<figure><figcaption>${nombre}</figcaption><img src="${await imagen(path.join(dir, nombre + '.png'))}"></figure>`;
let historicas = '';
for (const tema of ['claro', 'oscuro']) for (const formato of ['4-5', '9-16']) historicas += `<figure><figcaption>Muestra recibida · ${tema} · ${formato}</figcaption><img src="${await imagen(path.join('.orq/revision-culto', `culto-titular-0-${tema}-${formato}.png`))}"></figure>`;
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Culto · dirección A</title><style>body{margin:28px;background:${token('paper')};color:${token('ink')};font:16px Arial}h1,h2{color:${token('burgundy')}}h2{font-size:18px}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}.pareja,.extras{display:flex;gap:14px}figure{margin:0;flex:1;min-width:0}img{width:100%;height:auto;display:block}figcaption{margin:8px 0;font-size:13px}.extras{margin-top:24px}</style><h1>Culto con Titular · dirección A</h1><p>Fotos locales de Cristo y Virgen · Claro/Oscuro · 1080 × 1350 / 1080 × 1920 · firma común idéntica en tinta y coordenadas.</p><p>Antes y después con los mismos datos, fecha y fotografía. Las muestras recibidas se conservan aparte por su foto mariana con nombre del Cristo.</p><main>${tarjetas}</main><h2>Varios días y opcionales vacíos</h2><div class="extras">${adicionales}</div><h2>Muestras recibidas · contexto histórico</h2><div class="extras">${historicas}</div></html>`;
await fs.writeFile(path.join(dir, 'contactos.html'), html);
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const b = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await p.setContent(html); await p.locator('img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode())));
  await p.screenshot({ path: path.join(dir, 'contactos.png'), fullPage: true });
} finally { await b.close(); }
console.log('Firma idéntica en los ocho pares. Hoja: ' + path.join(dir, 'contactos.png'));
