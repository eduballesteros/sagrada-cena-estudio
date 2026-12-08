import { useEffect, useRef } from 'react';

export type ImagenTrabajo = HTMLImageElement | (ImageBitmap & { naturalWidth: number; naturalHeight: number; src: string });

type Fallo = 'lectura' | 'formato' | 'tamano' | 'danada';
class ErrorImagen extends Error {
  constructor(readonly tipo: Fallo) { super(tipo); }
}
const mensajes: Record<Fallo, string> = {
  lectura: 'No se puede leer el archivo. Vuelve a elegirlo desde este dispositivo o elige otra imagen.',
  formato: 'El formato no está admitido. Guarda la imagen como JPG o PNG y vuelve a elegirla. También se admite WebP.',
  tamano: 'La imagen supera los 20 MB o los 48 megapíxeles. Reduce el tamaño o las dimensiones y vuelve a elegirla.',
  danada: 'El archivo está dañado o incompleto. Vuelve a guardarlo como JPG o PNG o elige otra imagen.',
};
export const imageError = (error: unknown) => mensajes[error instanceof ErrorImagen ? error.tipo : 'lectura'];
export const cargaCancelada = (error: unknown) => error instanceof DOMException && error.name === 'AbortError';

// Ningún formato admitido llega al decodificador sin dimensiones válidas de su cabecera.
export function dimensionesCabecera(buffer: ArrayBuffer): [number, number] {
  const b = new Uint8Array(buffer), v = new DataView(buffer);
  const texto = (desde: number, hasta: number) => String.fromCharCode(...b.subarray(desde, hasta));
  if (b.length >= 24 && texto(0, 8) === '\x89PNG\r\n\x1a\n' && texto(12, 16) === 'IHDR') return [v.getUint32(16), v.getUint32(20)];
  if (b.length >= 12 && texto(0, 4) === 'RIFF' && texto(8, 12) === 'WEBP') {
    for (let p = 12; p + 8 <= b.length;) {
      const tipo = texto(p, p + 4), n = v.getUint32(p + 4, true), d = p + 8;
      if (d + n > b.length) break;
      const u24 = (i: number) => b[i] | b[i + 1] << 8 | b[i + 2] << 16;
      if (tipo === 'VP8X' && n >= 10) return [u24(d + 4) + 1, u24(d + 7) + 1];
      if (tipo === 'VP8 ' && n >= 10 && texto(d + 3, d + 6) === '\x9d\x01\x2a') return [v.getUint16(d + 6, true) & 0x3fff, v.getUint16(d + 8, true) & 0x3fff];
      if (tipo === 'VP8L' && n >= 5 && b[d] === 0x2f) return [1 + (v.getUint32(d + 1, true) & 0x3fff), 1 + ((v.getUint32(d + 1, true) >>> 14) & 0x3fff)];
      p = d + n + (n & 1);
    }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let p = 2;
    while (p + 3 < b.length) {
      if (b[p++] !== 0xff) break;
      while (b[p] === 0xff) p++;
      const marcador = b[p++];
      if (marcador === 0xda || marcador === 0xd9) break;
      if (marcador === 0x01 || marcador >= 0xd0 && marcador <= 0xd7) continue;
      if (p + 2 > b.length) break;
      const longitud = v.getUint16(p);
      if (longitud < 2 || p + longitud > b.length) break;
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marcador) && longitud >= 8) return [v.getUint16(p + 5), v.getUint16(p + 3)];
      p += longitud;
    }
  }
  throw new ErrorImagen('danada');
}

// EXIF puede girar el raster antes del resize. Lee solo metadatos, nunca píxeles.
function orientacionCabecera(buffer: ArrayBuffer): number {
  const b = new Uint8Array(buffer), v = new DataView(buffer);
  const texto = (p: number, n: number) => String.fromCharCode(...b.subarray(p, p + n));
  function exif(inicio: number, fin: number): number {
    let t = inicio;
    if (texto(t, 6) === 'Exif\0\0') t += 6;
    if (t + 8 > fin) return 1;
    const little = texto(t, 2) === 'II';
    if (!little && texto(t, 2) !== 'MM' || v.getUint16(t + 2, little) !== 42) return 1;
    const ifd = t + v.getUint32(t + 4, little);
    if (ifd < t + 8 || ifd + 2 > fin) return 1;
    const cantidad = v.getUint16(ifd, little);
    for (let i = 0, p = ifd + 2; i < cantidad && p + 12 <= fin; i++, p += 12) {
      if (v.getUint16(p, little) === 0x112 && v.getUint16(p + 2, little) === 3 && v.getUint32(p + 4, little) === 1) return v.getUint16(p + 8, little);
    }
    return 1;
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let p = 2; p + 4 <= b.length;) {
      if (b[p++] !== 0xff) break;
      while (b[p] === 0xff) p++;
      const marcador = b[p++];
      if (marcador === 0xda || marcador === 0xd9) break;
      if (marcador === 1 || marcador >= 0xd0 && marcador <= 0xd7) continue;
      if (p + 2 > b.length) break;
      const n = v.getUint16(p);
      if (n < 2 || p + n > b.length) break;
      if (marcador === 0xe1 && texto(p + 2, 6) === 'Exif\0\0') return exif(p + 2, p + n);
      p += n;
    }
  } else if (texto(1, 3) === 'PNG') {
    for (let p = 8; p + 12 <= b.length;) {
      const n = v.getUint32(p);
      if (p + 12 + n > b.length) break;
      if (texto(p + 4, 4) === 'eXIf') return exif(p + 8, p + 8 + n);
      p += n + 12;
    }
  } else if (texto(0, 4) === 'RIFF') {
    for (let p = 12; p + 8 <= b.length;) {
      const n = v.getUint32(p + 4, true);
      if (p + 8 + n > b.length) break;
      if (texto(p, 4) === 'EXIF') return exif(p + 8, p + 8 + n);
      p += 8 + n + (n & 1);
    }
  }
  return 1;
}

