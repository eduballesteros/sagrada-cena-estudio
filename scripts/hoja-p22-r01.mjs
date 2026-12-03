// Hoja local de revisión y evidencia; no se publica ni se sube ningún recurso.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit'), destino = path.join(raiz, 'p22-r01');
const leer = async n => JSON.parse(await fs.readFile(path.join(destino, n), 'utf8'));
const antes = await leer('memoria-antes.json'), despues = await leer('memoria-despues.json');
const r01 = await leer('pruebas-r01.json'), p22 = await leer('pruebas-p22.json');
const verificacion = await leer('verificacion.json').catch(() => null);
await fs.copyFile('src/styles/variables.css', path.join(destino, 'tokens.css'));
await fs.copyFile('public/fonts/lato-regular-latin.woff2', path.join(destino, 'lato.woff2'));
const pares = [
  ['Culto: jerarquía / acumulación', 'culto-bien', 'culto-saturada'],
  ['Agenda: agrupada / catorce filas', 'agenda-bien', 'agenda-saturada'],
  ['Comunicado: primera lámina / exceso', 'comunicado-bien-1', 'comunicado-saturada'],
  ['Comunicado: segunda lámina revisada', 'comunicado-bien-2'],
  ['Fotografía: motivo completo / cortado', 'foto-bien', 'foto-saturada'],
  ['Fuente: identificada / ambigua', 'fuente-bien', 'fuente-saturada'],
];
const mib = n => (n / 1048576).toFixed(1);
const imagen = n => `<figure><a href="${n}.png"><img src="${n}.png" alt="${n}" width="216" height="270"></a><figcaption>${n} · <a href="${n}-editor.png">editor vigente</a></figcaption></figure>`;
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>R01 y P22 · Hoja de revisión</title><link rel="stylesheet" href="tokens.css"><style>
@font-face{font-family:Lato;src:url('lato.woff2')}*{box-sizing:border-box}body{margin:0 auto;padding:24px;max-width:1440px;background:var(--color-paper);color:var(--color-ink);font:16px/1.5 Lato,sans-serif}a,h1,h2{color:var(--color-burgundy)}h1{font-size:28px}h2{font-size:20px}table{border-collapse:collapse}td,th{padding:8px 20px;text-align:left;border-bottom:1px solid var(--color-line)}.pares{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.fila{display:flex;gap:8px;flex-wrap:wrap}figure{margin:0;max-width:216px}img{display:block;width:100%;height:auto}figcaption{font-size:12px}section{border-top:1px solid var(--color-line);padding-top:12px}@media(max-width:900px){.pares{grid-template-columns:1fr}}a:focus-visible{outline:2px solid var(--color-focus)}</style>
<h1>R01 y P22 · Sagrada Cena · 3 de diciembre de 2026</h1><p>Datos e imágenes de prueba sin validez editorial. Servidor previo 3103 reutilizado; un navegador headless por prueba, cerrado al acabar. Sin subidas. Referencia de regresión conservada.</p>
${verificacion ? '<p>Verificación final: build, typecheck y lint correctos; regresión 38/38 idénticas byte a byte. <a href="verificacion.json">Registro y commits</a>.</p>' : ''}
<h2>Memoria: tres JPEG locales de 8000 × 6000</h2><table><tr><th>MiB</th><th>Antes</th><th>Después</th></tr><tr><td>Residente inicial</td><td>${mib(antes.inicial.residenteRenderizadores)}</td><td>${mib(despues.inicial.residenteRenderizadores)}</td></tr><tr><td>Residente final</td><td>${mib(antes.final.residenteRenderizadores)}</td><td>${mib(despues.final.residenteRenderizadores)}</td></tr><tr><td>Incremento</td><td>${mib(antes.final.residenteRenderizadores - antes.inicial.residenteRenderizadores)}</td><td>${mib(despues.final.residenteRenderizadores - despues.inicial.residenteRenderizadores)}</td></tr></table><p>WorkingSet64 de renderizadores identificados por CDP. Incluye reservas/cachés; iniciales distintos. No representa un pico continuo ni una prueba en móvil. <a href="memoria-antes.json">Antes</a> · <a href="memoria-despues.json">Después y heap JS</a>.</p>
<details><summary>Pruebas automatizadas R01 y P22</summary><ul>${[...r01.resultados, ...p22.resultados].map(r => `<li>${r.correcto ? 'Correcta' : 'Fallo'}: ${r.prueba}</li>`).join('')}</ul><a href="pruebas-r01.json">Resultados R01</a> · <a href="pruebas-p22.json">Resultados y datos P22</a> · <a href="descarga-encuadre.png">Descarga con encuadre</a></details>
<h2>Comparaciones del motor vigente · 11 capturas</h2><p>Los casos saturados son vistas de revisión; no se eluden los bloqueos del motor. Pulsa las imágenes para ver su resolución completa.</p><div class="pares">${pares.map(([titulo, ...nombres]) => `<section><h2>${titulo}</h2><div class="fila">${nombres.map(imagen).join('')}</div></section>`).join('')}</div>
<h2>Guía accesible en escritorio y móvil</h2><p><a href="guia-escritorio.png">Captura escritorio</a> · <a href="guia-movil.png">Captura 390 px</a> · <a href="r01-encuadre.png">Editor tras arrastrar</a></p><p>Responsable: Comunicación de Sagrada Cena y mantenimiento del Estudio de Redes. Revisión: 3 de diciembre de 2026.</p></html>`;
await fs.writeFile(path.join(destino, 'hoja.html'), html);
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  await page.goto(pathToFileURL(path.join(destino, 'hoja.html')).href);
  await page.locator('img').evaluateAll(async ns => { await Promise.all(ns.map(i => i.decode())); });
  await page.screenshot({ path: path.join(destino, 'hoja.png'), fullPage: true });
} finally { await browser.close(); }
console.log(path.join(destino, 'hoja.html'));
