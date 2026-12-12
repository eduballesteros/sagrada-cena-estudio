// Verificación focalizada: nunca ejecuta ni modifica la regresión histórica.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { leerZIPStore } from './leer-zip-store.mjs';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Contratos cerrados y compatibilidad legada, sin ejecutar otros verificadores.
const modulos = new Map();
function cargar(nombre) {
  const archivo = path.resolve('src/components/social-studio', nombre + '.ts');
  if (modulos.has(archivo)) return modulos.get(archivo);
  const exports = {}; modulos.set(archivo, exports);
  const codigo = ts.transpileModule(readFileSync(archivo, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInThisContext(`(function(exports, require) { ${codigo}\n})`, { filename: archivo })(exports, cargar);
  return exports;
}
const { actoCulturalInicial, logoCulturalInicial } = cargar('acto-cultural');
const { validarDatos, leerFicha } = cargar('ficha-trabajo');
const muestraFicha = { datosActoCultural: actoCulturalInicial() };
const datosFicha = { datosActoCultural: { ...actoCulturalInicial(), puntosVenta: [{ id: 'uno', titulo: 'Venta', detalle: 'Horario completo' }], colaboradores: [logoCulturalInicial()] } };
validarDatos(datosFicha, muestraFicha);
for (const alterar of [
  d => { d.datosActoCultural.composicion = 'otra'; },
  d => { d.datosActoCultural.modoFoto = 'otra'; },
  d => { d.datosActoCultural.colaboradores[0].placaOscuro = 'otra'; },
  d => { d.datosActoCultural.colaboradores = Array(3).fill(logoCulturalInicial()); },
  d => { d.datosActoCultural.puntosVenta = Array.from({ length: 5 }, (_, i) => ({ id: String(i), titulo: '', detalle: '' })); },
  d => { delete d.datosActoCultural.puntosVenta[0].detalle; },
  d => { d.datosActoCultural.puntosVenta.push({ ...d.datosActoCultural.puntosVenta[0] }); },
  d => { d.datosActoCultural.fotografia = 'blob:no-admitido'; },
]) {
  const datos = structuredClone(datosFicha); alterar(datos);
  assert.throws(() => validarDatos(datos, muestraFicha));
}
assert.equal(leerFicha(JSON.stringify({ aplicacion: 'Sagrada Cena', version: 1, modelo: 'evento-externo', datos: { blanco: false, fotoCompleta: true }, publicacion: {}, recargar: [] }), 'evento-externo', { blanco: false }).datos.fotoCompleta, true);

const auditoria = path.join(os.tmpdir(), 'estudio-redes-audit');
const salida = path.resolve('.orq/acto-cultural');
await fs.mkdir(salida, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
console.log('Abriendo Chrome para la verificación local…');
const navegador = await chromium.launch({ channel: 'chrome', headless: true, timeout: 30000 });
console.log('Chrome abierto.');
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1100 }, acceptDownloads: true });
pagina.setDefaultTimeout(15000);
const errores = [], escrituras = [], casos = [];
pagina.on('pageerror', e => errores.push(e.message));
pagina.on('request', r => { if (['POST', 'PUT', 'PATCH'].includes(r.method()) && !r.url().includes('/__nextjs')) escrituras.push(r.url()); });
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype;
  const fillText = proto.fillText, drawImage = proto.drawImage, fillRect = proto.fillRect;
  proto.fillRect = function(x, y, w, h) {
    if (w === 1080 && [1350, 1920].includes(h)) this.canvas.tintas = [];
    return fillRect.apply(this, arguments);
  };
  proto.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    this.canvas.tinta = { valor, fuente: this.font, color: this.fillStyle, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent };
    return fillText.apply(this, arguments);
  };
  proto.drawImage = function(fuente, x, y) {
    if ([1080, 2160].includes(this.canvas.width) && fuente.tinta) {
      const t = fuente.tinta;
      const tinta = { ...t, x0: x + t.x0, x1: x + t.x1, y0: y + t.y0, y1: y + t.y1 };
      const luminancia = rgb => rgb.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
      const color = t.color.match(/[a-f\d]{2}/gi).map(c => parseInt(c, 16));
      const lt = luminancia(color);
      const k = this.getTransform().a;
      const px = Math.max(0, Math.floor(tinta.x0 * k)), py = Math.max(0, Math.floor(tinta.y0 * k));
      const w = Math.min(this.canvas.width - px, Math.max(1, Math.ceil((tinta.x1 - tinta.x0) * k)));
      const h = Math.min(this.canvas.height - py, Math.max(1, Math.ceil((tinta.y1 - tinta.y0) * k)));
      const fondo = this.getImageData(px, py, w, h).data;
      let contraste = Infinity;
      for (let i = 0; i < fondo.length; i += 16) {
        const lf = luminancia([fondo[i], fondo[i + 1], fondo[i + 2]]);
        contraste = Math.min(contraste, (Math.max(lt, lf) + .05) / (Math.min(lt, lf) + .05));
      }
      tinta.contraste = contraste;
      (this.canvas.tintas ??= []).push(tinta);
    }
    return drawImage.apply(this, arguments);
  };
});
const esperar = async () => {
  await pagina.waitForFunction(() => document.querySelector('#lienzo')?.getAttribute('aria-busy') === 'false');
  await pagina.waitForTimeout(100);
};
const lienzo = () => pagina.locator('#lienzo canvas').first();
const region = () => pagina.getByRole('region', { name: 'Descargar imágenes', exact: true });
const campo = k => pagina.locator('#acto-cultural-' + k);
async function captura(nombre, formato, exportable) {
  await esperar();
  const resultado = await lienzo().evaluate(c => ({ dimensiones: [c.width, c.height], png: c.toDataURL(), tintas: c.tintas ?? [] }));
  assert.deepEqual(resultado.dimensiones, [1080, formato === '4-5' ? 1350 : 1920]);
  const fin = formato === '4-5' ? 1054 : 1592;
  const editoriales = resultado.tintas.filter(t => t.y0 < fin && !t.valor.includes('SAGRADA CENA'));
  assert(editoriales.length > 3, nombre);
  assert(editoriales.every(t => Number(t.fuente.match(/([\d.]+)px/)[1]) >= 28), nombre + ': mínimo editorial');
  assert(editoriales.every(t => t.x0 >= 79 && t.x1 <= 1001 && t.y0 >= (formato === '4-5' ? 72 : 250) && t.y1 <= fin + 1), nombre + ': zona segura');
  for (let i = 0; i < editoriales.length; i++) for (let j = i + 1; j < editoriales.length; j++) {
    const a = editoriales[i], b = editoriales[j];
    assert(a.x1 <= b.x0 + 1 || b.x1 <= a.x0 + 1 || a.y1 <= b.y0 || b.y1 <= a.y0, `Solape ${nombre}: ${a.valor} / ${b.valor}`);
  }
  assert(!resultado.tintas.some(t => t.valor.includes('Foto:')), 'Crédito vacío sin leyenda');
  assert.equal(resultado.tintas.filter(t => t.valor.includes('Iglesia de')).length, 1, 'Los Terceros solo aparece en la firma');
  assert(resultado.tintas.every(t => t.contraste >= 4.5), nombre + ': contraste compuesto ' + JSON.stringify(resultado.tintas.filter(t => t.contraste < 4.5)));
  const avisos = await pagina.locator('#acto-cultural-avisos').innerText();
  if (exportable) assert(!avisos, nombre + ': ' + avisos);
  await fs.writeFile(path.join(salida, nombre + '.png'), Buffer.from(resultado.png.split(',')[1], 'base64'));
  casos.push({ nombre, exportable: !avisos, avisos, tintas: resultado.tintas });
}
async function descargar(nombre, jpg = false) {
  const evento = pagina.waitForEvent('download');
  if (jpg) await pagina.getByRole('button', { name: 'Descargar esta lámina en JPG', exact: true }).click();
  else await region().getByRole('button', { name: /Descargar (esta lámina|imagen)$/, exact: true }).click();
  const descarga = await evento;
  const archivo = path.join(salida, nombre);
  await descarga.saveAs(archivo);
  return fs.readFile(archivo);
}
try {
  console.log('Abriendo el estudio en 3103…');
  await pagina.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103', { timeout: 45000 });
  console.log('Página abierta.');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  console.log('Estudio preparado.');
  await pagina.locator('#modelo-acto-cultural').click();
  console.log('Editor abierto.');
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  assert.equal(await campo('titulo').inputValue(), '');
  assert.equal(await campo('credito').inputValue(), '');
  console.log('Completando campos…');
  for (const [k, v] of Object.entries({ ciclo: 'Navidad en los Terceros · 2026', titulo: 'Concierto de Navidad', interpretes: 'Orquesta de Cámara de Sevilla', director: 'Dirige: Archil Pochkua', fecha: '2026-12-18', fechaTexto: 'Viernes 18 de diciembre', hora: '20:30 h', donativo: '7 €', beneficio: 'A beneficio del Templo', filaCero: 'Bizum 00527' })) await campo(k).fill(v);
  console.log('Abriendo recursos locales…');
  await pagina.getByLabel(/^Elegir fotografía local/ ).setInputFiles(path.resolve('.orq/plantilla-concierto/orquesta-hd.jpg'));
  await pagina.getByRole('button', { name: 'Añadir colaborador', exact: true }).click();
  await pagina.getByLabel(/^Elegir logotipo 1/ ).setInputFiles(path.resolve('.orq/plantilla-concierto/ocs-logo.png'));
  await pagina.getByLabel(/^Placa del logotipo 1/ ).selectOption('blanca');
  await pagina.getByLabel('Mostrar emblema junto al fin benéfico', { exact: true }).check();
  const ventas = [
    ['Venta directa', 'Templo de Los Terceros (c/ Sol). De martes a sábado, de 11:00 a 13:30 h y de 18:00 a 21:00 h.'],
    ['Día del concierto', 'Las entradas podrán adquirirse en la puerta de acceso por Ponce de León desde dos horas antes del inicio del concierto.'],
  ];
  for (const [i, [titulo, detalle]] of ventas.entries()) {
    await pagina.getByRole('button', { name: 'Añadir punto de venta', exact: true }).click();
    await pagina.locator(`#acto-cultural-venta-${i}-titulo`).fill(titulo);
    await pagina.locator(`#acto-cultural-venta-${i}-detalle`).fill(detalle);
  }
  for (const composicion of ['velo', 'marco', 'cartel']) for (const formato of ['4-5', '9-16']) for (const tema of ['claro', 'oscuro']) {
    await campo('composicion').selectOption(composicion);
    await pagina.getByRole('combobox', { name: /^Formato/ }).selectOption(formato);
    await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
    await campo('carrusel').uncheck();
    await captura(`${composicion}-${formato}-${tema}-unica`, formato, false);
    await campo('carrusel').check();
    await pagina.getByRole('button', { name: '01 · Portada', exact: true }).click();
    await captura(`${composicion}-${formato}-${tema}-01`, formato, true);
    await pagina.getByRole('button', { name: '02 · Entradas y programa', exact: true }).click();
    await captura(`${composicion}-${formato}-${tema}-02`, formato, true);
  }
  await pagina.getByText('Texto para Instagram (pie y texto alternativo)', { exact: true }).click();
  const textos = await pagina.locator('textarea').evaluateAll(lista => lista.map(t => t.value));
  assert(textos.some(t => t.includes('Bizum 00527') && t.includes(ventas[0][1]) && t.includes(ventas[1][1])), 'Publicación completa');
  await descargar('descarga.png');
  const jpg = await descargar('descarga.jpg', true); assert.equal(jpg.readUInt16BE(0), 0xffd8);
  await pagina.getByRole('checkbox', { name: /Alta resolución/ }).check();
  const dos = await descargar('descarga-2x.png');
  assert.equal(dos.readUInt32BE(16), 2160); assert.equal(dos.readUInt32BE(20), 3840);
  await pagina.getByRole('button', { name: '01 · Portada', exact: true }).click();
  await esperar();
  const portadaDos = await descargar('portada-2x.png');
  assert.equal(portadaDos.readUInt32BE(16), 2160);
  const lote = pagina.waitForEvent('download');
  await region().getByRole('button', { name: 'Descargar todas (2)', exact: true }).click();
  const zip = await lote; await zip.saveAs(path.join(salida, 'carrusel-2x.zip'));
  const entradas = leerZIPStore(await fs.readFile(path.join(salida, 'carrusel-2x.zip')));
  assert.equal(entradas.length, 2);
  assert(entradas.every(e => e.nombre.endsWith('-2x.png') && e.bytes.readUInt32BE(16) === 2160));
  await pagina.getByRole('textbox', { name: 'Nombre del proyecto', exact: true }).fill('Verificación acto cultural');
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByRole('button', { name: 'Guardado', exact: true }).waitFor();
  const antes = await lienzo().evaluate(c => c.toDataURL());
  await fs.writeFile(path.join(salida, 'antes-guardar.png'), Buffer.from(antes.split(',')[1], 'base64'));
  await pagina.reload();
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  await pagina.getByRole('article', { name: 'Verificación acto cultural', exact: true }).getByRole('button', { name: 'Abrir', exact: true }).click();
  await esperar();
  const despues = await lienzo().evaluate(c => c.toDataURL());
  await fs.writeFile(path.join(salida, 'despues-abrir.png'), Buffer.from(despues.split(',')[1], 'base64'));
  const diferencia = await pagina.evaluate(async ([a, b]) => {
    const leer = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const ctx = c.getContext('2d'); ctx.drawImage(i, 0, 0); return ctx.getImageData(0, 0, c.width, c.height).data; };
    const x = await leer(a), y = await leer(b); let maximo = 0, fuera = 0;
    for (let i = 0; i < x.length; i += 4) { let d = 0; for (let j = 0; j < 3; j++) d = Math.max(d, Math.abs(x[i + j] - y[i + j])); maximo = Math.max(maximo, d); if (d > 2) fuera++; }
    return { maximo, proporcion: fuera / (x.length / 4) };
  }, [antes, despues]);
  assert(diferencia.proporcion <= .001, 'Guardado restaura píxeles y recursos locales: ' + JSON.stringify(diferencia));
  await pagina.locator('summary').filter({ hasText: 'Más opciones' }).click();
  const fichaDescarga = pagina.waitForEvent('download');
  await pagina.getByRole('button', { name: 'Guardar ficha', exact: true }).click();
  const fichaGuardada = await fichaDescarga; await fichaGuardada.saveAs(path.join(salida, 'ficha.json'));
  const fichaTexto = await fs.readFile(path.join(salida, 'ficha.json'), 'utf8');
  const ficha = JSON.parse(fichaTexto);
  leerFicha(fichaTexto, 'acto-cultural', ficha.datos);
  assert.equal(ficha.datos.datosActoCultural.puntosVenta.length, 2);
  assert.equal(ficha.recargar.length, 2);
  assert(!/(?:blob:|data:image\/)/i.test(JSON.stringify(ficha.datos)));
  await fs.writeFile(path.join(salida, 'publicacion.txt'), ficha.publicacion.pie.texto);
  await pagina.keyboard.press('Escape');
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  // Casos adicionales de opciones: dos logos, programa y recorte por formato.
  await pagina.getByRole('button', { name: 'Añadir colaborador', exact: true }).click();
  await pagina.getByLabel(/^Elegir logotipo 2/).setInputFiles(path.resolve('.orq/plantilla-concierto/ocs-logo.png'));
  await pagina.getByLabel(/^Placa del logotipo 2/).selectOption('papel');
  await campo('programa').fill('Programa de prueba\nPrimera obra\nSegunda obra');
  await pagina.getByRole('button', { name: '02 · Entradas y programa', exact: true }).click();
  await esperar(); assert.equal(await pagina.locator('#acto-cultural-avisos').innerText(), '');
  await pagina.getByRole('button', { name: '01 · Portada', exact: true }).click();
  await campo('modoFoto').selectOption('cubrir');
  await pagina.getByRole('slider', { name: /^Posición vertical/ }).fill('37');
  await pagina.getByRole('combobox', { name: /^Formato/ }).selectOption('4-5');
  assert.equal(await pagina.getByRole('slider', { name: /^Posición vertical/ }).inputValue(), '30');
  await pagina.getByRole('combobox', { name: /^Formato/ }).selectOption('9-16');
  assert.equal(await pagina.getByRole('slider', { name: /^Posición vertical/ }).inputValue(), '37');
  await esperar(); assert.equal(await pagina.locator('#acto-cultural-avisos').innerText(), '');
  await pagina.getByRole('button', { name: 'Retirar colaborador 2', exact: true }).click();
  await pagina.getByRole('button', { name: 'Retirar colaborador 1', exact: true }).click();
  await campo('donativoEtiqueta').fill('Entrada libre'); await campo('donativo').fill('');
  await esperar(); assert((await lienzo().evaluate(c => c.tintas)).some(t => t.valor.includes('Entrada')));
  await campo('titulo').fill('UnaPalabraSinEspacios'.repeat(30));
  await esperar(); assert((await pagina.locator('#acto-cultural-avisos').innerText()).includes('no cabe'));
  assert(await region().getByRole('button', { name: 'Descargar todas (2)', exact: true }).isDisabled());
  // Hoja de contactos con las 36 pruebas, incluidas las vistas bloqueadas por densidad.
  const imagenes = await Promise.all(casos.map(async c => ({ nombre: c.nombre + (c.exportable ? '' : ' · REVISAR'), src: 'data:image/png;base64,' + (await fs.readFile(path.join(salida, c.nombre + '.png'))).toString('base64') })));
  const hoja = await pagina.evaluate(async imagenes => {
    const c = document.createElement('canvas'); c.width = 1800; c.height = 6 * 620;
    const ctx = c.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    ctx.fillStyle = css.getPropertyValue('--color-paper').trim(); ctx.fillRect(0, 0, c.width, c.height);
    for (const [i, dato] of imagenes.entries()) {
      const img = new Image(); img.src = dato.src; await img.decode();
      const x = i % 6 * 300, y = Math.floor(i / 6) * 620, k = Math.min(280 / img.width, 570 / img.height);
      ctx.drawImage(img, x + 10, y + 30, img.width * k, img.height * k);
      ctx.fillStyle = css.getPropertyValue('--color-ink').trim(); ctx.font = '12px ' + css.getPropertyValue('--font-sans').trim(); ctx.fillText(dato.nombre, x + 10, y + 18);
    }
    return c.toDataURL();
  }, imagenes);
  await fs.writeFile(path.join(salida, 'hoja.png'), Buffer.from(hoja.split(',')[1], 'base64'));
  assert.deepEqual(errores, []); assert.deepEqual(escrituras, []);
  await fs.writeFile(path.join(salida, 'resultados.json'), JSON.stringify({ casos, errores, escrituras, diferenciaReapertura: diferencia, contrasteMinimo: Math.min(...casos.flatMap(c => c.tintas.map(t => t.contraste))), comprobaciones: ['Mínimo 28 px editorial', 'Contraste compuesto ≥ 4,5:1', 'Zonas seguras y ausencia de solapes', 'PNG/JPG y PNG 2×', 'Lote ZIP 2×', 'Guardado local con recursos', 'Publicación completa'] }, null, 2));
  console.log(`Verificadas ${casos.length} capturas en ${salida}`);
} catch (e) { console.error((await pagina.locator('body').innerText()).slice(0, 9000)); await pagina.screenshot({ path: path.join(salida, 'error-interfaz.png') }); throw e; } finally { await navegador.close(); }
