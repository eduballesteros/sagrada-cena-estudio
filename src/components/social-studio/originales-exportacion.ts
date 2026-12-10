import { archivoImagen, dimensionesCabecera, orientacionCabecera, type ImagenTrabajo } from './imagenes-locales';
import { liberarFiltros } from './filtros';
import { fuenteResolucion, liberarReducciones, resolucionLienzo } from './remuestreo';

type Redibujar = (sustituciones: Map<ImagenTrabajo, ImagenTrabajo>) => void;
const dibujos = new WeakMap<HTMLCanvasElement, Redibujar>();
export function registrarExportacion(canvas: HTMLCanvasElement, dibujar: Redibujar) { dibujos.set(canvas, dibujar); }

/** Solo la entrega recupera originales; el presupuesto conjunto conserva el límite de 52 Mpx. */
export async function conOriginalesExportacion<T>(canvas: HTMLCanvasElement, codificar: (avisos: string[]) => Promise<T>): Promise<T> {
  const dibujar = dibujos.get(canvas), sustituciones = new Map<ImagenTrabajo, ImagenTrabajo>();
  const avisos: string[] = [], visitadas = new Set<ImagenTrabajo>();
  let pixeles = 0;
  try {
    for (const registro of resolucionLienzo(canvas)) {
      const fuente = fuenteResolucion(registro);
      if (!dibujar || !fuente || !('naturalWidth' in fuente) || registro.factorAmpliacion <= 1 || visitadas.has(fuente)) continue;
      visitadas.add(fuente);
      const archivo = archivoImagen(fuente);
      if (!archivo) continue;
      let original: ImageBitmap | undefined;
      try {
        if (archivo.size > 20 * 1024 * 1024) throw new Error();
        const buffer = await archivo.arrayBuffer();
        let [w, h] = dimensionesCabecera(buffer);
        if ([5, 6, 7, 8].includes(orientacionCabecera(buffer))) [w, h] = [h, w];
        if (w * h <= fuente.naturalWidth * fuente.naturalHeight) continue;
        if (!w || !h || pixeles + w * h > 52_000_000) throw new Error();
        original = await createImageBitmap(archivo);
        if (original.width !== w || original.height !== h) throw new Error();
        const imagen = Object.assign(original, { naturalWidth: w, naturalHeight: h, src: fuente.src });
        sustituciones.set(fuente, imagen);
        pixeles += w * h;
        original = undefined;
      } catch {
        avisos.push(`${registro.recurso}: se usa la imagen de trabajo; no se ha podido recuperar el original dentro de los límites de memoria.`);
      } finally { original?.close(); }
    }
    if (sustituciones.size && dibujar) {
      try { dibujar(sustituciones); }
      catch {
        dibujar(new Map());
        avisos.push('Se usa la imagen de trabajo: el navegador no ha podido dibujar los originales.');
      }
    }
    return await codificar(avisos);
  } finally {
    sustituciones.forEach(imagen => {
      liberarFiltros(imagen); liberarReducciones(imagen);
      if ('close' in imagen) imagen.close();
    });
  }
}