// 1920 × zoom máximo 3 × margen del 10 %. Las imágenes menores no se remuestrean.
const ladoTrabajo = 6336;
let turno = Promise.resolve();
let generacion = 0;
let cancelarDecode: (() => void) | undefined;
const propias = new WeakSet<ImagenTrabajo>();
const originales = new WeakMap<ImagenTrabajo, File>();
export const archivoImagen = (imagen: ImagenTrabajo) => originales.get(imagen);
export function cancelarImagenesLocales() { generacion++; cancelarDecode?.(); }
export const esperarImagenesLocales = () => turno;
export function liberarImagen(imagen: ImagenTrabajo | null) {
  if (imagen && propias.delete(imagen)) {
    if ('close' in imagen) imagen.close();
    else imagen.removeAttribute('src');
  }
}

export function localImage(archivo: File): Promise<ImagenTrabajo> {
  cancelarImagenesLocales();
  const id = generacion;
  const comprobar = () => { if (id !== generacion) throw new DOMException('Carga sustituida', 'AbortError'); };
  const tarea = turno.then(async () => {
    comprobar();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) throw new ErrorImagen('formato');
    if (archivo.size > 20 * 1024 * 1024) throw new ErrorImagen('tamano');
    let buffer: ArrayBuffer;
    try { buffer = await archivo.arrayBuffer(); } catch { throw new ErrorImagen('lectura'); }
    comprobar();
    let [ancho, alto] = dimensionesCabecera(buffer);
    if (!ancho || !alto) throw new ErrorImagen('danada');
    if (ancho * alto > 48_000_000) throw new ErrorImagen('tamano');
    if ([5, 6, 7, 8].includes(orientacionCabecera(buffer))) [ancho, alto] = [alto, ancho];
    const escala = Math.min(1, ladoTrabajo / Math.max(ancho, alto));
    let bitmap: ImageBitmap | undefined, imagen: HTMLImageElement | undefined, lienzo: HTMLCanvasElement | undefined;
    const urls: string[] = [];
    async function abrir(blob: Blob) {
      const url = URL.createObjectURL(blob); urls.push(url);
      const foto = new Image(); imagen = foto;
      cancelarDecode = () => foto.removeAttribute('src');
      foto.src = url;
      await foto.decode(); comprobar();
      return foto;
    }
    try {
      if (escala === 1) await abrir(archivo);
      else {
        // El decodificador puede necesitar memoria nativa transitoria; nunca se solapa con otro.
        if (typeof createImageBitmap === 'function') bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image', colorSpaceConversion: 'default', resizeWidth: Math.round(ancho * escala), resizeHeight: Math.round(alto * escala), resizeQuality: 'high' });
        else await abrir(archivo);
        comprobar();
        if (bitmap) {
          const trabajo = Object.assign(bitmap, { naturalWidth: bitmap.width, naturalHeight: bitmap.height, src: `local:${id}` });
          propias.add(trabajo); bitmap = undefined;
          originales.set(trabajo, archivo);
          return trabajo;
        }
        lienzo = document.createElement('canvas');
        const fuente = imagen!;
        lienzo.width = Math.round(imagen!.naturalWidth * escala);
        lienzo.height = Math.round(imagen!.naturalHeight * escala);
        const contexto = lienzo.getContext('2d');
        if (!contexto) throw new ErrorImagen('lectura');
        contexto.imageSmoothingQuality = 'high';
        contexto.drawImage(fuente, 0, 0, lienzo.width, lienzo.height);
        imagen?.removeAttribute('src'); imagen = undefined;
        const blob = await new Promise<Blob>((resolve, reject) => lienzo!.toBlob(b => b ? resolve(b) : reject(new ErrorImagen('lectura')), 'image/png'));
        comprobar();
        lienzo.width = lienzo.height = 0;
        await abrir(blob);
      }
      comprobar();
      propias.add(imagen!);
      originales.set(imagen!, archivo);
      return imagen!;
    } catch (error) {
      imagen?.removeAttribute('src');
      comprobar();
      throw error instanceof ErrorImagen ? error : new ErrorImagen('danada');
    } finally {
      cancelarDecode = undefined;
      bitmap?.close();
      if (lienzo) lienzo.width = lienzo.height = 0;
      urls.forEach(url => URL.revokeObjectURL(url));
    }
  });
  // La siguiente tarea espera también el descarte y la liberación de la anterior.
  turno = tarea.then(() => undefined, () => undefined);
  return tarea;
}

// Libera las imágenes retiradas, sustituidas o desmontadas; respeta recursos oficiales compartidos.
export function useImagenesLocales(imagenes: (ImagenTrabajo | null)[]) {
  const anteriores = useRef(new Set<ImagenTrabajo>());
  useEffect(() => {
    const actuales = new Set(imagenes.filter((i): i is ImagenTrabajo => i !== null));
    anteriores.current.forEach(i => { if (!actuales.has(i)) liberarImagen(i); });
    anteriores.current = actuales;
  });
  useEffect(() => () => {
    cancelarImagenesLocales();
    anteriores.current.forEach(liberarImagen);
    anteriores.current.clear();
  }, []);
}
