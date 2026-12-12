import { geometriaPie, safeArea, validNumber } from './model';
import { dibujarRecurso } from './remuestreo';
import type { Assets, Composition } from './render';
import type { ImagenTrabajo } from './imagenes-locales';

/** Reserva horizontal junto al escudo, a la escala 0,7 de la firma de YouTube. */
export function geometriaEmblemaYoutube(parroquia: ImagenTrabajo) {
  const alto = 112 * .7;
  const ancho = alto * parroquia.naturalWidth / parroquia.naturalHeight;
  return { x: 56 + 92 * .7 + 12, y: 550 + 24 * .7, ancho, alto, reserva: ancho + 26 };
}

export type PosicionEmblemaParroquial = 'ninguno' | 'superior-derecha' | 'superior-izquierda' | 'pie';

export const POSICIONES_EMBLEMA_PARROQUIAL = [
  'ninguno',
  'superior-derecha',
  'superior-izquierda',
  'pie',
] as const satisfies readonly PosicionEmblemaParroquial[];

function tienePaginacion(composition: Composition): boolean {
  if (composition.actoCultural?.datos.carrusel) return true;
  if (composition.carruselEditorial) return true;
  if (composition.comunicado?.datos.doble) return true;
  if (composition.cultoCarrusel) return true;
  if (composition.domingo?.doble) return true;
  if (composition.cronica && composition.cronica.total > 1) return true;
  if (composition.evento?.carrusel) return true;
  if (composition.template === 'M03' && validNumber(composition.text.number)) return true;
  return false;
}

/** Dibuja el emblema oficial de la Parroquia de San Román en la posición elegida dentro de la zona segura. */
export function dibujarEmblemaParroquial(
  ctx: CanvasRenderingContext2D,
  assets: Assets,
  composition: Composition,
): void {
  if (composition.actoCultural?.datos.vincularEmblema && composition.actoCultural.datos.beneficio.trim()) return;
  const posicion = composition.emblemaParroquial;
  if (!posicion || posicion === 'ninguno' || !assets.parish) return;

  if (composition.cultoYoutube || composition.cronicaYoutube || composition.miniaturaYoutube) {
    const { x, y, ancho, alto } = geometriaEmblemaYoutube(assets.parish);
    dibujarRecurso(ctx, assets.parish, x, y, ancho, alto, 'emblema parroquial');
    return;
  }

  const historia = composition.format === '9-16';
  const safe = safeArea(composition.format, composition.template === 'M06');
  const { footerY } = geometriaPie(composition.format);
  const proporcion = assets.parish.naturalWidth / assets.parish.naturalHeight;

  if (posicion === 'superior-derecha' || posicion === 'superior-izquierda') {
    const alto = historia ? 96 : 86;
    const ancho = alto * proporcion;
    const y = composition.agendaCulto ? safe.top + 8 : safe.top + 48;
    const x = posicion === 'superior-derecha' ? safe.right - ancho : safe.left;
    dibujarRecurso(ctx, assets.parish, x, y, ancho, alto, 'emblema parroquial');
    return;
  }

  // Posición en la banda del pie institucional, respetando la paginación NN | TT si existe.
  const alto = historia ? 78 : 72;
  const ancho = alto * proporcion;
  const margenPaginacion = tienePaginacion(composition) ? 116 : 0;
  const x = safe.right - margenPaginacion - ancho;
  const y = composition.agendaCulto
    ? (historia ? 1776 - 124 : 1298 - 118) + 16
    : footerY + (112 - alto) / 2;
  dibujarRecurso(ctx, assets.parish, x, y, ancho, alto, 'emblema parroquial');
}
