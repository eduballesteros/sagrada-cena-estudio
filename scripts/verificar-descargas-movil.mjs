// Verificación local de archivos y rutas de descarga; no inicia navegador ni servidor.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';

const origen = 'src/components/social-studio/';
const modulo = codigo => 'data:text/javascript;base64,' + Buffer.from(codigo).toString('base64');
const convertir = codigo => ts.transpileModule(codigo, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
const descargasURL = modulo(convertir((await fs.readFile(origen + 'descargas.ts', 'utf8')).replace(/^import .*from '.\/model';\r?\n/, '')));
const descargas = await import(descargasURL);
const archivos = [
  { nombre: 'lámina-01.png', blob: new Blob([new Uint8Array([0, 1, 128, 255])], { type: 'image/png' }) },
  { nombre: 'lamina-02.png', blob: new Blob(['123456789'], { type: 'image/jpeg' }) },
];
const zip = new Uint8Array(await (await descargas.prepararZIP(archivos)).arrayBuffer());
const vista = new DataView(zip.buffer);
let posicion = 0;
for (const archivo of archivos) {
  assert.equal(vista.getUint32(posicion, true), 0x04034b50);
  assert.equal(vista.getUint16(posicion + 8, true), 0, 'ZIP sin compresión');
  assert.equal(vista.getUint16(posicion + 6, true), 0x800, 'Nombres UTF-8');
  const longitudNombre = vista.getUint16(posicion + 26, true);
  assert.equal(new TextDecoder().decode(zip.slice(posicion + 30, posicion + 30 + longitudNombre)), descargas.nombreArchivo(archivo));
  const datos = new Uint8Array(await archivo.blob.arrayBuffer());
  assert.deepEqual(zip.slice(posicion + 30 + longitudNombre, posicion + 30 + longitudNombre + datos.length), datos);
  if (archivo.blob.type === 'image/jpeg') assert.equal(vista.getUint32(posicion + 14, true), 0xcbf43926, 'CRC32 de referencia');
  posicion += 30 + longitudNombre + datos.length;
}
const fin = zip.length - 22;
assert.equal(vista.getUint32(fin, true), 0x06054b50);
assert.equal(vista.getUint16(fin + 10, true), 2);
assert.equal(vista.getUint32(fin + 16, true), posicion);
let central = posicion, local = 0;
for (const archivo of archivos) {
  assert.equal(vista.getUint32(central, true), 0x02014b50);
  assert.equal(vista.getUint32(central + 42, true), local);
  assert.equal(vista.getUint32(central + 16, true), vista.getUint32(local + 14, true));
  const longitudNombre = vista.getUint16(central + 28, true);
  central += 46 + longitudNombre;
  local += 30 + longitudNombre + archivo.blob.size;
}
assert.equal(central, fin);

let tactil = true, modo = 'denegado', compartidos = 0;
const recibidos = [], enlaces = [], esperas = [];
const temporizador = globalThis.setTimeout;
globalThis.setTimeout = (resolver, ms) => { if (ms === 300) esperas.push(ms); resolver(); return 0; };
globalThis.matchMedia = () => ({ matches: tactil });
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
  canShare: () => modo !== 'sin-soporte',
  share: ({ files }) => {
    compartidos++; recibidos.push(files);
    return modo === 'denegado' ? Promise.reject(new DOMException('Gesto caducado', 'NotAllowedError'))
      : modo === 'cancelado' ? Promise.reject(new DOMException('Cancelado', 'AbortError')) : Promise.resolve();
  },
} });
globalThis.window = globalThis;
globalThis.document = {
  fonts: { ready: Promise.resolve() }, body: { appendChild() {} },
  createElement: () => ({ click() { enlaces.push(this.download); }, remove() {} }),
};
globalThis.estadosPrueba = [];
globalThis.cursorPrueba = 0;
const reactURL = modulo(`export function useState(inicial) {
  const indice = globalThis.cursorPrueba++;
  if (!(indice in globalThis.estadosPrueba)) globalThis.estadosPrueba[indice] = inicial;
  return [globalThis.estadosPrueba[indice], valor => { globalThis.estadosPrueba[indice] = typeof valor === 'function' ? valor(globalThis.estadosPrueba[indice]) : valor; }];
}`);
const hook = await import(modulo(convertir((await fs.readFile(origen + 'useExportarPNG.ts', 'utf8')).replace("from 'react'", `from '${reactURL}'`).replace("from './descargas'", `from '${descargasURL}'`))));
let error = '', estado = '', preparaciones = 0;
const renderizar = () => { globalThis.cursorPrueba = 0; return hook.useExportarPNG(v => { error = v; }, v => { estado = v; }); };
const preparar = async () => { preparaciones++; return { archivos, estado: 'Preparados' }; };
await renderizar().exportar(preparar, { mensajeError: 'Error' });
assert.equal(error, ''); assert.match(estado, /Guardar las 2 imágenes/);
assert.equal(enlaces.length, 0, 'No se lanzan descargas múltiples en móvil con compartir');
const lote = renderizar().lote;
assert.ok(lote.zip); assert.equal(lote.archivos, archivos);
modo = 'correcto';
const promesa = renderizar().guardarLote();
assert.equal(compartidos, 2, 'El reintento llama a share antes de ceder el gesto');
await promesa;
assert.equal(preparaciones, 1, 'El reintento conserva el lote');
assert.equal(recibidos[0][1].name, 'lamina-02.jpg');
assert.deepEqual(new Uint8Array(await recibidos[1][1].arrayBuffer()), new Uint8Array(await archivos[1].blob.arrayBuffer()));
modo = 'cancelado'; await renderizar().guardarLote();
assert.match(estado, /cancelado/); assert.equal(error, ''); assert.equal(renderizar().lote.archivos, archivos);
modo = 'sin-soporte'; await renderizar().exportar(preparar, { mensajeError: 'Error' });
assert.deepEqual(enlaces, ['sagrada-cena-laminas.zip']);
tactil = false; enlaces.length = 0;
await renderizar().exportar(preparar, { mensajeError: 'Error' });
assert.deepEqual(enlaces, ['lámina-01.png', 'lamina-02.jpg']); assert.deepEqual(esperas, [300]);
let calidad;
await hook.prepararPNG({ toBlob: (resolver, tipo, valor) => { calidad = valor; resolver(new Blob(['imagen'], { type: tipo })); } }, 'Error', 'image/jpeg');
assert.equal(calidad, .97);
const lienzos = await import(modulo(convertir(await fs.readFile(origen + 'lienzos.ts', 'utf8'))));
const canvas = { width: 1080, height: 1920 };
globalThis.document.createElement = () => canvas;
assert.throws(() => lienzos.conLienzo(() => { throw Error('Fallo de dibujo'); }));
assert.equal(canvas.width, 0); assert.equal(canvas.height, 0);
globalThis.setTimeout = temporizador;
console.log('ZIP STORE, CRC32, nombres, bytes, compartir, gesto caducado, cancelación, respaldos, secuencia, JPEG y liberación: correctos.');
