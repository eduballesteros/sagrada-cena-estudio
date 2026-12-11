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
const { MotorRodillo } = await cargar('rodillo');
const { MotorBanners } = await cargar('banner');
const mensajes = [{ text: 'Primero', duration: 1 }, { title: 'Aviso', text: 'Segundo', duration: 2 }];
const bannersCfg = { messages: mensajes, position: 'inferior', loop: true };
for (const position of ['inferior', 'derecha', 'espera']) for (const type of ['bn:start', 'bn:update']) {
  assert.equal(esMensaje({ type, cfg: { ...bannersCfg, position } }), true);
}
for (const type of ['bn:next', 'bn:prev', 'bn:pause', 'bn:stop']) assert.equal(esMensaje({ type }), true);
for (const cambio of [{ messages: [{ text: ' ' }] }, { messages: [{ text: 'x', duration: 0 }] },
  { messages: [{ text: 'x', duration: Infinity }] }, { messages: [{ text: 'x'.repeat(1201) }] },
  { messages: [{ title: 'x'.repeat(121), text: 'x' }] }, { messages: Array(101).fill(mensajes[0]) },
  { position: 'izquierda' }, { loop: 1 }]) assert.equal(esMensaje({ type: 'bn:start', cfg: { ...bannersCfg, ...cambio } }), false);
const banners = new MotorBanners(() => {});
banners.iniciar(bannersCfg);
banners.avanzar(0); assert.equal(banners.avanzar(500), .5);
banners.pausar(); assert.equal(banners.avanzar(5000), .5);
banners.pausar(); banners.avanzar(6000); banners.avanzar(6500);
assert.equal(banners.estado.index, 1);
banners.mover(-1); assert.equal(banners.estado.index, 0);
banners.mover(-1); assert.equal(banners.estado.index, 1);
banners.iniciar(bannersCfg); banners.avanzar(0); banners.avanzar(10500);
assert.equal(banners.estado.index, 1); assert.equal(banners.restante, .75, 'Conserva el exceso tras varios ciclos');
banners.actualizar({ ...bannersCfg, loop: false }); banners.avanzar(12000);
assert.equal(banners.estado.active, false, 'Una vuelta termina y se oculta');
banners.actualizar(bannersCfg); assert.equal(banners.estado.active, false, 'Actualizar no inicia');
banners.iniciar(bannersCfg); banners.mover(1); banners.actualizar({ ...bannersCfg, messages: [mensajes[0]] });
assert.equal(banners.estado.index, 0, 'Reducir la lista ajusta el índice');
banners.actualizar({ ...bannersCfg, messages: [] }); assert.equal(banners.estado.active, false);
banners.iniciar({ ...bannersCfg, messages: [{ text: 'abcde' }] });
banners.avanzar(0); assert.equal(banners.avanzar(2150), .5, 'Duración automática según longitud');
banners.parar(); assert.equal(banners.restante, 0);
assert.equal(esMensaje({ type: 'status', lt: { phase: 'oculto', item: null }, tk: false, bug: { on: false }, bn: banners.estado }), true);
assert.equal(esMensaje({ type: 'status', lt: { phase: 'oculto', item: null }, tk: false, bug: { on: false }, bn: { active: true, paused: false, index: 0, item: null } }), false);
const item = { title: 'Sagrada Cena', sub: 'Demostración' };
const bug = { on: true, text: 'La Cena TV' };
const cfg = { lines: ['Crédito'], sep: '·', speed: 80, loop: true };
const validos = [
  { type: 'lt:show', item, auto: 0 }, { type: 'lt:hide' },
  { type: 'tk:start', cfg }, { type: 'tk:update', cfg }, { type: 'tk:stop' },
  { type: 'bug', bug }, { type: 'style', style: ESTILO_INICIAL },
  { type: 'bug', bug: { on: true } },
  { type: 'bug', bug: { on: true, showSevilla: false } },
  { type: 'bug', bug: { on: false, text: '', showSevilla: true } },
  ...['crema', 'burdeos'].map(color => ({ type: 'bug', bug: { on: true, color } })),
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
  { type: 'bug', bug: { on: true, showSevilla: 'sí' } },
  ...['red', null, 1, {}].map(color => ({ type: 'bug', bug: { on: true, color } })),
  { type: 'style', style: { ...ESTILO_INICIAL, background: 'red' } },
  { type: 'style', style: { ...ESTILO_INICIAL, position: { toString: 1 } } },
  { type: 'tk:update', cfg: { ...cfg, sep: { toString: 1 } } },
  { type: 'status', lt: { phase: 'visible', item: null }, tk: false, bug },
]) assert.equal(esMensaje(mensaje), false, JSON.stringify(mensaje));
assert.equal(esEstilo(JSON.parse(JSON.stringify(ESTILO_INICIAL))), true);
for (const nivelVelo of ['sutil', 'medio', 'marcado', undefined]) assert.equal(esEstilo({ ...ESTILO_INICIAL, nivelVelo }), true);
for (const nivelVelo of ['libre', null, 0, {}]) assert.equal(esEstilo({ ...ESTILO_INICIAL, nivelVelo }), false);
assert.equal(ESTILO_INICIAL.nivelVelo, 'medio');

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

// Tiempo de fotograma determinista: velocidad, posición continua y final de pasada.
const emisiones = [];
const rodillo = new MotorRodillo(activo => emisiones.push(activo));
rodillo.iniciar(cfg, 1000);
assert.equal(rodillo.avanzar(0, 1000, 200), 1000);
assert.equal(rodillo.avanzar(1000, 1000, 200), 920);
rodillo.actualizar({ ...cfg, speed: 200, sep: '✦', lines: ['Cargo: Nombre'], loop: false });
assert.equal(rodillo.x, 920, 'Actualizar no reinicia');
assert.equal(rodillo.avanzar(2000, 1000, 400), 720);
assert.equal(rodillo.avanzar(7600, 1000, 400), -400);
assert.equal(rodillo.activo, false);
assert.deepEqual(emisiones, [true, false]);
rodillo.actualizar(cfg);
assert.equal(rodillo.activo, false, 'Actualizar no arranca un rodillo parado');
rodillo.iniciar({ ...cfg, speed: 500 }, 1000);
rodillo.avanzar(0, 1000, 200);
assert.equal(rodillo.avanzar(2500, 1000, 200), 950, 'Bucle conserva el exceso de desplazamiento');
assert.equal(rodillo.activo, true);
rodillo.actualizar({ ...cfg, lines: [] });
assert.equal(rodillo.activo, false, 'Vaciar créditos oculta');
rodillo.iniciar({ ...cfg, lines: ['  '] }, 1000);
assert.equal(rodillo.activo, false);
rodillo.iniciar(cfg, 1000); rodillo.parar();
assert.equal(rodillo.avanzar(9999, 1000, 200), 1000);
for (const sep of ['. ', '·', '✦', '|']) assert.equal(esMensaje({ type: 'tk:update', cfg: { ...cfg, sep } }), true);
for (const cambio of [{ lines: Array(201).fill('x') }, { lines: ['x'.repeat(501)] }, { speed: 9 }, { speed: 501 }, { loop: 1 }]) {
  assert.equal(esMensaje({ type: 'tk:start', cfg: { ...cfg, ...cambio } }), false);
}
assert.equal(esMensaje({ type: 'status', lt: { phase: 'oculto', item: null }, tk: true, bug }), true);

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
console.log('Directo correcto: contrato compatible, rótulos, rodillo, banners, relojes, pausa, cambios en caliente, pasada, bucle, parada y canal ping/pong.');
