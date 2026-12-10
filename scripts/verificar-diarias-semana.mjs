import { leerZIPStore } from './leer-zip-store.mjs';
import { nombreCampo, mismosPixeles, urlEstudio } from './apoyo-verificacion.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

// Las pruebas se guardan fuera del repositorio, junto al instrumental de auditoría.
const salida = path.join(process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit'), 'evidence/diarias-semana');
// Reutiliza el instrumental de auditoría local, sin añadir dependencias al proyecto.
const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
await fs.mkdir(salida, { recursive: true });
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ acceptDownloads: true, viewport: { width: 1440, height: 1100 } });
const casos = [], errores = [];
pagina.on('pageerror', error => errores.push(String(error)));
const esperar = async () => {
  await pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false');
  await pagina.waitForTimeout(120);
};
const pulsar = nombre => pagina.getByRole('button', { name: nombre, exact: true }).click();
const campo = id => pagina.locator('#texto-' + id);
const png = async () => { await esperar(); return Buffer.from((await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL())).split(',')[1], 'base64'); };
const existe = async ruta => fs.access(ruta).then(() => true, () => false);
const leerSecciones = async () => pagina.locator('#secciones-dia li').evaluateAll(nodos => nodos.map(li => ({
  tipo: li.querySelector('select')?.value ?? '',
  titulo: li.querySelector('input')?.value ?? '',
  texto: li.querySelector('textarea')?.value ?? '',
})));
const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const nombres = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'].map(d => 'agenda-diaria-historia-' + d + '-9-16.png');
const textos = [], imagenes = [];
try {
  await pagina.goto(urlEstudio);
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  await pagina.getByRole('button', { name: /^Agenda semanal / }).click();
  await pagina.locator('#fecha-semana').fill('2026-11-30');
  await pulsar('Cargar semana habitual');
  await pulsar('2 · Semana');
  await pulsar('Aplicar horario de temporada revisado');
  await pagina.getByRole('button', { name: /^Añadir acto a Lunes/ }).click();
  await pagina.locator('#secciones-0 li').last().locator('textarea').fill('Priostía 19:00 h');
  await pagina.getByRole('button', { name: /^Añadir acto a Martes/ }).click();
  await pagina.locator('#secciones-1 li').last().locator('textarea').fill('*Santa Misa revisada 20:30 h');
  await pagina.locator('#cabecera-1').fill('Martes revisado');
  const semanal = await png();
  await pulsar('Sacar agendas diarias');
  for (let i = 0; i < 7; i++) {
    await pulsar(`${i + 1} · ${dias[i]}`);
    const secciones = await leerSecciones();
    textos.push({ title: await campo('title').inputValue(), details: await campo('details').inputValue(), secciones });
    const espera = pagina.waitForEvent('download');
    await esperar(); await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).click();
    const descarga = await espera;
    assert.equal(descarga.suggestedFilename(), nombres[i]);
    await descarga.saveAs(path.join(salida, nombres[i]));
    const bytes = await fs.readFile(path.join(salida, nombres[i]));
    assert.equal(bytes.readUInt32BE(16), 1080); assert.equal(bytes.readUInt32BE(20), 1920);
    assert.ok(await mismosPixeles(bytes, await png())); imagenes.push(bytes);
  }
  const aperturaDe = t => t.secciones.find(s => s.tipo === 'templo' || s.tipo === 'apertura' || /templo|apertura/i.test(s.titulo))?.texto ?? '';
  assert.ok(textos[0].secciones.some(s => s.texto.includes('Priostía 19:00 h')));
  assert.ok(textos[1].secciones.some(s => s.texto.includes('Santa Misa revisada 20:30 h')));
  assert.equal(aperturaDe(textos[0]), 'Cerrado');
  assert.equal(aperturaDe(textos[5]), '10:30-13:30 y 19:00-21:00 h');
  assert.equal(aperturaDe(textos[6]), '11:00-14:00 h');
  casos.push({ caso: 'Semana del 30/11, edición semanal y siete descargas individuales', resultado: 'Fechas, apertura y actos correctos; siete PNG de 1080 × 1920 con nombres ordenables' });
  await pulsar('2 · Martes');
  const ultimaMartes = pagina.locator('#secciones-dia li').last();
  const textoMartesOriginal = await ultimaMartes.locator('textarea').inputValue();
  await ultimaMartes.locator('textarea').fill('Edición solo del martes');
  await pulsar('3 · Miércoles'); assert.deepEqual(await leerSecciones(), textos[2].secciones);
  await pulsar('Volver a la semanal'); assert.ok(semanal.equals(await png()));
  await pulsar('Revisar las siete diarias'); await pulsar('2 · Martes');
  assert.equal(await pagina.locator('#secciones-dia li').last().locator('textarea').inputValue(), 'Edición solo del martes');
  await pagina.locator('#secciones-dia li').last().getByRole('button', { name: /^Restaurar texto del modelo:/ }).click();
  assert.equal(await pagina.locator('#secciones-dia li').last().locator('textarea').inputValue(), textoMartesOriginal);
  assert.equal(await pagina.locator('#secciones-dia li').last().locator('textarea').evaluate(e => e === document.activeElement), true);
  casos.push({ caso: 'Edición independiente y restauración', resultado: 'Semanal idéntica en bytes, miércoles intacto; martes restaurado con foco en el campo' });
  const descargas = [];
  const recibir = d => descargas.push(d);
  pagina.on('download', recibir); await pulsar('Descargar todas (7)');
  await pagina.waitForFunction(() => [...document.querySelectorAll('[role=status]')].some(e => e.textContent.includes('7 imágenes se han enviado a descargas en un ZIP')));
  await pagina.waitForTimeout(600);
  assert.equal(descargas.length, 1);
  const entradas = leerZIPStore(await fs.readFile(await descargas[0].path()));
  assert.equal(entradas.length, 7);
  for (let i = 0; i < 7; i++) { assert.equal(entradas[i].nombre, nombres[i]); assert.ok(await mismosPixeles(imagenes[i], entradas[i].bytes)); }
  pagina.off('download', recibir);
  casos.push({ caso: 'Descargar todas (7)', resultado: 'Un ZIP STORE con siete imágenes, nombres y píxeles coincidentes con las descargas individuales' });
  await pulsar('Volver a la semanal');
  await pagina.locator('#secciones-1 li').last().locator('textarea').fill('Acto cambiado 20:00 h');
  await pagina.getByRole('status').filter({ hasText: 'Las diarias ya sacadas no se han actualizado' }).waitFor();
  await pulsar('Revisar las siete diarias'); await pulsar('2 · Martes'); assert.equal(await pagina.locator('#secciones-dia li').last().locator('textarea').inputValue(), textoMartesOriginal);
  await pulsar('Volver a sacar desde la semanal'); await pagina.getByRole('alertdialog').waitFor();
  await pulsar('Conservar las diarias'); assert.equal(await pagina.locator('#secciones-dia li').last().locator('textarea').inputValue(), textoMartesOriginal);
  await pulsar('Volver a sacar desde la semanal'); await pulsar('Confirmar y volver a sacar');
  await pulsar('2 · Martes'); assert.ok((await leerSecciones()).some(s => s.texto.includes('Acto cambiado 20:00 h')));
  casos.push({ caso: 'Cambio semanal y regeneración', resultado: 'Aviso visible; cancelar conserva, confirmar sustituye con los datos actuales' });
  await pulsar('4 · Jueves'); await pagina.locator('#secciones-dia li').last().locator('textarea').fill(Array(40).fill('Culto de prueba 20:30 h').join('\n')); await esperar();
  assert.ok(await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).isDisabled());
  assert.ok(await pagina.getByRole('button', { name: 'Descargar todas (7)', exact: true }).isDisabled());
  assert.ok((await pagina.locator('ul').allTextContents()).some(t => t.includes('Jueves:')));
  await pulsar('1 · Lunes'); await esperar();
  assert.ok(await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).isEnabled());
  assert.ok(await pagina.getByRole('button', { name: 'Descargar todas (7)', exact: true }).isDisabled());
  casos.push({ caso: 'Día que no cabe', resultado: 'Jueves señalado; descarga individual del jueves y conjunta bloqueadas; lunes descargable' });
  await pagina.getByRole('radio', { name: 'Foto más visible', exact: true }).check();
  await pagina.locator('summary').filter({ hasText: 'Fondos patrimoniales' }).click();
  await pulsar('Nuestra Señora del Subterráneo · luto'); await esperar();
  await pulsar('Volver a la semanal');
  assert.ok(await pagina.getByRole('radio', { name: 'Foto más visible', exact: true }).isChecked());
  assert.equal(await pagina.getByRole('button', { name: 'Nuestra Señora del Subterráneo · luto', exact: true }).getAttribute('aria-pressed'), 'true');
  await pagina.locator('label').filter({ hasText: /^Horario aprobado de temporada/ }).locator('select').selectOption('Verano');
  await pulsar('Revisar las siete diarias');
  await pulsar('Volver a sacar desde la semanal'); await pulsar('Confirmar y volver a sacar');
  await pulsar('7 · Domingo'); assert.equal(aperturaDe({ secciones: await leerSecciones() }), '11:30-13:30 h');
  await pulsar('Volver a la semanal'); await pagina.locator('#fecha-semana').fill('2026-12-07');
  await pagina.getByRole('status').filter({ hasText: 'Las diarias ya sacadas no se han actualizado' }).waitFor();
  await pulsar('Volver a sacar desde la semanal'); await pulsar('Confirmar y volver a sacar');
  assert.equal(await campo('details').inputValue(), 'Lunes 7 de diciembre');
  casos.push({ caso: 'Fondo, velo, temporada y cambio de semana', resultado: 'Fondo y Marcado compartidos; regenerar incorpora Verano y las fechas de la nueva semana' });
  await pulsar('Capilla Sacramental de Los Terceros');
  await pagina.getByRole('radio', { name: 'Equilibrado', exact: true }).check(); await esperar();
  // La diaria suelta hereda la misma sesión semanal activa y produce los mismos 7 PNG.
  const fechasSesion = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];
  const imagenesSesion = [];
  for (let i = 0; i < 7; i++) {
    await pulsar(`${i + 1} · ${dias[i]}`);
    imagenesSesion.push(await png());
  }
  await pulsar('← Cambiar modelo');
  if (await pagina.getByRole('dialog').count()) await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click();
  await pagina.getByRole('button', { name: /^Agenda diaria / }).click();
  await pagina.locator('label').filter({ hasText: /^Horario aprobado de temporada/ }).locator('select').selectOption('Verano');
  for (let i = 0; i < 7; i++) {
    await pagina.locator('input[type=date]').fill(fechasSesion[i]);
    assert.ok(await mismosPixeles(imagenesSesion[i], await png()), dias[i]);
  }
  casos.push({ caso: 'Comparación con Agenda diaria suelta', resultado: '7/7 PNG idénticos en píxeles con los mismos datos de sesión' });
  const dirDiariaV2 = path.join(auditoria, 'evidence/agenda-diaria-v2');
  if (await existe(dirDiariaV2)) {
    await pagina.reload();
    await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
    await pagina.getByRole('button', { name: /^Agenda diaria / }).click();
    let diarios = 0;
    for (const temporada of ['Invierno', 'Verano']) {
      await pagina.locator('label').filter({ hasText: /^Horario aprobado de temporada/ }).locator('select').selectOption(temporada);
      for (const fecha of ['2026-11-30', '2026-12-01', '2026-12-05', '2026-12-06']) {
        await pagina.locator('input[type=date]').fill(fecha);
        const referencia = await fs.readFile(path.join(dirDiariaV2, temporada + '-' + fecha + '.png'));
        assert.ok(referencia.equals(await png()), temporada + ' ' + fecha);
        diarios++;
      }
    }
    casos.push({ caso: 'Regresión de Agenda diaria suelta', resultado: `${diarios}/8 idénticos byte a byte a las evidencias previas: lunes, martes, sábado y domingo en ambas temporadas` });
  } else {
    casos.push({ caso: 'Regresión de Agenda diaria suelta', resultado: 'Omitida: no existen evidencias históricas en evidence/agenda-diaria-v2' });
  }
  const raiz = path.join(auditoria, 'evidence');
  const hashes = [];
  if (await existe(path.join(raiz, 'fondos-serie-antes')) && await existe(path.join(raiz, 'fondos-serie-despues'))) {
    for (const nombre of (await fs.readdir(path.join(raiz, 'fondos-serie-antes'))).filter(n => n.endsWith('.png'))) {
      const antes = await fs.readFile(path.join(raiz, 'fondos-serie-antes', nombre));
      const despues = await fs.readFile(path.join(raiz, 'fondos-serie-despues', nombre));
      assert.ok(antes.equals(despues), nombre);
      hashes.push({ nombre, sha256: createHash('sha256').update(despues).digest('hex') });
    }
    casos.push({ caso: 'Regresión de 29 combinaciones y dos láminas semanales', resultado: `${hashes.length}/31 idénticas byte a byte` });
  } else {
    casos.push({ caso: 'Regresión de 29 combinaciones y dos láminas semanales', resultado: 'Omitida: no existen evidencias históricas en evidence/fondos-serie-antes' });
  }
  await fs.writeFile(path.join(salida, 'regresion-sha256.json'), JSON.stringify(hashes, null, 2));
  await pagina.setViewportSize({ width: 1890, height: 550 });
  await pagina.setContent('<html lang="es"><body style="margin:0;display:flex">' + imagenes.map((bytes, i) => `<div style="width:270px;text-align:center"><p>${dias[i]}</p><img width="270" height="480" src="data:image/png;base64,${bytes.toString('base64')}"></div>`).join('') + '</body></html>');
  await pagina.screenshot({ path: path.join(salida, 'hoja-contactos.png') });
  assert.deepEqual(errores, []);
  await fs.writeFile(path.join(salida, 'resultados.json'), JSON.stringify({ chrome: await navegador.version(), casos, errores }, null, 2));
  console.log(JSON.stringify(casos, null, 2));
} finally { await navegador.close(); }
