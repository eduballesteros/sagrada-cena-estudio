// Comprobaciones de cálculo y comandos Canvas, sin navegador ni rasterizador.
// No sustituye la regresión visual: ejecutar con «node scripts/verificar-escala.mjs».
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../src/components/social-studio/', import.meta.url));
const modulos = new Map();
export function cargar(nombre) {
  const ruta = path.resolve(raiz, nombre.endsWith('.ts') ? nombre : nombre + '.ts');
  if (modulos.has(ruta)) return modulos.get(ruta);
  const salida = ts.transpileModule(fs.readFileSync(ruta, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  modulos.set(ruta, exports);
  vm.runInThisContext(`(function(exports, require) { ${salida}\n})`, { filename: ruta })(exports, cargar);
  return exports;
}

const auxiliares = [];
export function crearLienzo(k = 1) {
  const canvas = { width: 1080 * k, height: 1350 * k };
  let transformacion = { a: k, b: 0, c: 0, d: k, e: 0, f: 0 };
  const dibujos = [], textos = [], rectangulos = [], pila = [];
  const contexto = {
    canvas, dibujos, textos, rectangulos, font: '20px Lato', fillStyle: 'tinta',
    getTransform: () => ({ ...transformacion }),
    setTransform(a, b, c, d, e, f) { transformacion = { a, b, c, d, e, f }; },
    save() { pila.push({ ...transformacion }); },
    restore() { transformacion = pila.pop(); },
    translate() {}, rotate() {}, scale() {},
    drawImage(...args) { dibujos.push(args); },
    fillRect(...args) { rectangulos.push(args); },
    fillText(...args) { textos.push({ args, escala: transformacion.a }); },
    measureText(texto) {
      const tamano = Number(this.font.match(/(\d+(?:\.\d+)?)px/)?.[1] ?? 20);
      return { width: texto.length * tamano * .45, actualBoundingBoxLeft: 1.2, actualBoundingBoxRight: texto.length * tamano * .45, actualBoundingBoxAscent: tamano * .8, actualBoundingBoxDescent: tamano * .2 };
    },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    rect() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, fill() {}, clip() {}, strokeRect() {},
  };
  canvas.getContext = () => contexto;
  return { canvas, ctx: contexto };
}
globalThis.document = { createElement(tipo) {
  assert.equal(tipo, 'canvas');
  const auxiliar = crearLienzo(); auxiliares.push(auxiliar);
  return auxiliar.canvas;
} };

const escala = cargar('escala-lienzo');
const muestreo = cargar('remuestreo');
const { pintarTexto } = cargar('texto-lienzo');
const { liberarLienzo } = cargar('lienzos');
const { nombreEscalado } = cargar('descargas');
const { renderComposition } = cargar('render');
const { emptyText } = cargar('model');

for (const k of [1, 2]) {
  const { canvas, ctx } = crearLienzo(k);
  escala.iniciarEscala(canvas, k);
  assert.equal(escala.alturaLogica(ctx), 1350);
  assert.equal(escala.redondearPixel(10.3, k), k === 1 ? 10 : 10.5);
  assert.equal(escala.sueloPixel(10.8, k), k === 1 ? 10 : 10.5);
  muestreo.rectanguloNitido(ctx, 10.3, 10.8, 100.3, 1.5);
  assert.deepEqual(ctx.rectangulos[0], k === 1 ? [10, 11, 100, 1.5] : [10.5, 11, 100.5, 1.5]);
  muestreo.iniciarResoluciones(canvas);
  const imagen = { naturalWidth: 4000, naturalHeight: 4000 };
  muestreo.registrarResolucion(ctx, imagen, .4);
  assert.equal(muestreo.resolucionLienzo(canvas)[0].factorAmpliacion, .4 * k);
  assert.deepEqual(muestreo.resolucionLienzo(canvas)[0].recomendados, [1600 * k, 1600 * k]);
  muestreo.dibujarImagenNitida(ctx, imagen, 0, 0, 4000, 4000, 0, 0, 500, 500);
  assert.equal(ctx.dibujos.at(-1)[0].width, k === 1 ? 1000 : 2000, 'El destino real determina el nivel de la pirámide.');
  muestreo.liberarReducciones(imagen);
  pintarTexto(ctx, 'Sagrada Cena', 80.3, 120.8);
  const dibujo = ctx.dibujos.at(-1);
  const tinta = auxiliares.find(aux => aux.canvas === dibujo[0]);
  assert.equal(tinta.ctx.textos[0].escala, k, 'La tinta se dibuja a la escala de salida.');
  assert.equal(dibujo.length, k === 1 ? 3 : 5, 'La tinta 2× vuelve al lienzo en coordenadas lógicas.');
  if (k === 1) {
    const m = ctx.measureText('Sagrada Cena');
    const izquierda = Math.floor(80.3 - m.actualBoundingBoxLeft) - 2;
    const arriba = Math.floor(120.8 - m.actualBoundingBoxAscent) - 2;
    assert.deepEqual(dibujo.slice(1), [izquierda, arriba], 'El origen 1× conserva el cálculo histórico.');
    assert.equal(tinta.canvas.width, Math.ceil(80.3 + m.actualBoundingBoxRight) - izquierda + 2);
    assert.equal(tinta.canvas.height, Math.ceil(120.8 + m.actualBoundingBoxDescent) - arriba + 2);
  }
  if (k === 2) assert.equal(dibujo[0].width / dibujo[3], 2);
  const numeroAuxiliares = auxiliares.length;
  pintarTexto(ctx, 'Sagrada Cena', 80.3, 120.8);
  assert.equal(auxiliares.length, numeroAuxiliares, 'La caché reutiliza la tinta de la misma escala.');
  liberarLienzo(canvas);
  assert.equal(canvas.width * canvas.height, 0);
}

const fuentes = { display: 'Cinzel', text: 'Lato', editorial: 'Cormorant' };
const paleta = new Proxy({}, { get: () => '#ffffff' });
const imagen = { naturalWidth: 480, naturalHeight: 640, src: '' };
const recursos = { crest: imagen, parish: imagen, texture: imagen, photo: null };
for (const formato of ['4-5', '9-16']) {
  const pieza = { template: 'M02B', variant: 0, format: formato, text: { ...emptyText, title: 'Aviso' }, tema: 'claro', zoom: 1, positionY: 50, opacity: .88, credit: '' };
  const uno = crearLienzo(), dos = crearLienzo();
  const r1 = renderComposition(uno.canvas, pieza, recursos, paleta, fuentes);
  const r2 = renderComposition(dos.canvas, pieza, recursos, paleta, fuentes, 2);
  const alto = formato === '4-5' ? 1350 : 1920;
  assert.deepEqual([uno.canvas.width, uno.canvas.height], [1080, alto]);
  assert.deepEqual([dos.canvas.width, dos.canvas.height], [2160, alto * 2]);
  assert.deepEqual(r1.cajas, r2.cajas, 'Las cajas editoriales mantienen sus coordenadas lógicas.');
  assert.equal(dos.ctx.getTransform().a, 2);
  liberarLienzo(uno.canvas); liberarLienzo(dos.canvas);
}
assert.equal(nombreEscalado('pieza.png'), 'pieza.png');
assert.equal(nombreEscalado('pieza.png', 2), 'pieza-2x.png');
assert.equal(nombreEscalado('pieza.jpg', 2), 'pieza-2x.jpg');
assert.throws(() => escala.iniciarEscala({}, 0), /escala/);
console.log('Escala verificada: dimensiones, coordenadas, tinta, caché, pirámide, resolución, nombres y liberación. La igualdad de píxeles requiere la regresión con navegador.');
