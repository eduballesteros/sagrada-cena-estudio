import { imagenFiltrada } from './filtros';
import { registrarResolucion, dibujarRecurso } from './remuestreo';
import type { ImagenTrabajo } from './imagenes-locales';

/** Símbolo de fondo (filigrana): centrado, en gris y casi transparente.
 *  La opacidad (7 % en claro, 10 % en oscuro) apenas altera el fondo, así que la tinta conserva su contraste AA. */
export function pintarFiligrana(ctx: CanvasRenderingContext2D, imagen: ImagenTrabajo, oscuro: boolean, alto: number) {
  const lado = Math.min(760, alto * .56);
  const escala = Math.min(lado / imagen.naturalWidth, lado / imagen.naturalHeight);
  const w = imagen.naturalWidth * escala, h = imagen.naturalHeight * escala;
  ctx.save();
  ctx.globalAlpha = oscuro ? .10 : .07;
  registrarResolucion(ctx, imagen, escala, 'filigrana');
  const fuente = imagenFiltrada(ctx, imagen, oscuro ? 1.8 : 1);
  dibujarRecurso(ctx, fuente, 540 - w / 2, alto / 2 - h / 2, w, h);
  ctx.restore();
}
