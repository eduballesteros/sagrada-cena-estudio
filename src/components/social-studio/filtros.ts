import type { ImagenTrabajo } from './imagenes-locales';
import { liberarLienzo } from './lienzos';
import { liberarReducciones } from './remuestreo';
const cache = new WeakMap<ImagenTrabajo, Map<number, HTMLCanvasElement>>();
export function liberarFiltros(imagen: ImagenTrabajo) {
  cache.get(imagen)?.forEach(canvas => { liberarReducciones(canvas); liberarLienzo(canvas); });
  cache.delete(imagen);
}

/** Respaldo local para motores sin Canvas.filter; conserva alfa y cachea cada brillo. */
export function imagenFiltrada(ctx: CanvasRenderingContext2D, imagen: ImagenTrabajo, brillo = 1): ImagenTrabajo | HTMLCanvasElement {
  if (typeof ctx.filter === 'string') {
    ctx.filter = brillo === 1 ? 'grayscale(1)' : `grayscale(1) brightness(${brillo})`;
    return imagen;
  }
  let versiones = cache.get(imagen);
  if (!versiones) { versiones = new Map(); cache.set(imagen, versiones); }
  const existente = versiones.get(brillo);
  if (existente) return existente;
  const canvas = document.createElement('canvas');
  try {
    canvas.width = imagen.naturalWidth; canvas.height = imagen.naturalHeight;
    const auxiliar = canvas.getContext('2d', { colorSpace: 'srgb' });
    if (!auxiliar) throw new Error('No se puede preparar la imagen en este navegador.');
    auxiliar.drawImage(imagen, 0, 0);
    const pixeles = auxiliar.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixeles.data.length; i += 4) {
      const gris = (pixeles.data[i] * .2126 + pixeles.data[i + 1] * .7152 + pixeles.data[i + 2] * .0722) * brillo;
      pixeles.data[i] = pixeles.data[i + 1] = pixeles.data[i + 2] = gris;
    }
    auxiliar.putImageData(pixeles, 0, 0); versiones.set(brillo, canvas);
    return canvas;
  } finally { if (versiones.get(brillo) !== canvas) liberarLienzo(canvas); }
}
