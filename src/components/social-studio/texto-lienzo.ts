import { liberarLienzo } from './lienzos';

/** Conserva el suavizado de la tinta en escala de grises sobre el lienzo opaco.
 * Evita las franjas RGB que algunos motores activan al pintar letras directamente en RGB. */
const cache = new Map<string, HTMLCanvasElement>();
let pixeles = 0;
const presupuesto = 4_000_000;

export function pintarTexto(ctx: CanvasRenderingContext2D, valor: string, x: number, y: number) {
  if (!valor) return;
  const m = ctx.measureText(valor);
  const izquierda = Math.floor(x - m.actualBoundingBoxLeft) - 2, arriba = Math.floor(y - m.actualBoundingBoxAscent) - 2;
  const ancho = Math.max(1, Math.ceil(x + m.actualBoundingBoxRight) - izquierda + 2);
  const alto = Math.max(1, Math.ceil(y + m.actualBoundingBoxDescent) - arriba + 2);
  const estilos = { font: ctx.font, textAlign: ctx.textAlign, textBaseline: ctx.textBaseline, direction: ctx.direction, letterSpacing: ctx.letterSpacing, wordSpacing: ctx.wordSpacing, fontKerning: ctx.fontKerning, fontStretch: ctx.fontStretch, fontVariantCaps: ctx.fontVariantCaps };
  const clave = JSON.stringify([valor, estilos, ctx.fillStyle, x - izquierda, y - arriba, ancho, alto]);
  let tinta = cache.get(clave);
  try {
    if (!tinta) {
      tinta = document.createElement('canvas'); tinta.width = ancho; tinta.height = alto;
      const auxiliar = tinta.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
      if (!auxiliar) throw new Error('No se puede preparar el texto en este navegador.');
      Object.assign(auxiliar, estilos); auxiliar.fillStyle = ctx.fillStyle;
      auxiliar.fillText(valor, x - izquierda, y - arriba);
      if (ancho * alto <= presupuesto) {
        while (cache.size >= 128 || pixeles + ancho * alto > presupuesto) {
          const primera = cache.keys().next().value!;
          const anterior = cache.get(primera)!;
          pixeles -= anterior.width * anterior.height; cache.delete(primera); liberarLienzo(anterior);
        }
        cache.set(clave, tinta); pixeles += ancho * alto;
      }
    } else { cache.delete(clave); cache.set(clave, tinta); }
    ctx.drawImage(tinta, izquierda, arriba);
  } finally { if (tinta && cache.get(clave) !== tinta) liberarLienzo(tinta); }
}
