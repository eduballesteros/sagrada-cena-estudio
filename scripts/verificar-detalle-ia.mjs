// Verificación automatizada del Detalle ilustrado con IA (Gemini / Nano Banana) en el Estudio de Redes.
// Uso: ESTUDIO_URL=http://127.0.0.1:3107 node scripts/verificar-detalle-ia.mjs

import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const url = process.env.ESTUDIO_URL || 'http://127.0.0.1:3107';

const { chromium } = await import(
  pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href
);

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/** Genera un PNG RGBA válido de 64×64 con un motivo burdeos y oro sobre fondo marfil. */
function generarPngPruebaBase64() {
  const w = 64;
  const h = 64;
  const filas = [];
  for (let y = 0; y < h; y++) {
    const fila = Buffer.alloc(1 + w * 4);
    fila[0] = 0; // sin filtro
    for (let x = 0; x < w; x++) {
      const dx = x - w / 2;
      const dy = y - h / 2;
      const dist = Math.hypot(dx, dy);
      const offset = 1 + x * 4;
      if (dist < 14) {
        // Centro oro #C5A059
        fila[offset] = 0xc5;
        fila[offset + 1] = 0xa0;
        fila[offset + 2] = 0x59;
        fila[offset + 3] = 0xff;
      } else if (dist < 24) {
        // Corona burdeos #800020
        fila[offset] = 0x80;
        fila[offset + 1] = 0x00;
        fila[offset + 2] = 0x20;
        fila[offset + 3] = 0xff;
      } else {
        // Fondo marfil #F7F4EE
        fila[offset] = 0xf7;
        fila[offset + 1] = 0xf4;
        fila[offset + 2] = 0xee;
        fila[offset + 3] = 0xff;
      }
    }
    filas.push(fila);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(Buffer.concat(filas));
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  return png.toString('base64');
}

function hashDataUrl(dataUrl) {
  return createHash('sha256').update(dataUrl).digest('hex').slice(0, 16);
}

async function esperarLienzoEstable(page) {
  await page.waitForSelector('#lienzo canvas', { state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const busy = document.querySelector('[aria-busy="true"]');
    const canvas = document.querySelector('#lienzo canvas');
    return !busy && canvas && canvas.width === 1080 && canvas.height >= 1350;
  }, { timeout: 15000 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

async function hashLienzo(page) {
  await esperarLienzoEstable(page);
  const dataUrl = await page.evaluate(() => {
    const canvas = document.querySelector('#lienzo canvas');
    return canvas.toDataURL('image/png');
  });
  return hashDataUrl(dataUrl);
}

// 1. Verificar GET y POST reales contra el servidor sin GEMINI_API_KEY
const resGet = await fetch(`${url}/api/ia/detalle`);
if (resGet.status !== 200) {
  throw new Error(`GET /api/ia/detalle devolvió HTTP ${resGet.status}, se esperaba 200.`);
}
const jsonGet = await resGet.json();
if (typeof jsonGet.disponible !== 'boolean' || typeof jsonGet.modelo !== 'string' || !jsonGet.modelo) {
  throw new Error(`Respuesta GET /api/ia/detalle inesperada: ${JSON.stringify(jsonGet)}`);
}

const resPostSinClave = await fetch(`${url}/api/ia/detalle`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ descripcion: 'Velas de Adviento', tema: 'claro', estilo: 'editorial' }),
});
const jsonPostSinClave = await resPostSinClave.json();
if (!jsonGet.disponible) {
  if (resPostSinClave.status !== 503) {
    throw new Error(`POST sin GEMINI_API_KEY devolvió HTTP ${resPostSinClave.status}, se esperaba 503.`);
  }
  if (!jsonPostSinClave.error || !jsonPostSinClave.error.includes('GEMINI_API_KEY')) {
    throw new Error(`Mensaje 503 inesperado: ${JSON.stringify(jsonPostSinClave)}`);
  }
}

// 2. Flujo completo en navegador con Playwright
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
const page = await context.newPage();

const erroresConsola = [];
page.on('console', msg => { if (msg.type() === 'error') erroresConsola.push(msg.text()); });
page.on('pageerror', err => erroresConsola.push(err.message));

const pngBase64 = generarPngPruebaBase64();
let llamadasInterceptadas = 0;
const cuerposRecibidos = [];

await page.route('**/api/ia/detalle', async route => {
  if (route.request().method() === 'POST') {
    llamadasInterceptadas++;
    cuerposRecibidos.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        imagenBase64: pngBase64,
        mimeType: 'image/png',
        modelo: 'gemini-3-pro-image-preview',
      }),
    });
    return;
  }
  await route.continue();
});

