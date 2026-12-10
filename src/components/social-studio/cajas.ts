import { alturaLogica } from './escala-lienzo';
import { resolucionLienzo, type ResolucionImagen } from './remuestreo';
import { pintarTexto } from './texto-lienzo';
import type { Problem } from './model';

export type CajaBloque = { campo: string; x: number; y: number; ancho: number; alto: number };
/** Las incidencias conservan su contrato de lista; las cajas no pertenecen al bitmap. */
export type ResultadoDibujo = Problem[] & { cajas: CajaBloque[]; resoluciones: ResolucionImagen[] };
const dibujos = new WeakMap<CanvasRenderingContext2D, CajaBloque[]>();
export function iniciarCajas(ctx: CanvasRenderingContext2D) { dibujos.set(ctx, []); }
export function resultadoDibujo(ctx: CanvasRenderingContext2D, avisos: Problem[]): ResultadoDibujo {
  return Object.assign(avisos, { cajas: dibujos.get(ctx) ?? [], resoluciones: resolucionLienzo(ctx.canvas) });
}
/** Usa las métricas, alineación y línea base del mismo paso de dibujo. */
export function textoConCaja(ctx: CanvasRenderingContext2D, campo: string | undefined, valor: string, x: number, y: number, limite?: { inicio: number; fin: number }) {
  pintarTexto(ctx, valor, x, y);
  if (!campo || !valor.trim()) return;
  const m = ctx.measureText(valor);
  const izquierda = x - m.actualBoundingBoxLeft, arriba = Math.max(y - m.actualBoundingBoxAscent, limite?.inicio ?? 0);
  const derecha = x + m.actualBoundingBoxRight, abajo = Math.min(y + m.actualBoundingBoxDescent, limite?.fin ?? alturaLogica(ctx));
  if (derecha <= izquierda || abajo <= arriba) return;
  const cajas = dibujos.get(ctx);
  if (!cajas) return;
  const previa = cajas.find(caja => caja.campo === campo);
  if (previa) {
    const finX = Math.max(previa.x + previa.ancho, derecha), finY = Math.max(previa.y + previa.alto, abajo);
    previa.x = Math.min(previa.x, izquierda); previa.y = Math.min(previa.y, arriba);
    previa.ancho = finX - previa.x; previa.alto = finY - previa.y;
  } else cajas.push({ campo, x: izquierda, y: arriba, ancho: derecha - izquierda, alto: abajo - arriba });
}
