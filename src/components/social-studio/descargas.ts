import { nombreDescarga, type Format } from './model';

export type ArchivoDescarga = { blob: Blob; nombre: string };
export const nombreEscalado = (nombre: string, escala = 1) => escala === 1 ? nombre : nombre.replace(/\.(png|jpg)$/i, `-${escala}x.$1`);
export const nombreArchivo = ({ blob, nombre }: ArchivoDescarga) => blob.type === 'image/jpeg' ? nombre.replace(/\.png$/i, '.jpg') : nombre;
// Nombre del proyecto abierto en el editor activo; solo hay un editor a la vez.
let nombreProyectoActivo = '';
export function fijarNombreProyecto(nombre: string) { nombreProyectoActivo = nombre; }
/** El ZIP toma el nombre del proyecto, sin caracteres que los sistemas de archivos no admiten. */
export function nombreZIP(escala = 1): string {
  const limpio = nombreProyectoActivo.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 120);
  return (limpio || 'sagrada-cena-laminas') + (escala > 1 ? `-${escala}x` : '') + '.zip';
}
export const archivosCompartibles = (archivos: ArchivoDescarga[]) => archivos.map(archivo => new File([archivo.blob], nombreArchivo(archivo), { type: archivo.blob.type }));

export function puedeCompartir(archivos: ArchivoDescarga[]): boolean {
  try {
    return matchMedia('(pointer: coarse) and (hover: none)').matches && !!navigator.share && !!navigator.canShare?.({ files: archivosCompartibles(archivos) });
  } catch { return false; }
}

export function compartirArchivos(archivos: ArchivoDescarga[]): Promise<void> {
  return navigator.share({ files: archivosCompartibles(archivos) });
}

export async function descargarSecuencia(archivos: ArchivoDescarga[]): Promise<void> {
  for (const [indice, archivo] of archivos.entries()) {
    if (indice) await new Promise(resolve => setTimeout(resolve, 300));
    descargarPNG(archivo.blob, nombreArchivo(archivo));
  }
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** ZIP STORE: mantiene los bytes originales de cada imagen, sin dependencias. */
export async function prepararZIP(archivos: ArchivoDescarga[]): Promise<Blob> {
  const partes: BlobPart[] = [], directorio: BlobPart[] = [];
  let posicion = 0, longitudDirectorio = 0;
  for (const archivo of archivos) {
    const nombre = new TextEncoder().encode(nombreArchivo(archivo));
    const datos = new Uint8Array(await archivo.blob.arrayBuffer());
    const crc = crc32(datos);
    const cabecera = new ArrayBuffer(30), local = new DataView(cabecera);
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x800, true);
    local.setUint16(12, 33, true);
    local.setUint32(14, crc, true); local.setUint32(18, datos.length, true); local.setUint32(22, datos.length, true); local.setUint16(26, nombre.length, true);
    partes.push(cabecera, nombre, archivo.blob);
    const entrada = new ArrayBuffer(46), central = new DataView(entrada);
    central.setUint32(0, 0x02014b50, true); central.setUint16(4, 20, true); central.setUint16(6, 20, true); central.setUint16(8, 0x800, true);
    central.setUint16(14, 33, true);
    central.setUint32(16, crc, true); central.setUint32(20, datos.length, true); central.setUint32(24, datos.length, true); central.setUint16(28, nombre.length, true); central.setUint32(42, posicion, true);
    directorio.push(entrada, nombre); longitudDirectorio += 46 + nombre.length;
    posicion += 30 + nombre.length + datos.length;
  }
  const fin = new ArrayBuffer(22), vista = new DataView(fin);
  vista.setUint32(0, 0x06054b50, true); vista.setUint16(8, archivos.length, true); vista.setUint16(10, archivos.length, true);
  vista.setUint32(12, longitudDirectorio, true); vista.setUint32(16, posicion, true);
  return new Blob([...partes, ...directorio, fin], { type: 'application/zip' });
}

export const nombreAgendaCulto = (fecha: string, formato: Format) => nombreDescarga('agenda-culto', formato, fecha);

/** Conserva el recurso un minuto para dar margen al permiso de descargas múltiples. */
export function descargarPNG(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = blob.type === 'image/jpeg' ? nombre.replace(/\.png$/i, '.jpg') : nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
