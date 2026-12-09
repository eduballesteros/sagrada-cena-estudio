// Verificación automatizada del Emblema parroquial en todos los editores del Estudio de Redes.
// Uso: ESTUDIO_URL=http://127.0.0.1:3106 node scripts/verificar-emblema-parroquial.mjs

import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const url = process.env.ESTUDIO_URL || 'http://127.0.0.1:3106';

const { chromium } = await import(
  pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href
);

function hashDataUrl(dataUrl) {
  return createHash('sha256').update(dataUrl).digest('hex').slice(0, 16);
}

async function esperarLienzoEstable(page) {
  await page.waitForSelector('canvas', { state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const busy = document.querySelector('[aria-busy="true"]');
    const canvas = document.querySelector('canvas');
    return !busy && canvas && canvas.width === 1080 && canvas.height >= 1350;
  }, { timeout: 15000 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

async function hashLienzo(page) {
  await esperarLienzoEstable(page);
  const dataUrl = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    return canvas.toDataURL('image/png');
  });
  return hashDataUrl(dataUrl);
}

async function volverAlInicio(page) {
  const botonVolver = page.locator('button', { hasText: /Cambiar modelo|Volver/ }).first();
  await botonVolver.click();
  // Si aparece el diálogo de cambios sin guardar, confirmar descarte
  const descartar = page.locator('dialog[open] button', { hasText: /Continuar|Descartar|Salir|Cambiar/ }).first();
  if (await descartar.isVisible({ timeout: 500 }).catch(() => false)) {
    await descartar.click();
  }
  await page.waitForSelector('#modelos-inicio', { timeout: 10000 });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
const page = await context.newPage();

const erroresConsola = [];
page.on('console', msg => { if (msg.type() === 'error') erroresConsola.push(msg.text()); });
page.on('pageerror', err => erroresConsola.push(err.message));

try {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('#modelos-inicio', { timeout: 15000 });
  // Esperar a que las fuentes e imágenes oficiales terminen de cargar
  await page.waitForFunction(() => {
    const status = document.querySelector('[role="status"]');
    return status && !status.textContent?.includes('Cargando las fuentes');
  }, { timeout: 20000 });

  const editores = [
    { nombre: 'Composición libre (SocialStudio)', selector: '#composicion-libre', probarPosiciones: true },
    { nombre: 'Culto con Titular (SocialStudio)', selector: '#modelo-culto-titular', probarPosiciones: false },
    { nombre: 'Convocatoria (SocialStudio)', selector: '#modelo-convocatoria', probarPosiciones: true },
    { nombre: 'Agenda semanal (SocialStudio)', selector: '#modelo-agenda-semanal', probarPosiciones: false },
    { nombre: 'Agenda diaria (SocialStudio)', selector: '#modelo-agenda-diaria', probarPosiciones: false },
    { nombre: 'Evento con inscripción (EventEditor)', selector: '#modelo-evento-inscripcion', probarPosiciones: true },
    { nombre: 'Agenda especial de culto (AgendaCultoEditor)', selector: '#modelo-agenda-culto', probarPosiciones: true },
    { nombre: 'Crónica (CronicaEditor)', selector: '#modelo-cronica', probarPosiciones: false },
    { nombre: 'Campaña (CampanaEditor)', selector: '#modelo-campana', probarPosiciones: false },
    { nombre: 'Domingo y oración (DomingoEditor)', selector: '#modelo-domingo-oracion', probarPosiciones: false },
    { nombre: 'Evento externo (ExternoEditor)', selector: '#modelo-evento-externo', probarPosiciones: false },
    { nombre: 'Carrusel editorial (CarruselEditorialEditor)', selector: '#modelo-carrusel-editorial', probarPosiciones: true },
  ];

  const resultados = [];

  for (const ed of editores) {
    await page.click(ed.selector);
    const select = page.locator('select[aria-label^="Emblema parroquial"]');
    await select.waitFor({ state: 'visible', timeout: 10000 });

    const opciones = await select.locator('option').evaluateAll(opts =>
      opts.map(o => ({ value: o.value, text: o.textContent?.trim() }))
    );
    const esperadas = ['ninguno', 'superior-derecha', 'superior-izquierda', 'pie'];
    if (JSON.stringify(opciones.map(o => o.value)) !== JSON.stringify(esperadas)) {
      throw new Error(`Opciones inesperadas en ${ed.nombre}: ${JSON.stringify(opciones)}`);
    }

    const resumen = { editor: ed.nombre, selectorPresente: true, posiciones: null };

    if (ed.probarPosiciones) {
      const hashes = {};
      for (const pos of esperadas) {
        await select.selectOption(pos);
        hashes[pos] = await hashLienzo(page);
      }
      const unicos = new Set(Object.values(hashes));
      if (unicos.size !== 4) {
        throw new Error(`En ${ed.nombre} las 4 posiciones no produjeron 4 PNG distintos: ${JSON.stringify(hashes)}`);
      }
      // Volver a ninguno y verificar que el hash coincide exactamente con el inicial
      await select.selectOption('ninguno');
      const hashVuelta = await hashLienzo(page);
      if (hashVuelta !== hashes.ninguno) {
        throw new Error(`En ${ed.nombre} volver a 'ninguno' no restauró los píxeles exactos.`);
      }
      resumen.posiciones = hashes;
    }

    resultados.push(resumen);
    await volverAlInicio(page);
  }

  // Prueba IndexedDB: guardar un proyecto en Evento con inscripción con emblema 'pie' y reabrirlo
  await page.click('#modelo-evento-inscripcion');
  const selectEvento = page.locator('select[aria-label^="Emblema parroquial"]');
  await selectEvento.waitFor({ state: 'visible' });
  await selectEvento.selectOption('pie');
  await page.fill('input[aria-label="Nombre del proyecto"]', 'Prueba Emblema IDB');
  await page.click('button:has-text("Guardar proyecto")');
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[role="status"]')).some(el => el.textContent?.includes('Proyecto guardado'))
  , { timeout: 10000 });

  await volverAlInicio(page);
  // Abrir el proyecto guardado desde Trabajos guardados
  const tarjeta = page.locator('button, article', { hasText: 'Prueba Emblema IDB' }).first();
  await tarjeta.waitFor({ state: 'visible', timeout: 10000 });
  const botonAbrir = page.locator('article', { hasText: 'Prueba Emblema IDB' }).locator('button:has-text("Abrir")');
  await botonAbrir.click();
  await selectEvento.waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(() => {
    const s = document.querySelector('select[aria-label^="Emblema parroquial"]');
    return s && s.value === 'pie';
  }, { timeout: 10000 });
  const valorIDB = await selectEvento.inputValue();
  if (valorIDB !== 'pie') throw new Error(`IndexedDB no restauró 'pie', devolvió: ${valorIDB}`);

  // Prueba abrir ficha retiro-adviento (con emblemaParroquial: "superior-derecha")
  const rutaRetiro = path.resolve('output/retiro-adviento/ficha-retiro-adviento-evento.json');
  await page.setInputFiles('input[aria-label="Archivo de ficha de trabajo"]', rutaRetiro);
  // Si aparece diálogo de confirmación por cambios o abrir ficha
  const confirmarFicha = page.locator('dialog[open] button', { hasText: /Continuar|Abrir|Cambiar|Descartar/ }).first();
  if (await confirmarFicha.isVisible({ timeout: 500 }).catch(() => false)) {
    await confirmarFicha.click();
  }
  await page.waitForFunction(() => {
    const s = document.querySelector('select[aria-label^="Emblema parroquial"]');
    return s && s.value === 'superior-derecha';
  }, { timeout: 10000 });
  const valorRetiro = await selectEvento.inputValue();
  if (valorRetiro !== 'superior-derecha') {
    throw new Error(`La ficha de Retiro de Adviento no cargó 'superior-derecha', valor: ${valorRetiro}`);
  }
  const hashRetiro = await hashLienzo(page);

  await volverAlInicio(page);

  // Prueba abrir ficha antigua sin emblemaParroquial: ficha-cronica-humildad-y-paciencia.json en Carrusel editorial
  await page.click('#modelo-carrusel-editorial');
  const selectEditorial = page.locator('select[aria-label^="Emblema parroquial"]');
  await selectEditorial.waitFor({ state: 'visible', timeout: 10000 });
  // Cambiamos primero a 'superior-izquierda' para comprobar que al abrir una ficha antigua se resetea a 'ninguno'
  await selectEditorial.selectOption('superior-izquierda');
  const rutaAntigua = path.resolve('output/cronica-humildad-carrusel/ficha-cronica-humildad-y-paciencia.json');
  await page.setInputFiles('input[aria-label="Archivo de ficha de trabajo"]', rutaAntigua);
  const confirmarAntigua = page.locator('dialog[open] button', { hasText: /Descartar/ }).first();
  await confirmarAntigua.waitFor({ state: 'visible', timeout: 10000 });
  await confirmarAntigua.click();
  await page.waitForFunction(() => {
    const s = document.querySelector('select[aria-label^="Emblema parroquial"]');
    const status = Array.from(document.querySelectorAll('[role="status"]')).map(e => e.textContent).join(' ');
    return s && s.value === 'ninguno' && status.includes('Ficha abierta');
  }, { timeout: 10000 });
  const valorAntigua = await selectEditorial.inputValue();
  const alertasAntigua = await page.locator('[role="alert"]').allTextContents();
  if (valorAntigua !== 'ninguno') {
    throw new Error(`La ficha antigua sin emblemaParroquial no reseteó a 'ninguno', valor: ${valorAntigua}`);
  }
  if (alertasAntigua.some(t => t.trim().length > 0)) {
    throw new Error(`Alertas al abrir ficha antigua: ${JSON.stringify(alertasAntigua)}`);
  }

  if (erroresConsola.length > 0) {
    throw new Error(`Errores de consola/página detectados: ${JSON.stringify(erroresConsola)}`);
  }

  console.log(JSON.stringify({
    ok: true,
    editoresVerificados: resultados.length,
    editoresConPruebaVisual: resultados.filter(r => r.posiciones).map(r => r.editor),
    indexedDBRestaurado: valorIDB,
    fichaRetiroAdviento: { valor: valorRetiro, hashLienzo: hashRetiro },
    fichaAntiguaHumildad: { valor: valorAntigua, sinErrores: true },
    erroresConsola: 0,
  }, null, 2));
} finally {
  await browser.close();
}
