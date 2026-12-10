import { useState } from 'react';
import { confirmarDescargaTactil } from './confirmacion-descarga';
import { compartirArchivos, descargarPNG, descargarSecuencia, nombreEscalado, puedeCompartir, prepararZIP, type ArchivoDescarga } from './descargas';

type ArchivoPNG = ArchivoDescarga;
export type LoteDescarga = { archivos: ArchivoDescarga[]; zip: Blob | null; compartir: boolean; estado: string; escala: number };
type ResultadoPNG = { archivos: ArchivoPNG[]; estado: string };
type Opciones = { mensajeError: string; detalleError?: boolean; limpiarPrimero?: boolean; escala?: number };

export function prepararPNG(lienzo: HTMLCanvasElement, mensajeError: string, tipo: 'image/png' | 'image/jpeg' = 'image/png'): Promise<Blob> {
  return new Promise((resolve, reject) => lienzo.toBlob(valor => valor && valor.type === tipo ? resolve(valor) : reject(new Error(mensajeError)), tipo, tipo === 'image/jpeg' ? .97 : undefined));
}

/** Cada editor decide qué valida y codifica; se descarga solo tras preparar el lote entero. */
export function useExportarPNG(setError: (valor: string) => void, setEstado: (valor: string) => void) {
  const [exportando, setExportando] = useState(false);
  const [lote, setLote] = useState<LoteDescarga | null>(null);
  function informar(archivos: ArchivoDescarga[], texto: string) {
    setEstado(texto);
    setLote(actual => actual?.archivos === archivos ? { ...actual, estado: texto } : actual);
  }
  async function compartir(archivos: ArchivoDescarga[]) {
    try {
      await compartirArchivos(archivos);
      informar(archivos, `Se han entregado ${archivos.length} imágenes al menú de compartir. Comprueba dónde las has guardado.`);
      return true;
    } catch (razon) {
      const nombre = razon instanceof Error ? razon.name : '';
      informar(archivos, nombre === 'AbortError' ? 'Guardado cancelado. Las imágenes siguen preparadas.'
        : nombre === 'NotAllowedError' ? `Imágenes preparadas. Pulsa «Guardar las ${archivos.length} imágenes» para abrir el menú.`
          : 'No se ha podido compartir. Puedes descargar el ZIP o cada lámina.');
      return false;
    }
  }
  async function exportar(preparar: () => Promise<ResultadoPNG>, { mensajeError, detalleError = true, limpiarPrimero = false, escala = 1 }: Opciones) {
    if (limpiarPrimero) { setError(''); setExportando(true); }
    else { setExportando(true); setError(''); }
    try {
      await document.fonts.ready;
      const resultado = await preparar();
      const archivos = escala === 1 ? resultado.archivos : resultado.archivos.map(archivo => ({
        ...archivo, nombre: nombreEscalado(archivo.nombre, escala),
      }));
      if (escala > 1) {
        resultado.estado = 'Alta resolución (2×). ' + resultado.estado.replace(/1080 × (\d+)/g, (_, alto: string) => `2160 × ${Number(alto) * 2}`);
        resultado.archivos.forEach((archivo, indice) => { resultado.estado = resultado.estado.replaceAll(archivo.nombre, archivos[indice].nombre); });
      }
      if (matchMedia('(any-pointer: coarse)').matches) {
        const compartible = puedeCompartir(archivos);
        const zip = archivos.length > 1 ? await prepararZIP(archivos) : null;
        setLote(archivos.length > 1 ? { archivos, zip, compartir: compartible, escala, estado: `${archivos.length} imágenes preparadas. Revisa cómo quedarán antes de guardarlas.` } : null);
        setEstado('Imágenes preparadas. Revisa cómo quedarán antes de guardarlas.');
        confirmarDescargaTactil(archivos, async () => {
          if (compartible) return compartir(archivos);
          if (zip) descargarPNG(zip, escala > 1 ? 'sagrada-cena-laminas-2x.zip' : 'sagrada-cena-laminas.zip');
          else await descargarSecuencia(archivos);
          informar(archivos, zip ? 'Imágenes reunidas en un ZIP y enviadas a descargas.' : resultado.estado.replaceAll('PNG', archivos[0]?.blob.type === 'image/jpeg' ? 'JPG' : 'PNG'));
          return true;
        });
        return;
      }
      if (archivos.length > 1) {
        const compartible = puedeCompartir(archivos);
        // Conservamos los blobs para reintentar con un gesto nuevo, sin volver a dibujar.
        setLote({ archivos, zip: null, compartir: compartible, escala, estado: `${archivos.length} imágenes${escala > 1 ? ' en alta resolución (2×)' : ''} preparadas. Preparando el ZIP…` });
        if (compartible) await compartir(archivos);
        const zip = await prepararZIP(archivos);
        setLote(actual => actual?.archivos === archivos ? { ...actual, zip } : actual);
        if (!compartible) {
          if (matchMedia('(any-pointer: coarse)').matches) {
            descargarPNG(zip, escala > 1 ? 'sagrada-cena-laminas-2x.zip' : 'sagrada-cena-laminas.zip');
            informar(archivos, `${archivos.length} imágenes reunidas en un ZIP. También puedes guardar cada lámina por separado.`);
          } else {
            await descargarSecuencia(archivos);
            informar(archivos, `${archivos.length} imágenes enviadas a descargas. Si falta alguna, usa el ZIP o su botón individual.`);
          }
        }
      } else {
        setLote(null);
        await descargarSecuencia(archivos);
        setEstado(archivos.some(archivo => archivo.blob.type === 'image/jpeg') ? resultado.estado.replaceAll('PNG', 'JPG') : resultado.estado);
      }
    } catch (razon) {
      setError(detalleError && razon instanceof Error ? razon.message : mensajeError);
    } finally { setExportando(false); }
  }
  async function guardarLote() {
    if (!lote || exportando) return;
    if (confirmarDescargaTactil(lote.archivos, () => compartir(lote.archivos))) return;
    setExportando(true);
    try { await compartir(lote.archivos); }
    finally { setExportando(false); }
  }
  return { exportando, exportar, lote, guardarLote };
}
