// Comprueba borradores locales, portapapeles, nombres y lotes desde la interfaz real.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'cuarta-tanda');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const errores = [], envios = [], descargas = [], comprobaciones = [];
pagina.on('pageerror', error => errores.push(String(error)));
pagina.on('request', peticion => { if (!['GET', 'HEAD'].includes(peticion.method())) envios.push(peticion.url()); });
pagina.on('download', descarga => descargas.push(descarga));
const registrar = texto => { comprobaciones.push(texto); console.log(texto); };
const quieto = () => pagina.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));
async function abrir(nombre) {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  await pagina.getByRole('button', { name: new RegExp('^' + nombre + ' ') }).click();
  await quieto();
}
const detalles = () => pagina.locator('details').filter({ has: pagina.locator('summary', { hasText: 'Texto para Instagram' }) });
async function lote(cantidad) {
  await quieto();
  const inicio = descargas.length;
  await pagina.getByRole('button', { name: 'Descargar todas las láminas', exact: true }).click();
  await pagina.waitForFunction(() => !document.querySelector('[role="alert"]'));
  for (let intento = 0; intento < 60 && descargas.length < inicio + cantidad; intento++) await pagina.waitForTimeout(100);
  assert.equal(descargas.length - inicio, cantidad);
  for (const descarga of descargas.slice(inicio)) {
    const nombre = descarga.suggestedFilename();
    assert.match(nombre, /^[a-z0-9]+(?:-[a-z0-9]+)*\.png$/);
    assert.match(nombre, /2026-11-30/);
    assert.match(nombre, /(?:4-5|9-16)\.png$/);
    await descarga.saveAs(path.join(destino, nombre));
  }
}
try {
  for (const nombre of ['Agenda semanal', 'Agenda diaria', 'Culto con Titular', 'Convocatoria', 'Evento con inscripción', 'Campaña', 'Evento externo', 'Domingo y oración', 'Crónica']) {
    await abrir(nombre);
    await detalles().locator('summary').click();
    const pie = detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true });
    const inicial = await pie.inputValue();
    assert.ok(!/\d{1,2}:\d{2}/.test(inicial), nombre + ': sin horarios inventados');
    assert.ok(!/Besamanos|Triduo|Vigilia Diocesana/.test(inicial), nombre + ': sin nombres de muestra');
    await pie.fill('Edición manual · ' + nombre);
    await pagina.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async valor => { window.copiaCuarta = valor; } } }));
    await detalles().getByRole('button', { name: 'Copiar pie de publicación', exact: true }).click();
    assert.equal(await pagina.evaluate(() => window.copiaCuarta), 'Edición manual · ' + nombre);
    await pagina.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Portapapeles bloqueado'); }; });
    await detalles().getByRole('button', { name: 'Copiar pie de publicación', exact: true }).click();
    assert.match(await detalles().getByRole('status').last().textContent(), /Selecciona el texto/);
    await pagina.getByRole('button', { name: 'Empezar de nuevo', exact: true }).click();
    await pagina.getByRole('dialog').waitFor();
    await pagina.getByRole('button', { name: 'Conservar mi trabajo', exact: true }).click();
    assert.equal(await pie.inputValue(), 'Edición manual · ' + nombre);
    await pagina.screenshot({ path: path.join(destino, nombre.toLowerCase().replaceAll(' ', '-') + '.png'), fullPage: true });
    registrar(nombre + ': borrador editable, copia y alternativa manual');
  }

  await abrir('Evento con inscripción');
  await pagina.locator('#evento-titulo').fill('Encuentro confirmado');
  await pagina.locator('input[type=date]').first().fill('2026-11-30');
  await pagina.getByRole('combobox', { name: /^Modo de composición/ }).selectOption('dos');
  await detalles().locator('summary').click();
  assert.equal(await detalles().getByRole('textbox', { name: /Texto alternativo/ }).count(), 2);
  assert.match(await detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true }).inputValue(), /Encuentro confirmado/);
  await detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true }).fill('Texto conservado');
  await pagina.locator('#evento-titulo').fill('Encuentro revisado');
  assert.equal(await detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true }).inputValue(), 'Texto conservado');
  assert.match(await detalles().textContent(), /Han cambiado los datos/);
  pagina.once('dialog', dialogo => dialogo.accept());
  await detalles().getByRole('button', { name: 'Regenerar borrador', exact: true }).click();
  assert.match(await detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true }).inputValue(), /Encuentro revisado/);
  await lote(2);
  registrar('Evento: dos descargas, dos textos alternativos, edición conservada y regeneración explícita');
  await pagina.locator('#evento-nota').fill('Nota excesiva '.repeat(400));
  await quieto();
  const inicioEvento = descargas.length;
  await pagina.getByRole('button', { name: 'Descargar todas las láminas', exact: true }).click();
  await pagina.getByRole('alert').filter({ hasText: /Lámina 2/ }).waitFor();
  assert.equal(descargas.length, inicioEvento);
  registrar('Evento: un exceso en la segunda lámina bloquea el lote desde la portada');

  await abrir('Agenda semanal');
  await pagina.locator('#fecha-semana').fill('2026-11-30');
  await pagina.getByRole('button', { name: 'Cargar semana habitual', exact: true }).click();
  await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
  await pagina.locator('#review').check();
  await pagina.getByRole('button', { name: '1 · Portada', exact: true }).click();
  await lote(2);
  registrar('Agenda semanal: dos descargas desde portada, con revisión de la semana');
  await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
  await pagina.locator('#secciones-0 textarea').first().fill('Texto excesivo '.repeat(400));
  await pagina.getByRole('button', { name: '1 · Portada', exact: true }).click();
  await quieto();
  const inicio = descargas.length;
  await pagina.getByRole('button', { name: 'Descargar todas las láminas', exact: true }).click();
  await pagina.getByRole('alert').filter({ hasText: /agenda-semanal/ }).waitFor();
  assert.equal(descargas.length, inicio);
  registrar('Agenda semanal: un exceso en la lámina oculta bloquea todo el lote sin descargas parciales');

  await abrir('Culto con Titular');
  await pagina.locator('input[type=date]').first().fill('2026-11-30');
  await pagina.locator('#texto-eyebrow').fill('Veneración');
  await pagina.locator('#texto-title').fill('Nuestra Señora de la Encarnación');
  await pagina.getByRole('button', { name: 'Usar Encarnación · archivo', exact: true }).click();
  await lote(2);
  await pagina.getByRole('checkbox', { name: /Añadir lámina 2/ }).check();
  await pagina.locator('#programa-dia-0').fill('Lunes 30');
  await pagina.locator('#programa-actos-0').fill('20:00 Veneración');
  await lote(4);
  await detalles().locator('summary').click();
  assert.equal(await detalles().getByRole('textbox', { name: /Texto alternativo/ }).count(), 2);
  assert.match(await detalles().getByRole('textbox', { name: /Texto alternativo · lámina 1/ }).inputValue(), /\[Describe brevemente la fotografía\]/);
  assert.doesNotMatch(await detalles().getByRole('textbox', { name: /Texto alternativo · lámina 2/ }).inputValue(), /\[Describe brevemente/);
  registrar('Culto: pareja y cuatro PNG con programa, fotografía y texto alternativo por lámina');

  await abrir('Convocatoria');
  await detalles().locator('summary').click();
  await detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true }).fill('Texto que se debe limpiar al reiniciar');
  await pagina.getByRole('button', { name: 'Empezar de nuevo', exact: true }).click();
  await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click();
  await detalles().locator('summary').click();
  assert.doesNotMatch(await detalles().getByRole('textbox', { name: 'Pie de publicación', exact: true }).inputValue(), /Texto que se debe limpiar/);
  registrar('El reinicio confirmado limpia también el borrador del editor principal');

  await pagina.route('**/__cuarta/**', async ruta => {
    const nombre = new URL(ruta.request().url()).pathname.split('/').pop().replace(/\.js$/, '');
    const original = await fs.readFile(`src/components/social-studio/${nombre}.ts`, 'utf8');
    const codigo = ts.transpileModule(original, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/from '(\.\/[\w-]+)'/g, "from '$1.js'");
    await ruta.fulfill({ contentType: 'text/javascript', body: codigo });
  });
  const nombres = await pagina.evaluate(async () => {
    const modulos = await Promise.all(['campana', 'cronica', 'domingo-oracion', 'evento-externo', 'evento-inscripcion'].map(nombre => import(`/__cuarta/${nombre}.js`)));
    return ['4-5', '9-16'].flatMap(formato => [modulos[0].nombreCampana('2026-11-30', formato), modulos[1].nombreCronica('2026-11-30', formato, 1, 3), modulos[2].nombreDomingo('2026-11-30', formato, 1, true), modulos[3].nombreExterno('2026-11-30', formato), modulos[4].nombreEvento({ fecha: '2026-11-30', carrusel: true }, formato, 1)]);
  });
  for (const nombre of nombres) assert.match(nombre, /^[a-z0-9-]+-(publicacion|historia)-2026-11-30(?:-[a-z0-9-]+)?-(4-5|9-16)\.png$/);
  registrar('Diez nombres de exportación normalizados, con fecha y formato');
  assert.deepEqual(errores, []);
  // La navegación de desarrollo puede consultar recursos; ninguna prueba genera envíos.
  assert.deepEqual(envios, []);
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ comprobaciones, nombres, descargas: descargas.map(d => d.suggestedFilename()), errores, envios }, null, 2));
} finally { await navegador.close(); }