try {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('#modelos-inicio', { timeout: 15000 });
  await page.waitForFunction(() => {
    const status = document.querySelector('[role="status"]');
    return status && !status.textContent?.includes('Cargando las fuentes');
  }, { timeout: 20000 });

  // Abrir Evento con inscripción (EventEditor)
  await page.click('#modelo-evento-inscripcion');
  await esperarLienzoEstable(page);
  const hashInicial = await hashLienzo(page);

  // Describir, elegir opciones Gemini 3 y generar detalle con IA
  await page.fill('input[aria-label^="Describe el detalle"]', 'Cuatro velas de Adviento encendidas con piñas');
  await page.locator('select[aria-label^="Modelo Gemini 3"]').selectOption('pro');
  await page.locator('select[aria-label^="Proporción del detalle"]').selectOption('4:3');
  await page.locator('select[aria-label^="Resolución de generación"]').selectOption('2K');
  await page.click('button:has-text("Generar detalle con IA (Nano Banana)")');

  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[role="status"]')).some(el => el.textContent?.includes('Detalle generado con IA'))
  , { timeout: 10000 });

  const primerCuerpo = cuerposRecibidos[0];
  if (!primerCuerpo || primerCuerpo.calidad !== 'pro' || primerCuerpo.proporcion !== '4:3' || primerCuerpo.resolucion !== '2K') {
    throw new Error(`Parámetros Gemini 3 inesperados: ${JSON.stringify(primerCuerpo)}`);
  }

  // Probar refinado iterativo del detalle generado por IA
  await page.fill('input[aria-label^="Refinar detalle generado"]', 'Haz las velas más cálidas y quita las piñas');
  await page.click('button:has-text("Aplicar retoque con IA")');
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[role="status"]')).some(el => el.textContent?.includes('Detalle refinado con IA'))
  , { timeout: 10000 });
  const segundoCuerpo = cuerposRecibidos[1];
  if (!segundoCuerpo?.refinar?.imagenBase64 || segundoCuerpo.refinar.mimeType !== 'image/png') {
    throw new Error(`El refinado no envió el detalle generado por IA: ${JSON.stringify(segundoCuerpo)}`);
  }

  const selectPosicion = page.locator('select[aria-label^="Posición del detalle"]');
  const selectTamano = page.locator('select[aria-label^="Tamaño del detalle"]');
  const checkFundir = page.locator('label:has-text("Fundir bordes con el fondo") input[type="checkbox"]');

  const posicionInicialGenerada = await selectPosicion.inputValue();
  if (posicionInicialGenerada !== 'inferior-izquierda') {
    throw new Error(`Posición inicial tras generar esperada 'inferior-izquierda', recibida '${posicionInicialGenerada}'.`);
  }

  const hashConDetalle = await hashLienzo(page);
  if (hashConDetalle === hashInicial) {
    throw new Error('El lienzo no cambió tras generar el detalle ilustrado con IA.');
  }

  // Probar cambio de posición y tamaño
  await selectPosicion.selectOption('superior-derecha');
  const hashSuperiorDerecha = await hashLienzo(page);
  if (hashSuperiorDerecha === hashConDetalle) {
    throw new Error('Cambiar la posición a superior-derecha no cambió el lienzo.');
  }

  await selectPosicion.selectOption('centro-inferior');
  await selectTamano.selectOption('grande');
  const hashCentroGrande = await hashLienzo(page);
  if (hashCentroGrande === hashSuperiorDerecha || hashCentroGrande === hashConDetalle) {
    throw new Error('Cambiar posición/tamaño a centro-inferior + grande no cambió el lienzo.');
  }

  // Guardar proyecto en IndexedDB
  await page.fill('input[aria-label="Nombre del proyecto"]', 'Prueba Detalle IA IDB');
  await page.click('button:has-text("Guardar proyecto")');
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[role="status"]')).some(el => el.textContent?.includes('Proyecto guardado'))
  , { timeout: 10000 });

  // Recargar la página por completo
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('#modelos-inicio', { timeout: 15000 });
  await page.waitForFunction(() => {
    const status = document.querySelector('[role="status"]');
    return status && !status.textContent?.includes('Cargando las fuentes');
  }, { timeout: 20000 });

  // Reabrir desde Trabajos guardados
  const botonAbrir = page.locator('article', { hasText: 'Prueba Detalle IA IDB' }).locator('button:has-text("Abrir")');
  await botonAbrir.waitFor({ state: 'visible', timeout: 10000 });
  await botonAbrir.click();

  await selectPosicion.waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(() => {
    const s = document.querySelector('select[aria-label^="Posición del detalle"]');
    const t = document.querySelector('select[aria-label^="Tamaño del detalle"]');
    return s && s.value === 'centro-inferior' && t && t.value === 'grande';
  }, { timeout: 10000 });

  const posicionRestaurada = await selectPosicion.inputValue();
  const tamanoRestaurado = await selectTamano.inputValue();
  const fundirRestaurado = await checkFundir.isChecked();
  const hashRestaurado = await hashLienzo(page);

  if (posicionRestaurada !== 'centro-inferior' || tamanoRestaurado !== 'grande' || !fundirRestaurado) {
    throw new Error(`Configuración restaurada incorrecta: ${JSON.stringify({ posicionRestaurada, tamanoRestaurado, fundirRestaurado })}`);
  }
  if (hashRestaurado !== hashCentroGrande) {
    throw new Error(`El lienzo restaurado (${hashRestaurado}) no coincide con el guardado (${hashCentroGrande}).`);
  }

  if (erroresConsola.length > 0) {
    throw new Error(`Errores de consola/página detectados: ${JSON.stringify(erroresConsola)}`);
  }

  console.log(JSON.stringify({
    ok: true,
    apiGet: { status: resGet.status, body: jsonGet },
    apiPostSinClave: { status: resPostSinClave.status, error: jsonPostSinClave.error },
    llamadasInterceptadas,
    hashes: {
      inicial: hashInicial,
      generadoInferiorIzquierda: hashConDetalle,
      superiorDerecha: hashSuperiorDerecha,
      centroInferiorGrande: hashCentroGrande,
      restauradoTrasRecarga: hashRestaurado,
    },
    restauracionIDB: {
      posicion: posicionRestaurada,
      tamano: tamanoRestaurado,
      fundir: fundirRestaurado,
      coincideLienzo: hashRestaurado === hashCentroGrande,
    },
    erroresConsola: 0,
  }, null, 2));
} finally {
  await browser.close();
}
