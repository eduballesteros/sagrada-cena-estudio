// Contrato de fichas, recursos y operaciones de láminas; sin navegador ni dependencias nuevas.
// Ejecutar: node scripts/verificar-libre-multilamina.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../src/components/social-studio/', import.meta.url));
const modulos = new Map();
let estados = [], cursor = 0;
export function cargar(nombre) {
  if (nombre === 'react') return { useState(inicial) {
    const indice = cursor++;
    if (!(indice in estados)) estados[indice] = inicial;
    return [estados[indice], valor => { estados[indice] = typeof valor === 'function' ? valor(estados[indice]) : valor; }];
  } };
  const ruta = path.resolve(raiz, nombre.endsWith('.ts') ? nombre : nombre + '.ts');
  if (modulos.has(ruta)) return modulos.get(ruta);
  const salida = ts.transpileModule(fs.readFileSync(ruta, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {}; modulos.set(ruta, exports);
  vm.runInThisContext(`(function(exports, require) { ${salida}\n})`, { filename: ruta })(exports, cargar);
  return exports;
}
const { emptyText } = cargar('model');
const { DETALLE_INICIAL } = cargar('detalle-ilustrado');
const { leerFicha } = cargar('ficha-trabajo');
const { nuevaLaminaLibre, composicionLibre, recursosLaminasLibres, abrirLaminasLibres, admiteFormatoLibre, avisosLaminaLibre, nombreLaminaLibre } = cargar('laminas-libres');
const { nombreEscalado } = cargar('descargas');
const { useLaminasLibres: ejecutarHook } = cargar('useLaminasLibres');
const datos = {
  template: 'M01', variant: 0, text: { ...emptyText, title: 'Portada' }, tema: 'oscuro', credit: 'Autoría aprobada',
  zoom: 1.4, positionX: 35, positionY: 28, posicionXM04: 62, posicionM04: 35, nivelVelo: 'medio',
  fondo: '', fondoLiso: true, isTitular: true, crop: true, emblemaParroquial: 'ninguno', detalle: { ...DETALLE_INICIAL },
};
const foto = { src: 'foto-local' }, fondo = { src: 'fondo-local' }, detalle = { src: 'detalle-local' };
const primera = { datos, foto, fondo, detalle, fotoNombre: 'foto.png', fondoNombre: 'fondo.png' };
const segunda = nuevaLaminaLibre(primera, 'M02B');
segunda.datos.text.title = 'Comunicado';
segunda.datos.text.body = 'Texto de la segunda lámina';
segunda.datos.tema = 'claro';
assert.equal(segunda.foto, null, 'Una nueva lámina nunca hereda la fotografía.');
assert.equal(segunda.datos.credit, datos.credit);
assert.equal(primera.datos.text.title, 'Portada');
assert.equal(admiteFormatoLibre({ template: 'M06', variant: 0 }, '4-5'), false);
assert.equal(admiteFormatoLibre({ template: 'M06', variant: 0 }, '9-16'), true);
assert.equal(admiteFormatoLibre({ template: 'M02', variant: 2 }, '9-16'), false);
assert.deepEqual(composicionLibre(primera, '4-5'), {
  template: 'M01', variant: 0, format: '4-5', text: datos.text, tema: 'oscuro', credit: datos.credit,
  zoom: 1.4, positionX: 35, positionY: 28, nivelVelo: 'medio', opacity: .88, emblemaParroquial: 'ninguno', detalle: datos.detalle,
}, 'La composición de una lámina mantiene los parámetros históricos.');
assert.equal(composicionLibre({ ...primera, datos: { ...datos, template: 'M04' } }, '4-5').positionY, 35);
assert.equal(composicionLibre({ ...primera, datos: { ...datos, template: 'M04' } }, '9-16').positionY, 28);
assert.match(nombreLaminaLibre(datos, '4-5', 0), /^libre-01-m01-/);
assert.match(nombreEscalado(nombreLaminaLibre(datos, '4-5', 9), 2), /^libre-10-m01-.*-2x\.png$/);
assert(avisosLaminaLibre({ ...primera, foto: null }).some(a => a.field === 'photo'));

const antiguo = {
  ...datos, modelId: null, format: '4-5', simbolo: 'ninguno',
  weeklyTexts: [], seriesTexts: [], seriesDates: [], dayDrafts: Array(7).fill(''), dayHeaders: [],
  seriesView: false, weeklySlide: 0, seriesSlide: 0, laminaCulto: 0, week: '', day: '',
};
const muestra = { ...antiguo, laminasLibres: [datos], laminaLibreActiva: 0 };
const ficha = d => JSON.stringify({ aplicacion: 'Sagrada Cena', version: 1, modelo: 'libre', datos: d, publicacion: { 'alt-9': { texto: 'Décima lámina', origen: '' } }, recargar: [] });
const leidaAntigua = leerFicha(ficha(antiguo), 'libre', muestra);
assert.equal(leidaAntigua.datos.template, 'M01');
assert.equal(leidaAntigua.datos.laminasLibres.length, 0, 'Sin colección se usa la pieza raíz histórica.');
assert.equal(leidaAntigua.datos.laminaLibreActiva, 0);
const sinOpcionales = structuredClone(antiguo);
delete sinOpcionales.detalle; delete sinOpcionales.emblemaParroquial;
assert.equal(leerFicha(ficha(sinOpcionales), 'libre', muestra).datos.template, 'M01', 'Las fichas anteriores a detalle y emblema también se admiten.');
const multi = { ...antiguo, laminasLibres: [datos, segunda.datos], laminaLibreActiva: 0 };
assert.deepEqual(leerFicha(ficha(multi), 'libre', muestra).datos, multi);
const segundaActiva = { ...multi, ...segunda.datos, laminasLibres: multi.laminasLibres, laminaLibreActiva: 1 };
assert.equal(leerFicha(ficha(segundaActiva), 'libre', muestra).datos.laminaLibreActiva, 1);
const diez = { ...multi, laminasLibres: Array.from({ length: 10 }, () => structuredClone(datos)), laminaLibreActiva: 9 };
assert.equal(leerFicha(ficha(diez), 'libre', muestra).datos.laminasLibres.length, 10);
for (const alterar of [
  d => { d.laminasLibres = []; },
  d => { d.laminasLibres = Array(11).fill(datos); },
  d => { d.laminaLibreActiva = 2; },
  d => { d.laminaLibreActiva = .5; },
  d => { d.laminasLibres[1].template = 'M07'; },
  d => { d.laminasLibres[1].variant = .5; },
  d => { d.laminasLibres[1].template = 'M06'; },
  d => { d.format = '9-16'; d.laminasLibres[1].template = 'M02'; d.laminasLibres[1].variant = 2; },
  d => { d.laminasLibres[1].fondo = 'https://ejemplo.invalid/foto'; },
  d => { d.laminasLibres[1].text.body = 'blob:imagen'; },
  d => { delete d.laminasLibres[1].detalle; },
  d => { d.laminasLibres[1].campoAjeno = true; },
]) {
  const copia = structuredClone(multi); alterar(copia);
  assert.throws(() => leerFicha(ficha(copia), 'libre', muestra));
}
// Correspondencia entre ficha y recursos por posición, después de reordenar.
const ordenadas = [segunda, primera];
const recursos = recursosLaminasLibres(ordenadas);
const abiertos = Object.fromEntries(Object.entries(recursos).filter(([, imagen]) => imagen).map(([clave, imagen]) => [clave, { imagen, nombre: clave + '.png' }]));
const restauradas = abrirLaminasLibres(ordenadas.map(l => l.datos), [], abiertos);
assert.equal(restauradas[0].foto, null); assert.equal(restauradas[1].foto, foto);
assert.equal(restauradas[0].fondo, fondo); assert.equal(restauradas[1].detalle, detalle);
assert.equal(abrirLaminasLibres([datos], [fondo])[0].foto, null, 'Un borrador o JSON no reusa fotos de la sesión anterior.');
const catalogo = { ...primera, datos: { ...datos, fondo: 'catalogo' } };
assert.equal(recursosLaminasLibres([catalogo])['libre-0-fondo'], null, 'Los fondos del catálogo se conservan por identificador.');

// Simulación del hook con estado React mínimo: ejercita sus transiciones reales.
globalThis.requestAnimationFrame = () => 0;
let actual = primera, ultimoOrden;
function renderizar() { cursor = 0; return ejecutarHook(actual, l => { actual = l; }, indices => { ultimoOrden = indices; }); }
/** Permite comprobar otras colecciones con las mismas transiciones reales del hook. */
export function simularLibre(inicial) {
  estados = []; actual = inicial; ultimoOrden = undefined;
  return { renderizar, editar: lamina => { actual = lamina; }, get actual() { return actual; }, get orden() { return ultimoOrden; } };
}
let editor = renderizar(); editor.anadir('M02B'); editor = renderizar();
assert.equal(editor.activa, 1); assert.equal(editor.laminas.length, 2);
actual = { ...actual, datos: { ...actual.datos, text: { ...actual.datos.text, title: 'Título independiente' } } };
editor = renderizar(); editor.elegir(0); editor = renderizar();
assert.equal(actual.foto, foto); assert.equal(editor.laminas[1].datos.text.title, 'Título independiente');
editor.duplicar(); editor = renderizar();
assert.equal(editor.activa, 1); assert.equal(editor.laminas.length, 3); assert.equal(actual.foto, foto);
assert.deepEqual(ultimoOrden, [0, 0, 1]);
actual = { ...actual, datos: { ...actual.datos, text: { ...actual.datos.text, title: 'Copia editada' }, zoom: 2, credit: 'Otra autoría' }, foto: { src: 'foto-sustituta' } };
editor = renderizar();
assert.equal(editor.laminas[0].datos.text.title, 'Portada'); assert.equal(editor.laminas[0].foto, foto);
assert.equal(editor.laminas[0].datos.zoom, 1.4); assert.equal(editor.laminas[0].datos.credit, datos.credit);
editor.mover(1); editor = renderizar();
assert.equal(editor.activa, 2); assert.deepEqual(ultimoOrden, [0, 2, 1]);
editor.eliminar(); editor = renderizar();
assert.equal(editor.activa, 1); assert.equal(editor.laminas.length, 2);
for (let i = 0; i < 12; i++) { editor.duplicar(); editor = renderizar(); }
assert.equal(editor.laminas.length, 10);
for (let i = 0; i < 12; i++) { editor.eliminar(); editor = renderizar(); }
assert.equal(editor.laminas.length, 1); assert.equal(editor.activa, 0);
editor.reiniciar(); editor = renderizar(); assert.equal(editor.laminas.length, 1);
console.log('Correcto: fichas antiguas y multilámina, límites, formatos, recursos, nombres, encuadres y operaciones del hook.');
