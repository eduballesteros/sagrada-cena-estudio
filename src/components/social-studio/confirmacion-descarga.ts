import type { ArchivoDescarga } from './descargas';

export type SolicitudDescarga = { archivos: ArchivoDescarga[]; guardar: () => Promise<boolean> };

/** La hoja común recibe los blobs ya preparados; Guardar aporta un gesto nuevo. */
export function confirmarDescargaTactil(archivos: ArchivoDescarga[], guardar: SolicitudDescarga['guardar']): boolean {
  if (!matchMedia('(any-pointer: coarse)').matches) return false;
  const evento = new CustomEvent<SolicitudDescarga>('confirmar-descarga', { detail: { archivos, guardar }, cancelable: true });
  document.dispatchEvent(evento);
  if (!evento.defaultPrevented) throw new Error('No se ha podido abrir la revisión. Vuelve a intentarlo.');
  return true;
}
