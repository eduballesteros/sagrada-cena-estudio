// Auditoría del modelo nuevo mediante formulario y descargas reales. Evidencias fuera del repositorio.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'agenda-culto');
await fs.mkdir(destino, { recursive: true });
await fs.mkdir('.orq/agenda-culto', { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const resultados = [], errores = [], peticiones = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (r.method() === 'POST') peticiones.push(r.url()); });
await pagina.addInitScript(() => {
  const original = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function(texto, x, y, ...resto) {
    if (this.canvas.closest('#lienzo')) {
      const m = this.measureText(texto);
      (window.tintasAgenda ??= []).push({ texto, fuente: this.font, color: this.fillStyle, x, arriba: y - m.actualBoundingBoxAscent, abajo: y + m.actualBoundingBoxDescent, derecha: x + m.actualBoundingBoxRight });
    }
    return original.call(this, texto, x, y, ...resto);
  };
});
const quieto = async () => { await pagina.locator('#lienzo[aria-busy="false"]').waitFor(); await pagina.waitForTimeout(100); };
const campo = n => n === 'Hora (obligatoria)' ? pagina.locator('textarea[id$="-hora"]') : n === 'Descripción (obligatoria)' ? pagina.locator('textarea[id$="-descripcion"]') : n === 'Nota en cursiva (opcional)' ? pagina.locator('textarea[id$="-nota"]') : pagina.getByLabel(n, { exact: true });
const tramos = [
  ['10:30–14:30', 'Besamanos', ''],
  ['12:00', 'Eucaristía, oficiada por nuestro párroco D. Francisco Blanc Castán', '(cantado por el coro de Campanilleros de la Hermandad)'],
  ['16:00–16:30', 'Oración ante Nuestra Señora', ''],
  ['16:30–20:30', 'Besamanos', ''], ['20:30', 'Santa Misa', ''],
];
async function rellenarTramo(valores) {
  await pagina.getByRole('button', { name: 'Añadir tramo horario', exact: true }).click();
  for (const [i, nombre] of ['Hora (obligatoria)', 'Descripción (obligatoria)', 'Nota en cursiva (opcional)'].entries()) await campo(nombre).last().fill(valores[i]);
}
async function guardar(nombre, exportar = true) {
  await quieto();
  const boton = pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true });
  assert.equal(await boton.isEnabled(), exportar, nombre);
  const datos = await pagina.locator('#lienzo canvas').evaluate(c => ({ png: c.toDataURL(), ancho: c.width, alto: c.height }));
  const bytes = Buffer.from(datos.png.split(',')[1], 'base64');
  await fs.writeFile(path.join(destino, nombre + '.png'), bytes);
  if (exportar) {
    const [descarga] = await Promise.all([pagina.waitForEvent('download'), boton.click()]);
    const archivo = path.join(destino, descarga.suggestedFilename());
    await descarga.saveAs(archivo);
    assert.deepEqual(await fs.readFile(archivo), bytes);
    assert.equal(bytes.readUInt32BE(16), 1080); assert.equal(bytes.readUInt32BE(20), datos.alto);
  }
  const avisos = await pagina.locator('#agenda-culto-avisos').innerText();
  resultados.push({ nombre, ancho: datos.ancho, alto: datos.alto, descarga: exportar, avisos });
  return bytes;
}
try {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.locator('#modelo-agenda-culto').click(); await quieto();
  for (const nombre of ['Día y número', 'Mes', 'Subtítulo del culto', 'Sede / lugar', 'Crédito fotográfico (opcional)']) assert.equal(await campo(nombre).inputValue(), '');
  assert.equal(await campo('Hora (obligatoria)').count(), 0);
  assert.equal(await pagina.getByRole('button', { name: 'Claro', exact: true }).getAttribute('aria-pressed'), 'true');
  await campo('Fecha del culto').fill('2026-12-08');
  assert.equal(await campo('Día y número').inputValue(), 'Martes 8'); assert.equal(await campo('Mes').inputValue(), 'de diciembre');
  await campo('Día y número').fill('Martes 8 · edición'); await campo('Formato').selectOption('9-16');
  assert.equal(await campo('Día y número').inputValue(), 'Martes 8 · edición');
  await campo('Formato').selectOption('4-5'); await campo('Día y número').fill('Martes 8');
  await campo('Subtítulo del culto').fill('Devoto besamanos a Nuestra Señora del Subterráneo');
  await campo('Sede / lugar').fill('Iglesia Ntra Sra de Consolación (Los Terceros)');
  await campo('Crédito fotográfico (opcional)').fill('Autoría de prueba');
  for (const tramo of tramos) await rellenarTramo(tramo);
  await guardar('sin-fotografia');
  const penumbra = await pagina.locator('#lienzo canvas').evaluate(c => Array.from(c.getContext('2d').getImageData(10, 10, 1, 1).data));
  assert.deepEqual(penumbra, [28, 19, 17, 255]);
  // El recurso de archivo es Encarnación: se identifica su advocación sin atribuirle otra imagen.
  await campo('Subtítulo del culto').fill('Devoto besamanos a Nuestra Señora de la Encarnación');
  await pagina.locator('input[type=file]').setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp'); await quieto();
  for (const tema of ['claro', 'oscuro']) {
    await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
    for (const formato of ['4-5', '9-16']) {
      await campo('Formato').selectOption(formato);
      await pagina.evaluate(() => { window.tintasAgenda = []; });
      // Una edición idéntica no fuerza render: alternar un carácter y restaurarlo.
      await campo('Mes').fill('de diciembre '); await quieto(); await pagina.evaluate(() => { window.tintasAgenda = []; }); await campo('Mes').fill('de diciembre');
      const nombre = `referencia-${tema}-${formato}`, bytes = await guardar(nombre);
      await fs.writeFile(path.join('.orq/agenda-culto', nombre + '.png'), bytes);
      const tintas = await pagina.evaluate(() => window.tintasAgenda);
      assert(tintas.length > 10);
      assert(tintas.every(t => /editorial/.test(t.fuente) && t.x >= 610 && t.derecha <= 1039 && t.arriba >= (formato === '9-16' ? 250 : 52) - .01 && t.abajo <= (formato === '9-16' ? 1776 : 1298)), JSON.stringify(tintas));
      assert(tintas.some(t => /italic/.test(t.fuente) && t.texto.includes('Campanilleros')));
      await fs.writeFile(path.join(destino, nombre + '-tintas.json'), JSON.stringify(tintas, null, 2));
    }
  }
  // Encuadre propio por formato, conservado al volver.
  await campo('Formato').selectOption('4-5'); await campo('Zoom').fill('1.4');
  await campo('Formato').selectOption('9-16'); assert.equal(await campo('Zoom').inputValue(), '1');
  await campo('Zoom').fill('1.8'); await campo('Formato').selectOption('4-5'); assert.equal(await campo('Zoom').inputValue(), '1.4');
  // Orden y retirada mediante controles del editor.
  await pagina.getByRole('button', { name: 'Bajar tramo 1', exact: true }).click();
  assert.equal(await campo('Hora (obligatoria)').first().inputValue(), '12:00');
  await pagina.getByRole('button', { name: 'Subir tramo 2', exact: true }).click();
  await rellenarTramo(['21:00', 'Oración de clausura y despedida de los fieles', '']);
  for (const formato of ['4-5', '9-16']) { await campo('Formato').selectOption(formato); await guardar('denso-' + formato); }
  await campo('Descripción (obligatoria)').last().fill('Texto extenso de prueba. '.repeat(85));
  for (const formato of ['4-5', '9-16']) { await campo('Formato').selectOption(formato); await guardar('desbordamiento-' + formato, false); assert.match(await pagina.locator('#agenda-culto-avisos').innerText(), /tamaño mínimo/); }
  for (let i = 6; i > 3; i--) await pagina.getByRole('button', { name: `Quitar tramo ${i}`, exact: true }).click();
  for (const entrada of await campo('Nota en cursiva (opcional)').all()) await entrada.fill('');
  for (const formato of ['4-5', '9-16']) { await campo('Formato').selectOption(formato); await guardar('breve-' + formato); }
  await campo('Fecha del culto').fill(''); await campo('Día y número').fill('Martes 8'); await campo('Mes').fill('de diciembre');
  assert.match(await pagina.locator('section').first().innerText(), /agenda-culto-historia-9-16.png/);
  await campo('Crédito fotográfico (opcional)').fill('Crédito largo '.repeat(13)); await quieto(); assert.equal(await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).isEnabled(), false);
  const contrastes = await pagina.evaluate(() => {
    const css = getComputedStyle(document.querySelector('canvas'));
    const color = n => css.getPropertyValue('--color-' + n).trim();
    const luminancia = hex => { const canales = hex.slice(1).match(/../g).map(c => parseInt(c, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return canales[0] * .2126 + canales[1] * .7152 + canales[2] * .0722; };
    return [['paper', 'ink', 'burgundy', 'muted'], ['burgundy-deep', 'on-dark', 'gold-light', 'on-dark-muted']].flatMap(([fondo, ...textos]) => textos.map(texto => { const a = luminancia(color(fondo)), b = luminancia(color(texto)); return { fondo, texto, relacion: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }; }));
  });
  assert(contrastes.every(c => c.relacion >= 4.5)); assert.deepEqual(errores, []); assert.deepEqual(peticiones, []);
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ resultados, contrastes, errores, peticiones, foto: 'Archivo local de Nuestra Señora de la Encarnación; sin referencia fotográfica del Subterráneo disponible.', comprobaciones: ['Inicio vacío', 'Fecha castellana y edición manual', 'PNG descargados idénticos al lienzo', 'Fuentes, tinta y zonas seguras medidas', 'Sin fotografía', 'Encuadres independientes', 'Reordenación y eliminación', 'Denso y breve', 'Desbordamiento y crédito bloquean', 'Sin subida de fotos'] }, null, 2));
  console.log(`Agenda de culto: ${resultados.length} casos verificados. ${destino}`);
} catch (error) { await pagina.screenshot({ path: path.join(destino, 'fallo.png'), fullPage: true }); console.error(errores); throw error; } finally { await navegador.close(); }
