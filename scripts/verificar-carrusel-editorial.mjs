// Verificación funcional y visual del modelo guiado «Carrusel editorial» con contexto aislado.
import assert from 'node:assert/strict';
import { leerZIPStore } from './leer-zip-store.mjs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const dirSalida = path.join(auditoria, 'carrusel-editorial');
await fs.mkdir(dirSalida, { recursive: true });

const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const contexto = await navegador.newContext({ viewport: { width: 1440, height: 1100 }, acceptDownloads: true });
const pagina = await contexto.newPage();

const erroresPagina = [];
const erroresConsola = [];
const escrituras = [];
const resultados = [];

pagina.on('pageerror', e => erroresPagina.push(e.message));
pagina.on('console', m => {
  if (m.type() === 'error') erroresConsola.push(m.text());
});
pagina.on('request', r => {
  if (['POST', 'PUT', 'PATCH'].includes(r.method())) escrituras.push(`${r.method()} ${r.url()}`);
});
pagina.on('dialog', d => d.accept());

const comprobar = (condicion, mensaje) => {
  assert.ok(condicion, mensaje);
  resultados.push(mensaje);
};
const quieto = async () => {
  await pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false');
  await pagina.waitForTimeout(120);
};
const campo = nombre =>
  pagina.getByLabel(nombre, { exact: true })
    .or(pagina.getByLabel(nombre + ' (obligatorio)', { exact: true }))
    .or(pagina.getByLabel(nombre + ' (opcional)', { exact: true }));
const listaTrabajos = () => pagina.getByRole('region', { name: 'Trabajos guardados', exact: true });
const tarjeta = nombre => listaTrabajos().getByRole('article', { name: nombre, exact: true });

async function leerRegistros() {
  return pagina.evaluate(() => new Promise((resolve, reject) => {
    const abrir = indexedDB.open('sagrada-cena-proyectos', 1);
    abrir.onerror = () => reject(abrir.error);
    abrir.onsuccess = () => {
      const db = abrir.result;
      const tx = db.transaction('proyectos');
      const req = tx.objectStore('proyectos').getAll();
      req.onsuccess = async () => {
        resolve(await Promise.all(req.result.map(async p => ({
          id: p.id,
          nombre: p.nombre,
          modelo: p.modelo,
          datos: p.ficha.datos,
          publicacion: p.ficha.publicacion,
          recursos: await Promise.all(p.recursos.map(async r => ({
            clave: r.clave,
            nombre: r.nombre,
            esBlob: r.blob instanceof Blob,
            tamano: r.blob.size,
          }))),
          miniatura: p.miniatura instanceof Blob,
        }))));
      };
      tx.oncomplete = () => db.close();
    };
  }));
}

async function esperarDescargas(accion, esperadas) {
  const capturadas = [];
  const oyente = d => capturadas.push(d);
  pagina.on('download', oyente);
  try {
    await accion();
    const inicio = Date.now();
    while (capturadas.length < esperadas && Date.now() - inicio < 20000) {
      await pagina.waitForTimeout(100);
    }
    assert.equal(capturadas.length, esperadas, `Se esperaban ${esperadas} descargas y llegaron ${capturadas.length}`);
    const nombres = [];
    for (const d of capturadas) {
      const ruta = await d.path();
      const stat = await fs.stat(ruta);
      assert.ok(stat.size > 1000, `Archivo descargado vacío: ${d.suggestedFilename()}`);
      await d.saveAs(path.join(dirSalida, d.suggestedFilename()));
      nombres.push(d.suggestedFilename());
    }
    return nombres;
  } finally {
    pagina.off('download', oyente);
  }
}

