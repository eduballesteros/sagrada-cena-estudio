// Casos límite de la primera tanda funcional; no modifica la referencia visual.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
try {
  await pagina.route('**/__agy_07/*.js', async ruta => {
    const nombre = path.basename(new URL(ruta.request().url()).pathname, '.js');
    const fuente = await fs.readFile(`src/components/social-studio/${nombre}.ts`, 'utf8');
    const js = ts.transpileModule(fuente, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/from '(\.\/[\w-]+)'/g, "from '$1.js'");
    await ruta.fulfill({ contentType: 'text/javascript', body: js });
  });
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  const resultados = await pagina.evaluate(async () => {
    const motor = await import('/__agy_07/render.js');
    const { emptyText, SEDE_CANONICA } = await import('/__agy_07/model.js');
    const css = getComputedStyle(document.querySelector('main'));
    const fuentes = { display: css.getPropertyValue('--font-serif').trim(), text: css.getPropertyValue('--font-sans').trim(), editorial: css.getPropertyValue('--font-editorial').trim() };
    const cargar = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
    const [crest, texture, parish, photo] = await Promise.all(['/images/institucional/escudo.webp', '/images/terceros/capilla-sacramental.webp', '/images/institucional/emblema-parroquia-san-roman.webp', '/images/titulares/encarnacion/imagen-2026.webp'].map(cargar));
    const recursos = { crest, texture, parish, photo }, paleta = motor.readPalette(document.querySelector('main'));
    await document.fonts.ready;
    const pintar = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function(valor, x, y) {
      const m = this.measureText(valor);
      (this.canvas.tintas ??= []).push({ valor, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent });
      return pintar.apply(this, arguments);
    };
    const resultados = [];
    for (const format of ['4-5', '9-16']) for (const tema of ['claro', 'oscuro']) {
      const base = { template: 'M01', variant: 0, format, tema, zoom: 1, positionY: 18, opacity: .88, credit: 'Archivo', cultoTitular: true, cultoComposicion: 'banda', text: { ...emptyText, eyebrow: 'Solemne Triduo', title: 'Señor de la Sagrada Cena', details: '7 de diciembre', openingHours: '20:00 h', rows: 'Lunes: Santa Misa', reference: 'Santa Iglesia Catedral' } };
      for (const [nombre, cambios, campo] of [
        ['banda válida y lugar distinto', {}, null],
        ['cuatro actos', { text: { ...base.text, rows: 'Lunes: Santa Misa\nMartes: Santa Misa\nMiércoles: Santa Misa\nJueves: Santa Misa' } }, 'rows'],
        ['fecha excesiva', { text: { ...base.text, details: 'Fecha '.repeat(80) } }, 'details'],
        ['título excesivo', { text: { ...base.text, title: 'W'.repeat(200) } }, 'title'],
        ['título en más de tres líneas', { text: { ...base.text, title: 'Sagrada Cena '.repeat(40) } }, 'title'],
        ['crédito excesivo', { credit: 'Archivo '.repeat(60) }, 'credit'],
        ['lugar excesivo', { text: { ...base.text, reference: 'Templo '.repeat(60) } }, 'reference'],
      ]) {
        const c = document.createElement('canvas'), avisos = motor.renderComposition(c, { ...base, ...cambios }, recursos, paleta, fuentes);
        resultados.push({ nombre, format, tema, campo, avisos: Array.from(avisos), tintas: c.tintas, ancho: c.width, alto: c.height });
      }
      for (const credit of ['Archivo', 'Archivo fotográfico de la Hermandad de la Sagrada Cena', 'W'.repeat(300)]) {
        const c = document.createElement('canvas'), avisos = motor.renderComposition(c, { ...base, cultoComposicion: 'sangre', credit, text: { ...base.text, reference: SEDE_CANONICA } }, recursos, paleta, fuentes);
        resultados.push({ nombre: 'pie común', format, tema, credit, campo: credit.length > 200 ? 'credit' : null, avisos: Array.from(avisos), tintas: c.tintas, ancho: c.width, alto: c.height });
      }
    }
    // Comprueba el ciclo real del enlace con el reloj de revocación interceptado.
    const { descargarPNG } = await import('/__agy_07/descargas.js');
    const crear = URL.createObjectURL, revocar = URL.revokeObjectURL, click = HTMLAnchorElement.prototype.click, reloj = window.setTimeout;
    const descargas = [], revocadas = [], pendientes = [];
    URL.createObjectURL = () => 'blob:prueba-' + descargas.length;
    URL.revokeObjectURL = url => revocadas.push(url);
    HTMLAnchorElement.prototype.click = function() { descargas.push({ conectado: this.isConnected, nombre: this.download }); };
    window.setTimeout = (fn, ms) => { pendientes.push({ fn, ms }); return 1; };
    try { for (let i = 0; i < 7; i++) descargarPNG(new Blob(), `prueba-${i}.png`); }
    finally { URL.createObjectURL = crear; URL.revokeObjectURL = revocar; HTMLAnchorElement.prototype.click = click; window.setTimeout = reloj; }
    return { resultados, descargas, revocadas, demoras: pendientes.map(p => p.ms), enlaces: document.querySelectorAll('a[download]').length };
  });
  for (const caso of resultados.resultados) {
    const etiqueta = `${caso.nombre} ${caso.format} ${caso.tema}`;
    assert.equal(caso.ancho, 1080, etiqueta);
    assert.equal(caso.alto, caso.format === '4-5' ? 1350 : 1920, etiqueta);
    if (caso.campo) assert.ok(caso.avisos.some(a => a.field === caso.campo), etiqueta + JSON.stringify(caso.avisos));
    else {
      assert.equal(caso.avisos.length, 0, etiqueta + JSON.stringify(caso.avisos));
      if (caso.nombre.startsWith('banda')) assert.ok(caso.tintas.some(t => t.valor === 'Santa Iglesia Catedral'), etiqueta);
      if (caso.nombre === 'pie común') {
        const sede = caso.tintas.find(t => t.valor.includes('Iglesia Ntra'));
        const credito = caso.tintas.find(t => t.valor.startsWith('Foto:'));
        assert.ok(credito.x0 >= sede.x1 + 20, etiqueta + ': sede y crédito separados');
        assert.ok(credito.x1 <= 1000 && credito.y1 <= (caso.format === '4-5' ? 1278 : 1816), etiqueta);
      }
    }
  }
  assert.equal(resultados.descargas.length, 7);
  assert.ok(resultados.descargas.every(d => d.conectado));
  assert.ok(resultados.demoras.every(ms => ms >= 60_000));
  assert.equal(resultados.revocadas.length, 0);
  assert.equal(resultados.enlaces, 0);
  await fs.writeFile(path.join(raiz, 'agy-07-resultados.json'), JSON.stringify(resultados, null, 2));
  console.log(`${resultados.resultados.length} casos de banda y pie; 7 enlaces conectados y vigentes durante 60 segundos.`);
  const abrir = async nombre => {
    await pagina.goto('http://127.0.0.1:3103');
    await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
    await pagina.getByRole('button', { name: new RegExp('^' + nombre + ' ') }).click();
  };
  const quieto = () => pagina.waitForFunction(() => document.querySelector('#lienzo[aria-busy], #lienzo [aria-busy]')?.getAttribute('aria-busy') === 'false');
  const descarga = () => pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ });
  await abrir('Culto con Titular');
  await pagina.locator('#texto-title').fill('Señor de la Sagrada Cena');
  await pagina.locator('#texto-eyebrow').fill('Solemne Triduo');
  await pagina.getByRole('checkbox', { name: /^Añadir lámina 2/ }).check();
  await pagina.locator('#programa-dia-0').fill('Lunes 7');
  await pagina.locator('#programa-actos-0').fill('20:00 Santa Misa');
  await quieto();
  assert.ok(await descarga().isEnabled(), 'F04: programa sin foto habilitado');
  const programaPNG = pagina.waitForEvent('download');
  await descarga().click();
  assert.ok((await programaPNG).suggestedFilename().endsWith('.png'));
  await pagina.getByRole('button', { name: '01 · Portada', exact: true }).click();
  await quieto();
  assert.ok(await descarga().isDisabled(), 'F04: portada sin foto bloqueada');
  await pagina.locator('#photo').setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
  await pagina.getByRole('combobox', { name: 'Composición de portada', exact: true }).selectOption('banda');
  await pagina.locator('#texto-rows').fill('Lunes: Santa Misa\nMartes: Santa Misa\nMiércoles: Santa Misa\nJueves: Santa Misa');
  await quieto();
  assert.ok(await descarga().isDisabled(), 'F01: banda desbordada bloqueada en el editor');
  assert.ok(await pagina.locator('#resumen-problemas').getByText(/Los actos o el lugar no caben/).isVisible(), 'F01: aviso visible');

  await abrir('Agenda semanal');
  await pagina.locator('input[type=date]').first().fill('2026-11-30');
  await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
  await pagina.getByText('Pegar la semana con | (opcional)', { exact: true }).click();
  await pagina.locator('#semana-sintaxis').fill('Jueves 3 | Santa Misa 20:30 h');
  await pagina.locator('#cabecera-3').fill('Festividad del Corpus');
  await pagina.getByRole('button', { name: 'Aplicar horario de temporada revisado', exact: true }).click();
  await pagina.locator('#cabecera-3').fill('Corpus Christi');
  assert.match(await pagina.locator('#semana-sintaxis').inputValue(), /Corpus Christi.*Santa Misa 20:30 h/, 'F05: conserva los actos por índice');

  await abrir('Evento con inscripción');
  await pagina.locator('#evento-titulo').fill('Encuentro');
  await quieto();
  assert.ok(await descarga().isEnabled());
  const archivo = pagina.locator('input[type=file][accept*=image]').first();
  await archivo.setInputFiles({ name: 'no-admitida.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') });
  await pagina.getByRole('alert').filter({ hasText: 'La imagen anterior se conserva' }).waitFor();
  await quieto();
  assert.ok(await descarga().isEnabled(), 'F06: el error de imagen no bloquea la exportación');
  assert.equal(await archivo.inputValue(), '', 'F06: selector local reiniciado');
  const eventoPNG = pagina.waitForEvent('download');
  await descarga().click();
  await eventoPNG;
  await pagina.getByRole('alert').filter({ hasText: 'La imagen anterior se conserva' }).waitFor({ state: 'hidden' });
  await pagina.getByText('¿Necesitas una ilustración con IA? Copiar texto base', { exact: true }).click();
  const copiar = pagina.getByRole('button', { name: 'Copiar texto', exact: true });
  await pagina.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.textContent === 'Copiar texto' && !b.disabled));
  await pagina.locator('#evento-nota').fill('Nota extensa de prueba. '.repeat(400));
  await quieto();
  assert.ok(await descarga().isDisabled());
  await pagina.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.textContent === 'Copiar texto' && b.disabled));
  assert.ok(await copiar.isDisabled(), 'F07: no copia una composición que desborda');

  for (const [nombre, prefijo] of [['Campaña', 'campana'], ['Evento externo', 'externo']]) {
    await abrir(nombre);
    await pagina.locator(`#${prefijo}-title`).fill('Encuentro');
    await pagina.locator('input[type=date]').first().fill('2026-12-07');
    await quieto();
    // Fuerza un fallo de exportación reversible y comprueba la recuperación.
    await pagina.evaluate(() => { window.toBlobOriginal = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = callback => callback(null); });
    await descarga().click();
    await pagina.getByRole('alert').filter({ hasText: /No se puede descargar el PNG|No se puede preparar el PNG/ }).waitFor();
    await pagina.evaluate(() => { HTMLCanvasElement.prototype.toBlob = window.toBlobOriginal; });
    const png = pagina.waitForEvent('download');
    await descarga().click();
    await png;
    await pagina.getByRole('alert').filter({ hasText: /No se puede descargar el PNG|No se puede preparar el PNG/ }).waitFor({ state: 'hidden' });
    if (prefijo === 'campana') {
      await pagina.getByRole('button', { name: '2 · Historia 9:16', exact: true }).click();
      let encontrado = false;
      for (let longitud = 300; longitud <= 1800; longitud += 100) {
        await pagina.locator('#campana-body').fill('Texto de prueba para la nota. '.repeat(Math.ceil(longitud / 29)));
        await quieto();
        if (await descarga().isEnabled() && await pagina.getByRole('button', { name: 'Descargar todas (2)', exact: true }).isDisabled()) { encontrado = true; break; }
      }
      assert.ok(encontrado, 'F08: formato activo válido y pareja bloqueada por el inactivo');
      assert.ok(await pagina.getByText(/^La otra lámina no cabe:/).isVisible());
    }
  }
  console.log('F04–F08: programa sin foto, agenda con cabecera libre, recuperación de errores, asistente y validación de pareja correctos.');
} finally { await navegador.close(); }
