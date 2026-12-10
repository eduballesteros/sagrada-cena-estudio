import { escalaTransformacion, redondearPixel } from './escala-lienzo';
import type { ImagenTrabajo } from './imagenes-locales';
import { liberarLienzo } from './lienzos';

type Fuente = ImagenTrabajo | HTMLCanvasElement;
export type ResolucionImagen = { recurso: string; factorAmpliacion: number; nativos: [number, number]; recomendados: [number, number] };
const reducciones = new WeakMap<Fuente, HTMLCanvasElement[]>();
export function liberarReducciones(imagen: Fuente) {
  reducciones.get(imagen)?.forEach(liberarLienzo);
  reducciones.delete(imagen);
}
const resoluciones = new WeakMap<HTMLCanvasElement, ResolucionImagen[]>();
const fuentesResolucion = new WeakMap<ResolucionImagen, Fuente>();
export const fuenteResolucion = (registro: ResolucionImagen) => fuentesResolucion.get(registro);
export function iniciarResoluciones(canvas: HTMLCanvasElement) { resoluciones.set(canvas, []); }
export const resolucionLienzo = (canvas: HTMLCanvasElement) => resoluciones.get(canvas) ?? [];
const dimensiones = (imagen: Fuente): [number, number] => 'naturalWidth' in imagen ? [imagen.naturalWidth, imagen.naturalHeight] : [imagen.width, imagen.height];

export function registrarResolucion(ctx: CanvasRenderingContext2D, imagen: Fuente, factor: number, recurso = 'fotografía') {
  const [w, h] = dimensiones(imagen);
  factor *= escalaTransformacion(ctx);
  const registro: ResolucionImagen = { recurso, factorAmpliacion: factor, nativos: [w, h], recomendados: [Math.ceil(w * factor), Math.ceil(h * factor)] };
  fuentesResolucion.set(registro, imagen);
  resoluciones.get(ctx.canvas)?.push(registro);
}

/** Pirámide por recurso, independiente del recorte: arrastrar reutiliza todos los niveles.
 * La clave débil permite liberar los niveles al retirar la fotografía del editor. */
export function dibujarImagenNitida(ctx: CanvasRenderingContext2D, imagen: Fuente, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) {
  if (Math.min(sw, sh, dw, dh) <= 0) return;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const [ancho, alto] = dimensiones(imagen);
  const k = escalaTransformacion(ctx);
  let fuente: Fuente = imagen, nivel = 0;
  let niveles = reducciones.get(imagen);
  if (!niveles) { niveles = []; reducciones.set(imagen, niveles); }
  while ((sw * dimensiones(fuente)[0] / ancho > dw * k * 2 || sh * dimensiones(fuente)[1] / alto > dh * k * 2) && Math.max(...dimensiones(fuente)) > 1) {
    let siguiente = niveles[nivel];
    if (!siguiente) {
      const [w, h] = dimensiones(fuente);
      siguiente = document.createElement('canvas');
      siguiente.width = Math.max(1, Math.ceil(w / 2)); siguiente.height = Math.max(1, Math.ceil(h / 2));
      try {
        const auxiliar = siguiente.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
        if (!auxiliar) break;
        auxiliar.imageSmoothingEnabled = true; auxiliar.imageSmoothingQuality = 'high';
        auxiliar.drawImage(fuente, 0, 0, siguiente.width, siguiente.height);
        niveles.push(siguiente);
      } finally {
        // Los niveles válidos viven con el recurso y se liberan al retirarlo.
        if (!niveles.includes(siguiente)) liberarLienzo(siguiente);
      }
    }
    fuente = siguiente; nivel++;
  }
  const [w, h] = dimensiones(fuente);
  ctx.drawImage(fuente, sx * w / ancho, sy * h / alto, sw * w / ancho, sh * h / alto, redondearPixel(dx, k), redondearPixel(dy, k), redondearPixel(dw, k), redondearPixel(dh, k));
}

export function dibujarRecurso(ctx: CanvasRenderingContext2D, imagen: Fuente, x: number, y: number, w: number, h: number, recurso?: string) {
  const [ancho, alto] = dimensiones(imagen);
  if (recurso) registrarResolucion(ctx, imagen, Math.max(w / ancho, h / alto), recurso);
  dibujarImagenNitida(ctx, imagen, 0, 0, ancho, alto, x, y, w, h);
}

/** Conserva exactamente el encuadre; solo rasteriza el rectángulo visible del original. */
export function dibujarRecorte(ctx: CanvasRenderingContext2D, imagen: ImagenTrabajo, x: number, y: number, w: number, h: number, escala: number, horizontal: number, vertical: number, recurso = 'fotografía') {
  const sw = w / escala, sh = h / escala;
  registrarResolucion(ctx, imagen, escala, recurso);
  dibujarImagenNitida(ctx, imagen, (imagen.naturalWidth - sw) * horizontal, (imagen.naturalHeight - sh) * vertical, sw, sh, x, y, w, h);
}

/** Redondea el origen de bandas y filetes; mantiene los grosores editoriales de 1,5 px. */
export function rectanguloNitido(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const k = escalaTransformacion(ctx);
  ctx.fillRect(redondearPixel(x, k), redondearPixel(y, k), redondearPixel(w, k), h === 1.5 ? h : redondearPixel(h, k));
}
