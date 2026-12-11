import { dibujarRecorte } from './remuestreo';
import type { ImagenTrabajo } from './imagenes-locales';
import type { Composition } from './render';

export type EncuadreFoto = { zoom: number; positionX: number; positionY: number; fotoCompleta?: boolean };
export type ZonaFoto = { x: number; y: number; ancho: number; alto: number; anchoImagen: number; altoImagen: number; contorno?: Path2D };
const zonas = new WeakMap<HTMLCanvasElement, ZonaFoto>();
export const zonaFoto = (canvas: HTMLCanvasElement) => zonas.get(canvas);
export const limpiarZonaFoto = (canvas: HTMLCanvasElement) => zonas.delete(canvas);
export const limitar = (valor: number, minimo = 0, maximo = 100) => Math.min(maximo, Math.max(minimo, valor));

/** La interacción usa el mismo recorte que el PNG, sin repetir coordenadas. */
export function registrarFoto(ctx: CanvasRenderingContext2D, x: number, y: number, ancho: number, alto: number, anchoImagen: number, altoImagen: number, contorno?: Path2D) {
  zonas.set(ctx.canvas, { x, y, ancho, alto, anchoImagen, altoImagen, contorno });
}
export function dibujarFoto(ctx: CanvasRenderingContext2D, imagen: ImagenTrabajo, pieza: Composition, x: number, y: number, ancho: number, alto: number) {
  const escala = Math.max(ancho / imagen.naturalWidth, alto / imagen.naturalHeight) * limitar(pieza.zoom, 1, 3);
  const w = imagen.naturalWidth * escala, h = imagen.naturalHeight * escala;
  registrarFoto(ctx, x, y, ancho, alto, w, h);
  dibujarRecorte(ctx, imagen, x, y, ancho, alto, escala, limitar(pieza.positionX ?? 50) / 100, limitar(pieza.positionY) / 100);
}
