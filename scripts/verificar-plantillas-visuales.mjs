// Modelo, compatibilidad y cálculos Canvas; sin navegador, píxeles ni servidor.
// Los dos auxiliares también ejecutan sus comprobaciones históricas.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cargar as cargarModelo, simularLibre } from './verificar-libre-multilamina.mjs';
import { cargar, crearLienzo } from './verificar-escala.mjs';

const { templates, gruposPlantillas, cantidadFotos, emptyText, SEDE_CANONICA } = cargar('model');
const { renderComposition } = cargar('render');
const { zonaFoto } = cargar('encuadre');
const { DETALLE_INICIAL } = cargarModelo('detalle-ilustrado');
const { leerFicha } = cargarModelo('ficha-trabajo');
const { nuevaLaminaLibre, abrirLaminasLibres, recursosLaminasLibres, composicionLibre, avisosLaminaLibre, admiteFormatoLibre } = cargarModelo('laminas-libres');
const ids = ['M09', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15', 'M16'];
assert.deepEqual(gruposPlantillas.map(g => g.nombre), ['Oficiales', 'Foto protagonista', 'Tipográficas', 'Varias fotos']);
assert.deepEqual(gruposPlantillas.flatMap(g => g.ids).slice(-8), ids);
const encuadres = Array.from({ length: 3 }, (_, pos) => ({
  '4-5': { zoom: 1 + pos / 4, positionX: 20 + pos * 20, positionY: 30 + pos * 15 },
  '9-16': { zoom: 1.5 + pos / 4, positionX: 80 - pos * 20, positionY: 60 - pos * 15 },
}));
const datos = {
  template: 'M16', variant: 0, text: { ...emptyText, title: 'Titular', body: 'Texto libre' }, tema: 'oscuro', credit: 'Autoría',
  zoom: 1, positionX: 50, positionY: 50, posicionXM04: 50, posicionM04: 35, nivelVelo: 'medio',
  fondo: '', fondoLiso: true, isTitular: false, crop: true, emblemaParroquial: 'ninguno', detalle: { ...DETALLE_INICIAL }, encuadresFotos: encuadres,
};
const fotos = [1, 2, 3].map(pos => ({ src: 'foto-' + pos, naturalWidth: 1400 + pos * 100, naturalHeight: 1800 }));
const lamina = { datos, foto: fotos[0], fotoNombre: 'primera.webp', fotosAdicionales: fotos.slice(1), nombresAdicionales: ['segunda.webp', 'tercera.webp'], fondo: null, detalle: null, fondoNombre: '' };
assert.deepEqual(avisosLaminaLibre(lamina), []);
for (const pos of [0, 1]) {
  const incompleta = { ...lamina, fotosAdicionales: lamina.fotosAdicionales.map((f, i) => i === pos ? null : f) };
  assert(avisosLaminaLibre(incompleta).some(a => a.message.includes('fotografía ' + (pos + 2))));
}
const nueva = nuevaLaminaLibre(lamina, 'M15');
assert.equal(nueva.foto, null); assert.deepEqual(nueva.fotosAdicionales, []); assert.deepEqual(nueva.datos.encuadresFotos, []);
const copia = { ...lamina, datos: structuredClone(datos) };
copia.datos.encuadresFotos[2]['9-16'].zoom = 2.8;
assert.equal(datos.encuadresFotos[2]['9-16'].zoom, 2, 'Duplicar separa los encuadres y comparte las imágenes originales.');
const orden = [nueva, lamina, copia];
const recursos = recursosLaminasLibres(orden);
assert.equal(recursos['libre-1-foto'], fotos[0]);
assert.equal(recursos['libre-1-foto-2'], fotos[1]);
assert.equal(recursos['libre-1-foto-3'], fotos[2]);
const abiertos = Object.fromEntries(Object.entries(recursos).filter(([, f]) => f).map(([clave, imagen]) => [clave, { imagen, nombre: clave + '.webp' }]));
const restauradas = abrirLaminasLibres(orden.map(l => l.datos), [], abiertos);
assert.deepEqual(restauradas[1].fotosAdicionales, fotos.slice(1));
assert.equal(restauradas[2].fotosAdicionales[1], fotos[2]);
assert.equal(restauradas[1].nombresAdicionales[1], 'libre-1-foto-3.webp');
assert.deepEqual(abrirLaminasLibres([datos], [])[0].fotosAdicionales, [null, null], 'El JSON portátil no reutiliza imágenes de otra sesión.');
assert(!Object.values(recursosLaminasLibres([nueva])).includes(fotos[2]), 'Eliminar la última referencia retira la imagen del conjunto de recursos.');
const simulador = simularLibre(lamina);
let editor = simulador.renderizar(); editor.duplicar(); editor = simulador.renderizar();
assert.equal(editor.laminas.length, 2);
assert.notEqual(editor.laminas[0].fotosAdicionales, editor.laminas[1].fotosAdicionales);
assert.notEqual(editor.laminas[0].datos.encuadresFotos, editor.laminas[1].datos.encuadresFotos);
assert.equal(editor.laminas[0].fotosAdicionales[1], editor.laminas[1].fotosAdicionales[1]);
simulador.editar({ ...simulador.actual, fotosAdicionales: [null, fotos[2]] });
editor = simulador.renderizar(); editor.mover(-1); editor = simulador.renderizar();
assert.equal(editor.laminas[0].fotosAdicionales[0], null);
assert.equal(editor.laminas[1].fotosAdicionales[0], fotos[1]);
assert.deepEqual(simulador.orden, [1, 0]);
editor.eliminar(); editor = simulador.renderizar();
assert.equal(editor.laminas.length, 1);
assert.equal(recursosLaminasLibres(editor.laminas)['libre-0-foto-2'], fotos[1]);

const raiz = { ...datos, modelId: null, format: '4-5', laminasLibres: [datos], laminaLibreActiva: 0 };
const ficha = d => JSON.stringify({ aplicacion: 'Sagrada Cena', version: 1, modelo: 'libre', datos: d, publicacion: {}, recargar: ['Lámina 1: fotografía 1, fotografía 2, fotografía 3'] });
assert.deepEqual(leerFicha(ficha(raiz), 'libre', raiz).datos, raiz);
const antigua = structuredClone(raiz); delete antigua.encuadresFotos; delete antigua.laminasLibres[0].encuadresFotos;
assert.equal(leerFicha(ficha(antigua), 'libre', raiz).datos.template, 'M16');
for (const alterar of [
  d => { d.laminasLibres[0].encuadresFotos[0]['4-5'].zoom = 0; },
  d => { d.laminasLibres[0].encuadresFotos[1]['9-16'].positionX = 101; },
  d => { d.laminasLibres[0].encuadresFotos.push(encuadres[0]); },
  d => { delete d.laminasLibres[0].encuadresFotos[2]['9-16']; },
  d => { d.laminasLibres[0].encuadresFotos[0]['4-5'].url = 'https://ejemplo.invalid'; },
]) {
  const invalida = structuredClone(raiz); alterar(invalida);
  assert.throws(() => leerFicha(ficha(invalida), 'libre', raiz));
}

const fuentes = { display: 'Cinzel', text: 'Lato', editorial: 'Cormorant' };
const tokens = fs.readFileSync(new URL('../src/styles/variables.css', import.meta.url), 'utf8');
const paleta = Object.fromEntries([...tokens.matchAll(/--color-([\w-]+):\s*(#[\da-f]+);/gi)].map(m => [m[1], m[2]]));
const rgb = valor => [1, 3, 5].map(i => parseInt(valor.slice(i, i + 2), 16));
const luminancia = canales => canales.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
const contraste = (a, b) => (Math.max(luminancia(a), luminancia(b)) + .05) / (Math.min(luminancia(a), luminancia(b)) + .05);
const peorOscuro = rgb(paleta['burgundy-deep']).map(c => c * .79 + 255 * .21);
const peorClaro = rgb(paleta.paper).map(c => c * .9);
assert(contraste(rgb(paleta['gold-light']), peorOscuro) >= 4.5, 'M14 protege el antetítulo y la referencia incluso con patrimonio blanco.');
assert(contraste(rgb(paleta['on-dark-muted']), peorOscuro) >= 4.5, 'M14 protege la sede y el crédito oscuros.');
assert(contraste(rgb(paleta.muted), peorClaro) >= 4.5, 'M14 protege la sede clara incluso con patrimonio negro.');
const imagen = { src: '/images/fondos/yeserias-los-terceros.webp', naturalWidth: 1800, naturalHeight: 2400 };
const assets = { crest: imagen, parish: imagen, texture: imagen, photo: fotos[0], fotosVisuales: fotos.slice(1) };
let casos = 0;
for (const id of ids) for (const formato of ['4-5', '9-16']) for (const tema of ['claro', 'oscuro']) {
  assert.equal(templates.find(t => t.id === id).variants.length, 1);
  assert(admiteFormatoLibre({ template: id, variant: 0 }, formato));
  const pieza = composicionLibre({ ...lamina, datos: { ...datos, template: id, tema } }, formato);
  const uno = crearLienzo(), dos = crearLienzo(); uno.ctx.filter = dos.ctx.filter = 'none';
  const r1 = renderComposition(uno.canvas, pieza, assets, paleta, fuentes);
  const r2 = renderComposition(dos.canvas, pieza, assets, paleta, fuentes, 2);
  assert.deepEqual([...r1], [], id + ': muestra breve sin incidencias de ajuste.');
  assert.deepEqual([...r2], []);
  if (id === 'M14') {
    assert.deepEqual(avisosLaminaLibre({ ...lamina, datos: { ...datos, template: id }, foto: null, fotosAdicionales: [] }), []);
    assert.deepEqual([...renderComposition(uno.canvas, pieza, { ...assets, photo: null, fotosVisuales: [] }, paleta, fuentes)], [], 'La tipográfica se puede exportar sin foto.');
  }
  assert.deepEqual([uno.canvas.width, uno.canvas.height], [1080, formato === '4-5' ? 1350 : 1920]);
  assert.equal(dos.canvas.width, 2160); assert.equal(dos.canvas.height, uno.canvas.height * 2);
  assert.deepEqual(r1.cajas, r2.cajas, 'Las cajas editoriales se conservan a 2×.');
  const resoluciones = r1.resoluciones.filter(r => /^fotografía/.test(r.recurso));
  assert.equal(resoluciones.length, cantidadFotos(id), 'Resolución registrada por posición.');
  resoluciones.forEach((r, i) => assert.equal(r2.resoluciones.filter(r => /^fotografía/.test(r.recurso))[i].factorAmpliacion, r.factorAmpliacion * 2));
  const cajas = r1.cajas.filter(c => ['title', 'body', 'eyebrow', 'reference'].includes(c.campo));
  assert(cajas.length);
  for (const caja of cajas) {
    assert(caja.x >= 79 && caja.x + caja.ancho <= 1001, id + ': márgenes laterales.');
    assert(caja.y >= (formato === '4-5' ? 72 : 250));
    assert(caja.y + caja.alto <= (formato === '4-5' ? 1078 : 1580), id + ': contenido antes del pie.');
  }
  if (id !== 'M14') {
    const zona = zonaFoto(uno.canvas); assert(zona);
    const esperadas = {
      M09: [0, 0, 1080, formato === '4-5' ? 1350 : 1920],
      M10: [120, formato === '4-5' ? 120 : 300, 840, formato === '4-5' ? 760 : 920],
      M11: [0, 0, 1080, formato === '4-5' ? 700 : 1040],
      M12: [600, formato === '4-5' ? 0 : 250, 400, formato === '4-5' ? 1078 : 1330],
      M13: [80, formato === '4-5' ? 132 : 310, 920, formato === '4-5' ? 620 : 820],
      M15: [80, formato === '4-5' ? 132 : 310, 452, formato === '4-5' ? 660 : 910],
      M16: [80, formato === '4-5' ? 132 : 310, 524, formato === '4-5' ? 696 : 946],
    };
    assert.deepEqual([zona.x, zona.y, zona.ancho, zona.alto], esperadas[id], 'Geometría aprobada y adaptación segura.');
    const escalaEsperada = Math.max(zona.ancho / fotos[0].naturalWidth, zona.alto / fotos[0].naturalHeight) * encuadres[0][formato].zoom;
    assert.equal(resoluciones[0].factorAmpliacion, escalaEsperada, 'El encuadre propio del formato llega al cálculo de resolución.');
    if (id === 'M15' || id === 'M16') {
      renderComposition(uno.canvas, { ...pieza, fotoActiva: 1 }, assets, paleta, fuentes);
      assert.equal(zonaFoto(uno.canvas).x, id === 'M15' ? 548 : 620, 'El arrastre corresponde a la posición elegida.');
    }
    if (id === 'M16') {
      renderComposition(uno.canvas, { ...pieza, fotoActiva: 2 }, assets, paleta, fuentes);
      assert.equal(zonaFoto(uno.canvas).y, formato === '4-5' ? 488 : 791);
    }
    const pequena = { ...fotos[0], naturalWidth: 100, naturalHeight: 100 };
    const baja = renderComposition(uno.canvas, pieza, { ...assets, photo: pequena, fotosVisuales: [pequena, pequena] }, paleta, fuentes);
    assert(baja.resoluciones.filter(r => /^fotografía/.test(r.recurso)).every(r => r.factorAmpliacion > 1.6), 'Cada foto pequeña produce su aviso de resolución.');
    assert.deepEqual([...baja], [], 'La baja resolución informa sin bloquear por sí sola.');
  }
  const excesivo = renderComposition(uno.canvas, { ...pieza, text: { ...pieza.text, body: 'Texto extenso aprobado. '.repeat(100) } }, assets, paleta, fuentes);
  assert(excesivo.some(a => a.field === 'body'), id + ': el exceso bloquea la exportación.');
  assert(!excesivo.cajas.some(c => c.campo === 'body'), 'No se dibuja un párrafo recortado.');
  const indivisible = renderComposition(uno.canvas, { ...pieza, text: { ...pieza.text, title: 'X'.repeat(160) } }, assets, paleta, fuentes);
  assert(indivisible.some(a => a.field === 'title'), 'Una palabra imposible genera aviso.');
  casos++;
}
assert(SEDE_CANONICA.length > 0);
console.log(`Correcto: ${casos} composiciones, escala 1×/2×, zonas seguras, resolución por foto, selección de encuadre, bloqueo de exceso, recursos y fichas compatibles. No verifica píxeles ni IndexedDB real.`);
