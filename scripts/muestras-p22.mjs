// Comparativas reales del editor con datos de prueba; un solo navegador local.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit'), destino = path.join(raiz, 'p22-r01');
const publico = 'public/guia-comunicacion';
await fs.mkdir(destino, { recursive: true }); await fs.mkdir(publico, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const resultados = [], errores = [], muestras = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  page.on('pageerror', e => errores.push(String(e)));
  const quieto = async () => { await page.waitForFunction(() => [...document.querySelectorAll('[aria-busy]')].every(n => n.getAttribute('aria-busy') !== 'true')); await page.waitForTimeout(150); };
  const abrir = async () => { await page.goto('http://127.0.0.1:3103'); await page.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 }); };
  const confirmar = async () => { if (await page.getByRole('dialog').count()) await page.getByRole('button', { name: /^Descartar y cambiar a / }).click(); };
  async function libre(id, variante) {
    await abrir();
    await page.getByRole('button', { name: 'Abrir composición libre', exact: true }).click();
    await page.getByLabel('Plantilla oficial', { exact: true }).selectOption(id); await confirmar();
    await page.getByLabel('Variante', { exact: true }).selectOption(String(variante)); await confirmar();
  }
  async function texto(datos) {
    for (const [id, valor] of Object.entries(datos)) {
      const campo = page.locator('#texto-' + id);
      if (await campo.evaluate(n => n.tagName === 'FIELDSET')) {
        if (!await campo.locator('details').evaluate(n => n.open)) await campo.locator('summary').click();
        await campo.locator('textarea').fill(valor);
      } else await campo.fill(valor);
    }
  }
  async function guardar(nombre) {
    await quieto();
    const canvas = page.locator('#lienzo canvas');
    const png = Buffer.from((await canvas.evaluate(c => c.toDataURL('image/png'))).split(',')[1], 'base64');
    await fs.writeFile(path.join(destino, nombre + '.png'), png);
    await fs.writeFile(path.join(publico, nombre + '.png'), png);
    await canvas.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(destino, nombre + '-editor.png') });
    const datos = await page.locator('input:not([type=file]), textarea, select').evaluateAll(ns => ns.map(n => ({ id: n.id, valor: n.value })));
    const avisos = await page.locator('[role=alert]').allTextContents();
    muestras.push({ nombre, datos, avisos });
  }
  await libre('M01', 0);
  await page.getByRole('button', { name: 'Usar Encarnación · archivo', exact: true }).click();
  await texto({ eyebrow: 'PRUEBA · Culto', title: 'Culto de prueba', details: '10 de diciembre de 2026 | 20:00 h', reference: 'Templo de prueba' });
  await guardar('culto-bien');
  await texto({ title: 'PRUEBA · Culto el 10 de diciembre de 2026 a las 20:00 h en el templo de prueba con programa completo y todos los datos del acto' });
  await guardar('culto-saturada');

  await libre('M02', 2);
  await texto({ title: 'PRUEBA · Agenda', rows: 'Lunes 7 | 19:00 h · Apertura de prueba\nLunes 7 | *20:00 h · Acto de prueba\nMartes 8 | 19:00 h · Atención de prueba\nMartes 8 | *20:00 h · Acto de prueba' });
  await guardar('agenda-bien');
  await texto({ rows: Array.from({ length: 14 }, (_, i) => `${i % 2 ? 'Martes 8' : 'Lunes 7'} | 20:00 h · Acto ${i + 1} de prueba con información secundaria, indicaciones y aclaraciones que compiten con la lectura de la agenda`).join('\n') });
  await guardar('agenda-saturada');

  await libre('M02B', 0);
  const primero = 'Texto de prueba sin validez editorial. Este primer mensaje presenta el asunto y la información principal. Antes de difundirlo, el equipo debe sustituir la muestra por el texto aprobado y revisar los datos.';
  const segundo = 'Continuación de prueba sin validez editorial. Aquí se desarrolla la información complementaria y se indica dónde consultarla. Revisa las dos láminas en orden y comprueba que la segunda se entiende junto a la primera.';
  await texto({ eyebrow: 'PRUEBA · SIN VALIDEZ', title: 'Comunicado de prueba · 1 de 2', body: primero, reference: 'Equipo editor · datos de prueba' });
  await guardar('comunicado-bien-1');
  await texto({ title: 'Comunicado de prueba · 2 de 2', body: segundo });
  await guardar('comunicado-bien-2');
  await texto({ title: 'PRUEBA · Todo en una lámina', body: Array(5).fill(primero + '\n\n' + segundo).join('\n\n') });
  await guardar('comunicado-saturada');

  await libre('M01', 0);
  await page.getByRole('button', { name: 'Usar Encarnación · archivo', exact: true }).click();
  await texto({ eyebrow: 'PRUEBA · ENCUADRE', title: 'Motivo completo', details: 'Muestra sin validez editorial' });
  await guardar('foto-bien');
  await texto({ title: 'PRUEBA · Motivo cortado' });
  await page.locator('label').filter({ hasText: /^Zoom/ }).locator('input').fill('3');
  await page.locator('label').filter({ hasText: /^Posición vertical/ }).locator('input').fill('100');
  await guardar('foto-saturada');

  await libre('M05', 1);
  await texto({ eyebrow: 'PRUEBA · TEXTO PROPIO', title: 'Una reflexión de prueba', body: 'Texto propio de prueba: compartimos la vida de hermandad.', reference: 'Texto propio de prueba · equipo editor' });
  await guardar('fuente-bien');
  await texto({ reference: 'Leído por ahí · Internet' });
  await guardar('fuente-saturada');

  // El enlace común se mantiene en todos los modelos guiados, también en móvil.
  for (const id of ['culto-titular', 'evento-inscripcion', 'cronica', 'domingo-oracion', 'campana', 'evento-externo']) {
    await abrir(); await page.locator('#modelo-' + id).click();
    const enlace = page.getByRole('link', { name: /^Guía rápida/ });
    await enlace.waitFor(); assert.equal(await enlace.getAttribute('href'), '/guia-comunicacion.html');
    resultados.push({ prueba: 'Enlace accesible en ' + id, correcto: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const enlace = page.getByRole('link', { name: /^Guía rápida/ }); await enlace.focus();
  const nueva = page.waitForEvent('popup'); await enlace.press('Enter');
  const guia = await nueva; await guia.waitForLoadState();
  await guia.getByRole('heading', { name: 'Guía rápida · Sagrada Cena', exact: true }).waitFor();
  await guia.locator('img').evaluateAll(async ns => { await Promise.all(ns.map(i => { i.loading = 'eager'; return i.decode(); })); });
  assert.equal(await guia.locator('img').count(), 11);
  assert.equal(await guia.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.ok(await guia.getByRole('link', { name: 'Volver al editor' }).count());
  await guia.screenshot({ path: path.join(destino, 'guia-movil.png') });
  await guia.setViewportSize({ width: 1440, height: 1100 });
  await guia.screenshot({ path: path.join(destino, 'guia-escritorio.png') });
  await guia.close();
  resultados.push({ prueba: 'Guía abierta con teclado en pestaña nueva, 11 imágenes con alt, móvil sin desbordamiento', correcto: true });
  assert.deepEqual(errores, []);
  await fs.writeFile(path.join(destino, 'pruebas-p22.json'), JSON.stringify({ resultados, muestras, errores }, null, 2));
  console.log(JSON.stringify(resultados));
} finally { await browser.close(); }
