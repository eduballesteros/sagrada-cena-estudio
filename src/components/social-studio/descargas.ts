import { nombreDescarga, type Format } from './model';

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