try {
  const url = process.env.ESTUDIO_URL || 'http://127.0.0.1:3103';
  await pagina.goto(url);
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });

  // 1. Abrir editor «Carrusel editorial» desde la galería
  await pagina.locator('#modelo-carrusel-editorial').click();
  await pagina.getByRole('heading', { name: 'Carrusel editorial', exact: true }).waitFor();
  comprobar(true, 'Modelo «Carrusel editorial» abierto desde la galería');

  // 2. Abrir la ficha JSON de Humildad y Paciencia
  const rutaFicha = path.resolve('output/cronica-humildad-carrusel/ficha-cronica-humildad-y-paciencia.json');
  await pagina.getByLabel('Archivo de ficha de trabajo', { exact: true }).setInputFiles(rutaFicha);
  await pagina.getByText('Ficha abierta.', { exact: false }).waitFor();
  await quieto();

  // Verificar 5 láminas, tipos y temas
  const tiposEsperados = ['portada', 'cronologia', 'foto-relato', 'foto-relato', 'cierre'];
  const temasEsperados = ['oscuro', 'claro', 'claro', 'claro', 'oscuro'];
  const nav = pagina.getByRole('navigation', { name: 'Láminas del carrusel editorial' });
  comprobar(await nav.getByRole('button').count() === 5, 'La ficha carga exactamente 5 láminas');

  for (let i = 0; i < 5; i++) {
    await nav.getByRole('button').nth(i).click();
    await quieto();
    const tipoActual = await campo('Tipo de lámina').inputValue();
    assert.equal(tipoActual, tiposEsperados[i], `Lámina ${i + 1}: tipo esperado ${tiposEsperados[i]}, obtenido ${tipoActual}`);
    const temaActual = await pagina.getByRole('group', { name: 'Tema de la lámina' })
      .getByRole('button', { name: temasEsperados[i] === 'claro' ? 'Claro' : 'Oscuro', exact: true })
      .getAttribute('aria-pressed');
    assert.equal(temaActual, 'true', `Lámina ${i + 1}: tema esperado ${temasEsperados[i]}`);
  }
  comprobar(true, 'Las 5 láminas coinciden en tipo (portada, cronologia, foto-relato, foto-relato, cierre) y tema (oscuro, claro, claro, claro, oscuro)');

  // 3. Cargar fotografías locales de prueba en las láminas con foto (1, 3 y 4) y ajustar encuadres y créditos
  const fotoPortada = await fs.readFile('public/images/titulares/encarnacion/imagen-2026.webp');
  const fotoDetalle1 = await fs.readFile('public/images/fondos/miniaturas/yeserias-los-terceros.webp');
  const fotoDetalle2 = await fs.readFile('public/images/fondos/miniaturas/capilla-sacramental.webp');

  // Lámina 1 (Portada)
  await nav.getByRole('button').nth(0).click();
  await pagina.locator('#editorial-foto').setInputFiles({ name: 'portada-humildad.webp', mimeType: 'image/webp', buffer: fotoPortada });
  await pagina.getByText('portada-humildad.webp', { exact: true }).waitFor();
  await campo('Zoom').fill('1.18');
  await campo('Zoom').dispatchEvent('change');
  await campo('Posición vertical').fill('28');
  await campo('Posición vertical').dispatchEvent('change');
  await campo('Crédito fotográfico · lámina 1').fill('Archivo Hermandad');

  // Lámina 3 (Foto-relato)
  await nav.getByRole('button').nth(2).click();
  await pagina.locator('#editorial-foto').setInputFiles({ name: 'restauracion-iaph.webp', mimeType: 'image/webp', buffer: fotoDetalle1 });
  await pagina.getByText('restauracion-iaph.webp', { exact: true }).waitFor();
  await campo('Zoom').fill('1.25');
  await campo('Zoom').dispatchEvent('change');
  await campo('Posición vertical').fill('42');
  await campo('Posición vertical').dispatchEvent('change');
  await campo('Crédito fotográfico · lámina 3').fill('IAPH');

  // Lámina 4 (Foto-relato)
  await nav.getByRole('button').nth(3).click();
  await pagina.locator('#editorial-foto').setInputFiles({ name: 'misa-terceros.webp', mimeType: 'image/webp', buffer: fotoDetalle2 });
  await pagina.getByText('misa-terceros.webp', { exact: true }).waitFor();
  await campo('Crédito fotográfico · lámina 4').fill('Hermandad de la Sagrada Cena');
  await quieto();

  // Volver a lámina 1 y guardar capturas previas de las 5 láminas en 4:5
  const lienzosAntes = [];
  for (let i = 0; i < 5; i++) {
    await nav.getByRole('button').nth(i).click();
    await quieto();
    const dataUrl = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL('image/png'));
    lienzosAntes.push(dataUrl);
    await fs.writeFile(path.join(dirSalida, `0${i + 1}-lamina-4-5.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
  }
  await nav.getByRole('button').nth(0).click();
  await quieto();

  // 4. Guardar proyecto en IndexedDB
  await campo('Nombre del proyecto').fill('Humildad y Paciencia · Carrusel editorial');
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByText(/^Guardado en este navegador ·/).waitFor();

  const registrosGuardados = await leerRegistros();
  assert.equal(registrosGuardados.length, 1, 'Debe haber 1 proyecto en IndexedDB');
  const reg = registrosGuardados[0];
  comprobar(reg.modelo === 'carrusel-editorial', 'Modelo guardado en IndexedDB es carrusel-editorial');
  comprobar(reg.recursos.length === 3 && reg.recursos.every(r => r.esBlob && r.tamano > 0), 'Las 3 fotografías locales se guardaron como Blob en IndexedDB');
  comprobar(reg.miniatura, 'Miniatura WebP guardada como Blob');

  // 5. Recargar por completo y reabrir desde Trabajos guardados
  await pagina.reload();
  await listaTrabajos().waitFor();
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  comprobar(await tarjeta('Humildad y Paciencia · Carrusel editorial').isVisible(), 'Proyecto visible en Trabajos guardados tras recarga completa');

  await tarjeta('Humildad y Paciencia · Carrusel editorial').getByRole('button', { name: 'Abrir', exact: true }).click();
  await pagina.getByText('Proyecto abierto con sus imágenes locales.', { exact: false }).waitFor();
  await quieto();

  // Verificar restauración íntegra de las 5 láminas, textos, hitos, temas, fotos y encuadres
  for (let i = 0; i < 5; i++) {
    await nav.getByRole('button').nth(i).click();
    await quieto();
    const dataUrl = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL('image/png'));
    assert.equal(dataUrl, lienzosAntes[i], `Lámina ${i + 1}: el lienzo restaurado debe ser idéntico byte a byte`);
  }

  // Verificar detalles concretos de hitos, encuadres y textos de publicación
  await nav.getByRole('button').nth(0).click();
  await quieto();
  comprobar(await campo('Zoom').inputValue() === '1.18' && await campo('Posición vertical').inputValue() === '28', 'Encuadre de portada restaurado exactamente');
  comprobar(await campo('Crédito fotográfico · lámina 1').inputValue() === 'Archivo Hermandad', 'Crédito de portada restaurado');

  await nav.getByRole('button').nth(1).click();
  await quieto();
  comprobar(await campo('Etiqueta del hito 1').inputValue() === '14 de mayo', 'Hitos de cronología restaurados');
  comprobar(await campo('Descripción del hito 4').inputValue() === 'Veneración en el presbiterio para hermanos y devotos.', 'Último hito restaurado');

  await pagina.getByText('Texto para Instagram (pie y texto alternativo)', { exact: true }).click();
  const pieRestaurado = await campo('Pie de publicación').inputValue();
  const alt1Restaurado = await campo('Texto alternativo · lámina 1').inputValue();
  const alt5Restaurado = await campo('Texto alternativo · lámina 5').inputValue();
  comprobar(pieRestaurado.includes('La vuelta del Santísimo Cristo de Humildad y Paciencia a Los Terceros.'), 'Pie de publicación restaurado');
  comprobar(alt1Restaurado.includes('Lámina 1 de 5') && alt5Restaurado.includes('sagradacenadesevilla.org'), 'Textos alternativos alt-0..alt-4 restaurados');

  // 6. Probar exportación en 4:5 (PNG individual, PNG 2× y ZIP completo)
  const png45 = await esperarDescargas(() => pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).click(), 1);
  comprobar(png45[0].endsWith('-4-5.png') && png45[0].startsWith('carrusel-editorial-publicacion-'), `Descarga PNG 4:5 correcta (${png45[0]})`);

  await pagina.getByRole('checkbox', { name: 'Alta resolución (2×) · para imprimir o archivar', exact: true }).check();
  const doble45 = await esperarDescargas(() => pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).click(), 1);
  comprobar(doble45[0].endsWith('-4-5-2x.png'), 'PNG 2× con nombre correcto');
  await pagina.getByRole('checkbox', { name: 'Alta resolución (2×) · para imprimir o archivar', exact: true }).uncheck();

  const lote45 = await esperarDescargas(() => pagina.getByRole('button', { name: 'Descargar todas (5)', exact: true }).click(), 1);
  comprobar(lote45.length === 1 && lote45[0].endsWith('.zip'), 'Una sola descarga ZIP');
  const entradas = leerZIPStore(await fs.readFile(path.join(dirSalida, lote45[0])));
  comprobar(entradas.length === 5 && entradas[0].nombre.includes('-01-portada-') && entradas[4].nombre.includes('-05-cierre-'), 'ZIP con las cinco láminas en orden');

  // 7. Cambiar a 9:16 y probar exportación sin errores
  await campo('Formato').selectOption('9-16');
  await quieto();
  const dim916 = await pagina.locator('#lienzo canvas').evaluate(c => ({ w: c.width, h: c.height }));
  comprobar(dim916.w === 1080 && dim916.h === 1920, 'Dimensiones exactas 1080 × 1920 en Historia 9:16');

  const png916 = await esperarDescargas(() => pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).click(), 1);
  comprobar(png916[0].endsWith('-9-16.png') && png916[0].startsWith('carrusel-editorial-historia-'), `Descarga PNG 9:16 correcta (${png916[0]})`);

  await pagina.getByRole('checkbox', { name: 'Alta resolución (2×) · para imprimir o archivar', exact: true }).check();
  const doble916 = await esperarDescargas(() => pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).click(), 1);
  comprobar(doble916[0].endsWith('-9-16-2x.png'), 'PNG 2× con nombre correcto');
  await pagina.getByRole('checkbox', { name: 'Alta resolución (2×) · para imprimir o archivar', exact: true }).uncheck();

  comprobar(escrituras.length === 0, 'Sin peticiones POST, PUT ni PATCH al servidor');
  comprobar(erroresPagina.length === 0, 'Sin errores de página');
  comprobar(erroresConsola.length === 0, 'Sin errores de consola');

  console.log(resultados.map((r, i) => `${i + 1}. ${r}`).join('\n'));
  console.log(`Carrusel editorial: ${resultados.length}/${resultados.length} comprobaciones correctas.`);
  console.log(`Capturas guardadas en: ${dirSalida}`);
} catch (error) {
  console.error(error);
  console.error('Errores de página:', erroresPagina);
  console.error('Errores de consola:', erroresConsola);
  await pagina.screenshot({ path: path.join(dirSalida, 'error.png'), fullPage: true });
  process.exitCode = 1;
} finally {
  await navegador.close();
}
