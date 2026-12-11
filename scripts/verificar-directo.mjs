import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Transpila en memoria los módulos reales; no genera archivos ni toca las referencias PNG.
async function cargar(nombre) {
  const codigo = await readFile(new URL(`../src/components/directo/${nombre}.ts`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(codigo, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
const { esMensaje, esEstilo, ESTILO_INICIAL, CANAL } = await cargar('protocolo');
const { MotorRotulos, ENTRADA_MS, SALIDA_MS } = await cargar('motor');
const item = { title: 'Sagrada Cena', sub: 'Demostración' };
const bug = { on: true, text: 'La Cena TV' };
const cfg = { lines: ['Crédito'], sep: '·', speed: 80, loop: true };
const validos = [
  { type: 'lt:show', item, auto: 0 }, { type: 'lt:hide' },
  { type: 'tk:start', cfg }, { type: 'tk:update', cfg }, { type: 'tk:stop' },
  { type: 'bug', bug }, { type: 'style', style: ESTILO_INICIAL },
  { type: 'hideAll' }, { type: 'ping' }, { type: 'pong' }, { type: 'hello' },
  { type: 'status', lt: { phase: 'visible', item }, tk: false, bug },
  { type: 'status', lt: { phase: 'oculto', item: null }, tk: false, bug },
];
for (const mensaje of validos) assert.equal(esMensaje(mensaje), true, JSON.stringify(mensaje));
for (const mensaje of [null, [], {}, { type: 'desconocido' },
  { type: 'lt:show', item: { title: '', sub: '' }, auto: 0 },
  { type: 'lt:show', item, auto: -1 }, { type: 'lt:show', item, auto: Infinity },
  { type: 'tk:start', cfg: { ...cfg, speed: NaN } },
  { type: 'bug', bug: { on: 'sí', text: '' } },
  { type: 'style', style: { ...ESTILO_INICIAL, background: 'red' } },
  { type: 'style', style: { ...ESTILO_INICIAL, position: { toString: 1 } } },
  { type: 'tk:update', cfg: { ...cfg, sep: { toString: 1 } } },
  { type: 'status', lt: { phase: 'visible', item: null }, tk: false, bug },
]) assert.equal(esMensaje(mensaje), false, JSON.stringify(mensaje));
assert.equal(esEstilo(JSON.parse(JSON.stringify(ESTILO_INICIAL))), true);

let ahora = 0, id = 0;
const tareas = new Map();
const reloj = {
  poner(fn, ms) { tareas.set(++id, { fn, cuando: ahora + ms }); return id; },
  quitar(clave) { tareas.delete(clave); },
};
function avanzar(ms) {
  const fin = ahora + ms;
  while (true) {
    const proxima = [...tareas].sort((a, b) => a[1].cuando - b[1].cuando)[0];
    if (!proxima || proxima[1].cuando > fin) break;
    ahora = proxima[1].cuando; tareas.delete(proxima[0]); proxima[1].fn();
  }
  ahora = fin;
}
const estados = [];
const motor = new MotorRotulos(estado => estados.push(estado), reloj);
motor.mostrar(item, 1);
assert.equal(motor.estado.phase, 'entrando');
avanzar(ENTRADA_MS);
assert.equal(motor.estado.phase, 'visible');
avanzar(1000);
assert.equal(motor.estado.phase, 'saliendo');
avanzar(SALIDA_MS);
assert.deepEqual(motor.estado, { phase: 'oculto', item: null });
motor.mostrar(item, 0); avanzar(ENTRADA_MS);
motor.mostrar({ title: 'Segundo', sub: '' }, 0);
assert.equal(motor.estado.item.title, item.title);
motor.mostrar({ title: 'Último', sub: '' }, 0);
avanzar(SALIDA_MS);
assert.equal(motor.estado.item.title, 'Último');
assert.equal(motor.estado.phase, 'entrando');
motor.ocultar(); avanzar(SALIDA_MS + ENTRADA_MS);
assert.equal(motor.estado.phase, 'oculto');
motor.mostrar(item, 2); motor.destruir();
assert.equal(tareas.size, 0);
assert.ok(estados.some(x => x.phase === 'visible'));

// Dos extremos del canal real, con los mismos mensajes validados que usa la interfaz.
const emisor = new BroadcastChannel(CANAL), receptor = new BroadcastChannel(CANAL);
try {
  await new Promise((resolve, reject) => {
    const limite = setTimeout(() => reject(new Error('No llegó pong')), 2000);
    receptor.onmessage = ({ data }) => { if (esMensaje(data) && data.type === 'ping') receptor.postMessage({ type: 'pong' }); };
    emisor.onmessage = ({ data }) => {
      try { assert.equal(esMensaje(data), true); assert.equal(data.type, 'pong'); clearTimeout(limite); resolve(); }
      catch (error) { clearTimeout(limite); reject(error); }
    };
    emisor.postMessage({ type: 'ping' });
  });
} finally { emisor.close(); receptor.close(); }
console.log('D1 correcto: contrato completo, mensajes inválidos, secuencia, sustitución, autoocultado, cancelación y canal ping/pong.');
