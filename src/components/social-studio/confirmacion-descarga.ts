import type { ArchivoDescarga } from './descargas';

export type SolicitudDescarga = { archivos: ArchivoDescarga[]; guardar: () => Promise<boolean>; descargarZIP?: () => void; cancelar: () => void };

/** La hoja común recibe los blobs ya preparados; Guardar aporta un gesto nuevo. */
export function confirmarDescargaTactil(archivos: ArchivoDescarga[], guardar: SolicitudDescarga['guardar'], descargarZIP?: () => void, cancelar: () => void = () => {}): boolean {
  if (!matchMedia('(pointer: coarse) and (hover: none)').matches) return false;
  const evento = new CustomEvent<SolicitudDescarga>('confirmar-descarga', { detail: { archivos, guardar, descargarZIP, cancelar }, cancelable: true });
  document.dispatchEvent(evento);
  if (!evento.defaultPrevented) throw new Error('No se ha podido abrir la revisión. Vuelve a intentarlo.');
  return true;
}
