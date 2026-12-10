import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { leerZIPStore } from './leer-zip-store.mjs';

// Ejecuta los módulos reales en memoria; simula únicamente las superficies del navegador.
const require = createRequire(import.meta.url), cache = new Map(), entregas = [];
const raiz = path.resolve('src/components/social-studio');
function cargar(nombre) {
  const fichero = path.resolve(raiz, nombre);
  if (cache.has(fichero)) return cache.get(fichero).exports;
  const modulo = { exports: {} }; cache.set(fichero, modulo);
  const codigo = ts.transpileModule(fs.readFileSync(fichero, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  function importar(id) {
    if (id === 'react') return { useState: valor => [valor, () => {}], useEffect: () => {}, useRef: valor => ({ current: valor }) };
    if (id.endsWith('.css')) return { default: {} };
    if (id === './descargas') return {
      ...cargar('descargas.ts'),
      descargarPNG: (blob, nombre) => entregas.push({ blob, nombre }),
    };
    if (id.startsWith('.')) {
      const base = path.resolve(path.dirname(fichero), id);
      return cargar(fs.existsSync(base + '.ts') ? base + '.ts' : base + '.tsx');
    }
    return require(id);
  }
  new Function('require', 'module', 'exports', codigo)(importar, modulo, modulo.exports);
  return modulo.exports;
}
const imagenes = cargar('imagenes-locales.ts');
const originales = new WeakMap(); imagenes.archivoImagen = imagen => originales.get(imagen);
const { iniciarResoluciones, registrarResolucion } = cargar('remuestreo.ts');
const { iniciarEscala } = cargar('escala-lienzo.ts');
const { registrarExportacion } = cargar('originales-exportacion.ts');
const { prepararPNG, useExportarPNG: crearExportadorSimulado } = cargar('useExportarPNG.ts');
function png(w, h) {
  const b = Buffer.alloc(24); Buffer.from('89504e470d0a1a0a', 'hex').copy(b);
  b.write('IHDR', 12); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b;
}
function jpg(w, h) {
  const b = Buffer.from([255, 216, 255, 192, 0, 8, 8, 0, 0, 0, 0, 1]);
  b.writeUInt16BE(h, 7); b.writeUInt16BE(w, 9); return b;
}
function lienzo(escala = 1, dimensiones, mime, perdido = false) {
  const canvas = { width: 1080 * escala, height: 1350 * escala };
  const ctx = { canvas, isContextLost: () => perdido, getTransform: () => ({ a: escala, b: 0, c: 0, d: escala }) };
  canvas.getContext = () => ctx;
  canvas.toBlob = (fin, tipo, calidad) => {
    canvas.calidad = calidad;
    const [w, h] = dimensiones ?? [canvas.width, canvas.height];
    fin(new Blob([tipo === 'image/jpeg' ? jpg(w, h) : png(w, h)], { type: mime ?? tipo }));
  };
  iniciarEscala(canvas, escala); iniciarResoluciones(canvas); return canvas;
}
globalThis.document = { fonts: { ready: Promise.resolve() } };
globalThis.matchMedia = () => ({ matches: false });
for (const escala of [1, 2]) {
  const canvas = lienzo(escala);
  assert.deepEqual(imagenes.dimensionesCabecera(await (await prepararPNG(canvas, 'Fallo')).arrayBuffer()), [1080 * escala, 1350 * escala]);
}
const jpeg = lienzo(); await prepararPNG(jpeg, 'Fallo', 'image/jpeg'); assert.equal(jpeg.calidad, 1);
await assert.rejects(prepararPNG(lienzo(1, undefined, 'image/png'), 'MIME incorrecto', 'image/jpeg'), /MIME incorrecto/);
await assert.rejects(prepararPNG(lienzo(2, [1080, 1350]), 'Fallo'), /No se ha podido preparar a 2×; prueba la descarga normal/);
await assert.rejects(prepararPNG(lienzo(2, undefined, undefined, true), 'Fallo'), /2×/);

let cerrados = 0, decodificados = 0;
globalThis.createImageBitmap = async () => { decodificados++; return { width: 7000, height: 7000, close() { cerrados++; } }; };
function foto(canvas, nombre = 'fotografía', factor = 1.1) {
  const imagen = { naturalWidth: 6336, naturalHeight: 6336, src: nombre };
  originales.set(imagen, new File([png(7000, 7000)], nombre, { type: 'image/png' }));
  registrarResolucion(canvas.getContext(), imagen, factor, nombre); return imagen;
}
const canvas = lienzo(2), trabajo = foto(canvas);
let recuperada;
registrarExportacion(canvas, cambios => { recuperada = cambios.get(trabajo); });
await prepararPNG(canvas, 'Fallo'); assert.equal(recuperada.naturalWidth, 7000); assert.equal(cerrados, 1);
const codificacionFallida = lienzo(2, [1, 1]); foto(codificacionFallida); registrarExportacion(codificacionFallida, () => {});
await assert.rejects(prepararPNG(codificacionFallida, 'Fallo'), /2×/); assert.equal(cerrados, 2);
const suficiente = lienzo(), sinAmpliar = foto(suficiente, 'suficiente', .5);
registrarExportacion(suficiente, cambios => assert.ok(!cambios.has(sinAmpliar)));
await prepararPNG(suficiente, 'Fallo'); assert.equal(decodificados, 2);

let estado = '', error = '';
const exportador = crearExportadorSimulado(valor => { error = valor; }, valor => { estado = valor; });
const lote = lienzo(2); foto(lote, 'fotografía 1'); foto(lote, 'fotografía 2');
registrarExportacion(lote, cambios => assert.equal(cambios.size, 1));
await exportador.exportar(async () => ({ archivos: [{ blob: await prepararPNG(lote, 'Fallo'), nombre: 'lamina.png' }], estado: 'Preparado' }), { escala: 2, mensajeError: 'Fallo' });
assert.match(estado, /fotografía 2: se usa la imagen de trabajo/); assert.equal(cerrados, 3);
const anteriores = entregas.length;
await exportador.exportar(async () => {
  const primero = await prepararPNG(lienzo(2), 'Fallo');
  const segundo = await prepararPNG(lienzo(2, [1, 1]), 'Fallo');
  return { archivos: [{ blob: primero, nombre: '1.png' }, { blob: segundo, nombre: '2.png' }], estado: 'Preparado' };
}, { escala: 2, mensajeError: 'Fallo' });
assert.equal(entregas.length, anteriores); assert.match(error, /2×/);

globalThis.createImageBitmap = async () => { throw new Error('Memoria insuficiente'); };
const respaldo = lienzo(2); foto(respaldo); registrarExportacion(respaldo, () => assert.fail('No debe redibujar sin originales'));
await exportador.exportar(async () => ({ archivos: [{ blob: await prepararPNG(respaldo, 'Fallo'), nombre: 'respaldo.png' }], estado: 'Preparado' }), { escala: 2, mensajeError: 'Fallo' });
assert.match(estado, /se usa la imagen de trabajo/);

const { AvisoResolucion } = cargar('AvisoResolucion.tsx');
const { renderToStaticMarkup } = require('react-dom/server');
const aviso = factor => renderToStaticMarkup(AvisoResolucion({ resultado: { resoluciones: [{ recurso: 'Lámina 2 · fotografía 3', factorAmpliacion: factor, nativos: [400, 400] }] } }));
assert.equal(aviso(1), ''); assert.match(aviso(1.01), /ampliación leve/); assert.match(aviso(1.25), /ampliación leve/);
assert.match(aviso(1.26), /puede perder nitidez/); assert.match(aviso(1.6), /puede perder nitidez/); assert.match(aviso(1.61), /ampliación fuerte/);
assert.match(aviso(2), /Lámina 2 · fotografía 3/);
console.log('Calidad de descargas verificada: MIME, calidad JPG, cabeceras, contexto perdido, originales, presupuesto, liberación, respaldo, lote indivisible y umbrales.');

// Transporte real del lote: STORE conserva nombres y bytes, con una única descarga.
const archivosPrueba = [1, 2, 3].map(i => ({ nombre: `lamina-${i}.png`, blob: new Blob([png(1080, 1350)], { type: 'image/png' }) }));
await exportador.exportar(async progreso => {
  archivosPrueba.forEach((_, i) => progreso(i + 1, archivosPrueba.length));
  assert.match(estado, /Preparando lámina 3 de 3…/);
  return { archivos: archivosPrueba, estado: '' };
}, { mensajeError: 'Fallo' });
assert.equal(entregas.length, anteriores + 2);
assert.equal(entregas.at(-1).nombre, 'sagrada-cena-laminas.zip');
const entradas = leerZIPStore(Buffer.from(await entregas.at(-1).blob.arrayBuffer()));
assert.deepEqual(entradas.map(e => e.nombre), archivosPrueba.map(a => a.nombre));
for (const [i, entrada] of entradas.entries()) assert.deepEqual(entrada.bytes, Buffer.from(await archivosPrueba[i].blob.arrayBuffer()));

// Un equipo híbrido conserva el flujo de escritorio; solo el puntero grueso sin hover abre la hoja.
let tactil = false, solicitud, aperturas = 0, compartidos = 0, cancelarCompartir = false;
globalThis.matchMedia = consulta => ({ matches: tactil && consulta === '(pointer: coarse) and (hover: none)' });
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
  canShare: ({ files }) => files.every(f => f instanceof File),
  share: () => { compartidos++; return cancelarCompartir ? Promise.reject(new DOMException('Cancelado', 'AbortError')) : Promise.resolve(); },
} });
document.dispatchEvent = evento => { aperturas++; solicitud = evento.detail; evento.preventDefault(); return false; };
await exportador.exportar(async () => ({ archivos: archivosPrueba, estado: '' }), { escala: 2, mensajeError: 'Fallo' });
assert.equal(aperturas, 0); assert.equal(compartidos, 0);
assert.equal(entregas.at(-1).nombre, 'sagrada-cena-laminas-2x.zip');
assert.deepEqual(leerZIPStore(Buffer.from(await entregas.at(-1).blob.arrayBuffer())).map(e => e.nombre), ['lamina-1-2x.png', 'lamina-2-2x.png', 'lamina-3-2x.png']);
tactil = true;
const entregasAntesDeHoja = entregas.length;
await exportador.exportar(async () => ({ archivos: archivosPrueba, estado: '' }), { mensajeError: 'Fallo' });
assert.equal(aperturas, 1); assert.equal(compartidos, 0); assert.equal(entregas.length, entregasAntesDeHoja);
const guardado = solicitud.guardar();
assert.equal(compartidos, 1, 'Compartir debe invocarse dentro del gesto, antes de esperar');
assert.equal(await guardado, true);
cancelarCompartir = true;
assert.equal(await solicitud.guardar(), false); assert.match(estado, /Guardado cancelado/);
cancelarCompartir = false;
assert.equal(await solicitud.guardar(), true);
const anterioresZIP = entregas.length;
solicitud.descargarZIP();
assert.equal(entregas.length, anterioresZIP + 1); assert.equal(aperturas, 1, 'ZIP no debe reabrir el modal');
solicitud.cancelar(); assert.match(estado, /Guardado cancelado/);
navigator.canShare = () => false;
await exportador.exportar(async () => ({ archivos: archivosPrueba, estado: '' }), { mensajeError: 'Fallo' });
assert.equal(aperturas, 1); assert.equal(entregas.at(-1).nombre, 'sagrada-cena-laminas.zip');
console.log('Descargas simplificadas verificadas: un ZIP STORE, bytes y nombres, 2×, progreso, escritorio híbrido, compartir síncrono, cancelación, reintento y ZIP directo sin Web Share.');
