// Comprueba fichas reales mediante descarga y selector local; evidencias fuera del repositorio.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'm06');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const errores = [], casos = [], envios = [];
async function guardar(p) { const espera = p.waitForEvent('download'); await p.getByRole('button', { name: 'Guardar ficha', exact: true }).click(); const archivo = await espera; return fs.readFile(await archivo.path(), 'utf8'); }
async function abrir(p, contenido) { await p.getByLabel('Archivo de ficha de trabajo', { exact: true }).setInputFiles(archivo(contenido)); const confirmar = p.getByRole('button', { name: 'Descartar y cambiar a la ficha seleccionada', exact: true }); await confirmar.click(); await espera(p); }
const nombres = ['Culto con Titular', 'Evento con inscripción', 'Campaña', 'Crónica', 'Domingo y oración', 'Evento externo', 'Agenda semanal', 'Agenda diaria', 'Convocatoria', 'libre', 'libre-M02', 'libre-M02B', 'libre-M03', 'libre-M04', 'libre-M05', 'libre-M06'];
const espera = async p => { await p.waitForFunction(() => [...document.querySelectorAll('[aria-busy]')].every(n => n.getAttribute('aria-busy') !== 'true')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); };
const png = async p => { await espera(p); return p.locator('#lienzo canvas').evaluate(c => c.toDataURL()); };
const archivo = (contenido, nombre = 'ficha.json') => ({ name: nombre, mimeType: 'application/json', buffer: Buffer.from(contenido) });
try {
  for (const nombre of nombres) {
    console.log('M06: ' + nombre);
    const p = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
    p.on('request', r => { if (!['GET', 'HEAD'].includes(r.method()) && !r.url().includes('/__nextjs')) envios.push(r.url()); });
    p.on('pageerror', e => errores.push(nombre + ': ' + e));
    await p.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103');
    await p.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
    await p.getByRole('button', { name: nombre.startsWith('libre') ? 'Abrir composición libre' : new RegExp('^' + nombre + ' '), exact: nombre.startsWith('libre') }).click();
    await espera(p);
    if (nombre.startsWith('libre-')) {
      await p.locator('label').filter({ hasText: /^Plantilla oficial/ }).locator('select').selectOption(nombre.slice(6));
      if (await p.getByRole('dialog').count()) await p.getByRole('button', { name: /^Descartar y cambiar a / }).click();
      await espera(p);
    }
    const texto = p.locator('section textarea:visible, section input[type="text"]:visible, section input:not([type]):visible').first();
    await texto.fill('Prueba M06');
    const borrador = p.getByText('Texto para Instagram (pie y texto alternativo)', { exact: true });
    if (await borrador.count()) { await borrador.click(); await p.getByLabel('Pie de publicación', { exact: true }).fill('Texto aprobado M06'); }
    const antes = await png(p);
    const descarga = p.waitForEvent('download', { timeout: 10000 });
    await p.getByRole('button', { name: 'Guardar ficha', exact: true }).click();
    const descargado = await descarga;
    const ruta = path.join(destino, nombre + '.json'); await descargado.saveAs(ruta);
    const contenido = await fs.readFile(ruta, 'utf8'), ficha = JSON.parse(contenido);
    assert.equal(ficha.version, 1); assert.equal(ficha.aplicacion, 'Sagrada Cena');
    assert.ok(!/blob:|data:image/.test(contenido));
    await texto.fill('Trabajo que se debe conservar');
    const cambiado = await png(p);
    const entrada = p.getByLabel('Archivo de ficha de trabajo', { exact: true });
    const textoLargo = structuredClone(ficha);
    if (textoLargo.datos.text) textoLargo.datos.text.title = 'x'.repeat(161);
    else if (textoLargo.datos.texto) textoLargo.datos.texto.title = 'x'.repeat(161);
    else if (textoLargo.datos.evento) textoLargo.datos.evento.titulo = 'x'.repeat(161);
    else textoLargo.datos.titulo = 'x'.repeat(161);
    for (const malo of [JSON.stringify(textoLargo), '{', JSON.stringify({ ...ficha, modelo: 'inexistente' }), JSON.stringify({ ...ficha, version: 999 }), JSON.stringify({ ...ficha, datos: { ...ficha.datos, desconocido: 'x' } }), ' '.repeat(512 * 1024 + 1)]) {
      await entrada.setInputFiles(archivo(malo));
      await p.getByRole('alert').filter({ hasText: 'Se conserva tu trabajo en curso' }).waitFor();
      assert.equal(await png(p), cambiado, nombre + ': archivo inválido conserva PNG');
    }
    await entrada.setInputFiles(archivo(contenido));
    await p.getByRole('dialog').waitFor();
    await p.getByRole('button', { name: 'Conservar mi trabajo', exact: true }).click();
    assert.equal(await png(p), cambiado);
    await entrada.setInputFiles(archivo(contenido));
    await p.getByRole('button', { name: 'Descartar y cambiar a la ficha seleccionada', exact: true }).click();
    await p.getByRole('status').filter({ hasText: 'Ficha abierta' }).waitFor();
    assert.equal(await png(p), antes, nombre + ': PNG idéntico tras guardar y abrir');
    if (await borrador.count()) assert.equal(await p.getByLabel('Pie de publicación', { exact: true }).inputValue(), 'Texto aprobado M06');
    if (['Culto con Titular', 'Evento con inscripción'].includes(nombre)) {
      for (const acto of ['Triduo', 'Quinario', 'Besamanos', 'Función principal', 'Misa de Hermandad', 'Cabildo General']) {
        await p.getByLabel('Plantilla de acto frecuente', { exact: true }).selectOption(acto);
        await p.getByRole('dialog').waitFor();
        await p.getByRole('button', { name: 'Conservar mi trabajo', exact: true }).click();
        assert.equal(await png(p), antes);
        await p.getByLabel('Plantilla de acto frecuente', { exact: true }).selectOption(acto);
        await p.getByRole('button', { name: 'Descartar y cambiar a la plantilla ' + acto, exact: true }).click();
        const guardar = p.waitForEvent('download'); await p.getByRole('button', { name: 'Guardar ficha', exact: true }).click();
        const d = await guardar; const contenidoActo = JSON.parse(await fs.readFile(await d.path(), 'utf8'));
        if (nombre === 'Culto con Titular') {
          assert.equal(contenidoActo.datos.text.eyebrow, acto);
          for (const k of ['details', 'openingHours', 'reference', 'title', 'body', 'rows']) assert.equal(contenidoActo.datos.text[k], '');
          assert.equal(contenidoActo.datos.day, '');
          if (['Triduo', 'Quinario'].includes(acto)) assert.equal(contenidoActo.datos.programaCulto.dias.length, acto === 'Triduo' ? 3 : 5);
        } else {
          assert.equal(contenidoActo.datos.evento.titulo, acto);
          for (const k of ['fecha', 'fechaTexto', 'hora', 'lugar', 'salida', 'vuelta', 'pago', 'limite', 'limiteTexto']) assert.equal(contenidoActo.datos.evento[k], '');
        }
        await entrada.setInputFiles(archivo(contenido));
        await p.getByRole('button', { name: 'Descartar y cambiar a la ficha seleccionada', exact: true }).click();
        await espera(p);
      }
    }
    // Otra composición prueba fondos, encuadres, carruseles y láminas ocultas.
    const rica = structuredClone(ficha), d = rica.datos;
    d.tema = d.tema === 'claro' ? 'oscuro' : 'claro';
    if ('formato' in d) d.formato = '9-16';
    if ('format' in d) d.format = '9-16';
    for (const k of ['zoom', 'positionX', 'positionY', 'posicion']) if (k in d) d[k] = k === 'zoom' ? 1.37 : 28;
    if ('credit' in d) d.credit = 'Crédito de prueba';
    if (d.encuadresCulto) for (const e of Object.values(d.encuadresCulto)) Object.assign(e, { zoom: 1.37, positionX: 43, positionY: 28 });
    if ('fondo' in d) { d.fondo = 'damasco-burdeos'; if ('liso' in d) d.liso = false; if ('fondoLiso' in d) d.fondoLiso = false; }
    if ('simbolo' in d) d.simbolo = 'escudo';
    if (d.encuadres) for (const e of Object.values(d.encuadres)) Object.assign(e, { zoom: 1.37, positionX: 43, positionY: 28 });
    if (d.evento) { d.evento.carrusel = true; d.evento.modalidad = 'entrada'; d.evento.titulo = 'Acto de prueba'; d.pagina = 1; }
    if (d.fotos) { for (const e of Object.values(d.fotos[0].encuadres)) { e.zoom = 1.47; e.posicion = 23; } d.fotos.push({ ...structuredClone(d.fotos[0]), id: 2, credito: 'Crédito adicional' }); d.activa = 2; }
    if (nombre === 'Culto con Titular') { d.programaCulto = { dias: [{ id: 'dia-3', dia: 'Día de prueba', actos: 'Santa Misa' }], lema: '' }; d.laminaCulto = 1; d.text.eyebrow = 'Triduo'; d.text.title = 'Titular de prueba'; d.weeklyTexts = [d.text, d.text]; }
    if (nombre === 'Agenda semanal') {
      d.week = '2026-11-30'; d.seriesView = true; d.seriesSlide = 2; d.template = 'M07'; d.variant = 0; d.format = '9-16';
      d.seriesDates = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];
      d.seriesTexts = d.seriesDates.map((fecha, i) => ({ ...d.text, title: 'Agenda diaria', details: fecha, secciones: [{ id: 'prueba-' + i, tipo: 'culto', titulo: 'Culto', texto: 'Acto de prueba ' + i }] })); d.text = d.seriesTexts[2];
    }
    await abrir(p, JSON.stringify(rica));
    const ricoAntes = await png(p), ricoJSON = await guardar(p);
    await abrir(p, contenido); await abrir(p, ricoJSON);
    assert.equal(await png(p), ricoAntes, nombre + ': composición ampliada idéntica');
    assert.deepEqual(JSON.parse(await guardar(p)).datos, JSON.parse(ricoJSON).datos, nombre + ': todos los campos conservados');
    // La fotografía local nunca viaja en el JSON ni en una petición.
    if (nombre === 'Culto con Titular') await p.getByRole('button', { name: '01 · Portada', exact: true }).click();
    if (nombre === 'Evento con inscripción') await p.getByRole('button', { name: '01 · Evento y precios', exact: true }).click();
    const imagen = p.locator('input[type=file][accept*=image]').first();
    if (await imagen.count()) {
      await imagen.setInputFiles(path.resolve('public/images/titulares/encarnacion/imagen-2026.webp'));
      await espera(p); const fotoAntes = await png(p); const conFoto = await guardar(p); const guardada = JSON.parse(conFoto);
      assert.ok(guardada.recargar.length > 0); assert.ok(!/blob:|data:image/.test(conFoto));
      await abrir(p, conFoto); await p.getByRole('status').filter({ hasText: 'Vuelve a cargar' }).waitFor();
      await imagen.setInputFiles(path.resolve('public/images/titulares/encarnacion/imagen-2026.webp'));
      assert.equal(await png(p), fotoAntes, nombre + ': recargar original conserva encuadre y PNG');
    }
    casos.push({ modelo: nombre, pngIdentico: true, rechazoSinPerdida: true });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => window.scrollTo(0, 0));
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nombre + ': sin desbordamiento horizontal');
    const selectorLocal = p.waitForEvent('filechooser');
    await p.getByRole('button', { name: 'Abrir ficha', exact: true }).click();
    await (await selectorLocal).setFiles(archivo(contenido));
    const dialogo = p.getByRole('dialog'); await dialogo.waitFor();
    const caja = await dialogo.boundingBox(); assert.ok(caja.x >= 0 && caja.y >= 0 && caja.x + caja.width <= 391 && caja.y + caja.height <= 845);
    await p.keyboard.press('Escape');
    assert.ok(await p.getByRole('button', { name: 'Abrir ficha', exact: true }).evaluate(n => n === document.activeElement));
    await p.screenshot({ path: path.join(destino, nombre + '.png'), fullPage: true });
    await p.close();
  }
  assert.deepEqual(errores, []); assert.deepEqual(envios, []);
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ casos, errores }, null, 2));
  console.log('M06: 16/16 casos de modelos y plantillas, PNG idénticos, rechazo sin pérdida y 12 actos comprobados.');
} finally { await navegador.close(); }
