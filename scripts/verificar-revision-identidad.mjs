// Reglas, excepciones y selección de campos: sin navegador, red ni regresión visual.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../src/components/social-studio/', import.meta.url));
const modulos = new Map();
function cargar(nombre) {
  const ruta = path.resolve(raiz, nombre.endsWith('.ts') ? nombre : nombre + '.ts');
  if (modulos.has(ruta)) return modulos.get(ruta);
  const salida = ts.transpileModule(fs.readFileSync(ruta, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  modulos.set(ruta, exports);
  vm.runInThisContext(`(function(exports, require) { ${salida}\n})`, { filename: ruta })(exports, cargar);
  return exports;
}
const { revisarIdentidad, aplicarAvisoIdentidad, glosarioIdentidad } = cargar('revision-identidad');
const { camposRevision, sustituirTextoRevision, idCampoRevision } = cargar('revision-campos');
const { emptyText, SEDE_CANONICA } = cargar('model');
let casos = 0;
function comprobar(texto, esperado) {
  assert.deepEqual(revisarIdentidad(texto).map(a => a.propuesta), esperado, texto);
  casos++;
}
for (const correcto of [...glosarioIdentidad, 'Sagrada Cena', 'El Señor de la Sagrada Cena', 'El Sagrado Decreto de la Sagrada Cena', 'Hermandad Sacramental\nde la Sagrada Cena', 'hermandad de barrio', 'La Sagrada Cenar', '«Una cita»', 'Semana Santa']) comprobar(correcto, []);
for (const [texto, propuesta] of [
  ['La Sagrada Cena', 'Sagrada Cena'], ['la Sagrada Cena', 'Sagrada Cena'],
  ['Acto de la Sagrada Cena', 'de Sagrada Cena'], ['Celebración de La Sagrada Cena', 'de Sagrada Cena'],
  ['El señor de la Sagrada Cena', 'Señor de la Sagrada Cena'],
  ['nuestra señora del subterraneo', 'Nuestra Señora del Subterráneo'],
  ['Nuestra señora de la encarnacion', 'Nuestra Señora de la Encarnación'],
  ['Santisimo Cristo de la Humildad y Paciencia', 'Santísimo Cristo de la Humildad y Paciencia'],
  ['Iglesia de Nuestra Señora de Consolacion (los terceros)', SEDE_CANONICA],
  ['Consolacion', 'Consolación'], ['nuestra señora', 'Nuestra Señora'],
  ['hermandad Sacramental de la Sagrada Cena', 'Hermandad Sacramental de la Sagrada Cena'],
  ['Semana santa', 'Semana Santa'], ['Dos  espacios', ' '], ['Palabra ,', ''],
  ['"Una cita"', '«Una cita»'],
]) comprobar(texto, [propuesta]);
comprobar('Señor de la Sagrada Cena y la Sagrada Cena', ['Sagrada Cena']);
comprobar('La Sagrada Cena y la Sagrada Cena', ['Sagrada Cena', 'Sagrada Cena']);
const original = '📷 La Sagrada Cena y la Sagrada Cena';
const avisos = revisarIdentidad(original);
assert.equal(aplicarAvisoIdentidad(original, avisos[0]), '📷 Sagrada Cena y la Sagrada Cena');
assert.equal(aplicarAvisoIdentidad('Texto ya editado', avisos[0]), 'Texto ya editado');
assert.equal(original, '📷 La Sagrada Cena y la Sagrada Cena');
casos += 3;

const datos = {
  laminasLibres: [
    { template: 'M02B', variant: 0, text: { ...emptyText, title: 'La Sagrada Cena', body: 'Semana santa' }, credit: 'Autor' },
    { template: 'M09', variant: 0, text: { ...emptyText, title: 'nuestra señora', rows: 'Campo oculto' }, credit: 'La Sagrada Cena' },
  ],
  fondo: 'La Sagrada Cena', detalle: { descripcion: 'No es texto publicable' },
};
const antes = JSON.stringify(datos);
const campos = camposRevision('libre', datos);
assert.ok(campos.some(c => c.lamina === 'Lámina 2' && c.texto === 'nuestra señora'));
assert.ok(!campos.some(c => c.texto === 'Campo oculto' || c.ruta[0] === 'fondo' || c.ruta[0] === 'detalle'));
const corregido = sustituirTextoRevision(datos, ['laminasLibres', 1, 'text', 'title'], 'Nuestra Señora');
assert.equal(JSON.stringify(datos), antes);
assert.equal(corregido.laminasLibres[0], datos.laminasLibres[0]);
assert.equal(corregido.laminasLibres[1].credit, 'La Sagrada Cena');
assert.equal(corregido.laminasLibres[1].text.title, 'Nuestra Señora');
casos += 6;
const secciones = [[{ id: 's1', titulo: 'Culto', texto: 'La Sagrada Cena' }]];
const semanal = { weeklyTexts: [{ ...emptyText, title: 'Agenda' }, { ...emptyText, title: 'Semana', rows: 'Copia antigua', seccionesDias: secciones }], dayHeaders: ['Semana santa'] };
const camposSemana = camposRevision('agenda-semanal', semanal);
assert.ok(!camposSemana.some(c => c.texto === 'Copia antigua'));
assert.equal(idCampoRevision('agenda-semanal', camposSemana.find(c => c.texto === 'La Sagrada Cena'), semanal), 'secciones-0-s1-texto');
assert.equal(idCampoRevision('agenda-semanal', camposSemana.find(c => c.ruta[0] === 'dayHeaders'), semanal), 'cabecera-0');
const diario = { texto: { ...emptyText, body: 'Copia antigua', secciones: secciones[0] } };
const camposDia = camposRevision('agenda-diaria', diario);
assert.ok(!camposDia.some(c => c.texto === 'Copia antigua'));
assert.equal(idCampoRevision('agenda-diaria', camposDia.find(c => c.texto === 'La Sagrada Cena'), diario), 'secciones-dia-s1-texto');
for (const modelo of ['comunicado', 'itinerario', 'necrologica', 'miniatura-youtube', 'cronica']) {
  const lista = camposRevision(modelo, { titulo: 'La Sagrada Cena', cuerpo1: 'Texto', cuerpo2: 'Oculto', doble: false, tema: 'oscuro', fecha: '2026-12-11' });
  assert.ok(lista.some(c => c.texto === 'La Sagrada Cena'));
  assert.ok(!lista.some(c => c.texto === 'Oculto' || c.ruta[0] === 'tema' || c.ruta[0] === 'fecha'));
  casos++;
}
const editorial = { laminas: [{ id: 1, tipo: 'portada', titulo: 'Portada', cuerpo: 'Texto antiguo oculto' }, { id: 2, tipo: 'cronologia', titulo: 'La Sagrada Cena', hitos: [{ id: 'h1', descripcion: 'Semana santa' }] }] };
const listaEditorial = camposRevision('carrusel-editorial', editorial);
assert.equal(idCampoRevision('carrusel-editorial', listaEditorial.find(c => c.texto === 'Semana santa'), editorial), 'editorial-hito-h1-descripcion');
assert.ok(listaEditorial.some(c => c.lamina === 'Lámina 2' && c.texto === 'La Sagrada Cena'));
assert.ok(!listaEditorial.some(c => c.texto === 'Texto antiguo oculto'));
const evento = { evento: { modalidad: 'entrada', carrusel: true, nota: 'Semana santa', precios: [{ grupo: 'Oculto' }], precio: 'Entrada libre' } };
const listaEvento = camposRevision('evento-inscripcion', evento);
assert.equal(listaEvento.find(c => c.texto === 'Semana santa').lamina, 'Lámina 2');
assert.ok(!listaEvento.some(c => c.texto === 'Oculto'));
const programa = { programaCulto: { dias: [{ id: 'dia-1', actos: 'La Sagrada Cena' }] } };
const campoPrograma = camposRevision('culto-titular', programa).find(c => c.texto === 'La Sagrada Cena');
assert.equal(campoPrograma.lamina, 'Lámina 2');
assert.equal(idCampoRevision('culto-titular', campoPrograma, programa), 'programa-actos-0');
casos += 7;
casos += 5;
console.log(`Revisión de identidad: ${casos} comprobaciones correctas. Sin red ni cambios en el render.`);
