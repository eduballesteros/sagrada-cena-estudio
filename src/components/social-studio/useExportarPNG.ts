import { useState } from 'react';
import { dimensionesCabecera } from './imagenes-locales';
import { conOriginalesExportacion } from './originales-exportacion';
import { escalaLienzo } from './escala-lienzo';
import { resolucionLienzo } from './remuestreo';
import { confirmarDescargaTactil } from './confirmacion-descarga';
import { compartirArchivos, descargarPNG, nombreArchivo, nombreEscalado, puedeCompartir, prepararZIP, type ArchivoDescarga } from './descargas';

type ArchivoPNG = ArchivoDescarga;
type ResultadoPNG = { archivos: ArchivoPNG[]; estado: string };
type Opciones = { mensajeError: string; detalleError?: boolean; limpiarPrimero?: boolean; escala?: number };

const avisosBlob = new WeakMap<Blob, string[]>();
export const avisosPNG = (blob: Blob) => avisosBlob.get(blob) ?? [];
function avisosArchivos(archivos: ArchivoDescarga[]) {
  return archivos.flatMap((archivo, i) => (avisosBlob.get(archivo.blob) ?? []).map(aviso => `Lámina ${i + 1} (${archivo.nombre}): ${aviso}`)).join(' ');
}
export async function prepararPNG(lienzo: HTMLCanvasElement, mensajeError: string, tipo: 'image/png' | 'image/jpeg' = 'image/png', calidad = 1): Promise<Blob> {
  const ancho = lienzo.width, alto = lienzo.height;
  const fallo = escalaLienzo(lienzo) > 1 ? 'No se ha podido preparar a 2×; prueba la descarga normal' : mensajeError;
  try {
    return await conOriginalesExportacion(lienzo, async avisos => {
      const contexto = lienzo.getContext('2d');
      if (!contexto || contexto.isContextLost()) throw new Error(fallo);
      const blob = await new Promise<Blob>((resolve, reject) => lienzo.toBlob(valor => valor && valor.type === tipo ? resolve(valor) : reject(new Error(fallo)), tipo, tipo === 'image/jpeg' ? calidad : undefined));
      const [w, h] = dimensionesCabecera(await blob.arrayBuffer());
      if (w !== ancho || h !== alto || contexto.isContextLost()) throw new Error(fallo);
      const ampliaciones = resolucionLienzo(lienzo).filter(r => r.factorAmpliacion > 1).map(r => `${r.recurso}: ${r.factorAmpliacion > 1.6 ? 'ampliación fuerte' : r.factorAmpliacion > 1.25 ? 'puede perder nitidez' : 'ampliación leve'} (${r.nativos.join(' × ')} px; factor ${r.factorAmpliacion.toFixed(2)}).`);
      avisosBlob.set(blob, [...avisos, ...ampliaciones]);
      return blob;
    });
  } catch { throw new Error(fallo); }
}

/** Prepara el lote completo antes de entregar archivos al navegador o al sistema. */
export function useExportarPNG(setError: (valor: string) => void, setEstado: (valor: string) => void) {
  const [exportando, setExportando] = useState(false);
  const [altaResolucion, cambiarResolucion] = useState(false);
  const [progreso, setProgreso] = useState('Preparando lámina 1 de 1…');
  async function exportar(preparar: (progreso: (actual: number, total: number) => void) => Promise<ResultadoPNG>, { mensajeError, detalleError = true, escala = 1 }: Opciones) {
    setError(''); setExportando(true);
    const informarProgreso = (actual: number, total: number) => {
      const texto = `Preparando lámina ${actual} de ${total}…`;
      setProgreso(texto); setEstado(texto);
    };
    try {
      await document.fonts.ready;
      const resultado = await preparar(informarProgreso);
      const archivos = resultado.archivos.map(archivo => ({ ...archivo, nombre: nombreEscalado(archivo.nombre, escala) }));
      if (!archivos.length) throw new Error('No hay imágenes preparadas.');
      const zip = archivos.length > 1 ? await prepararZIP(archivos) : null;
      const nombreZIP = escala > 1 ? 'sagrada-cena-laminas-2x.zip' : 'sagrada-cena-laminas.zip';
      const informar = (texto: string) => setEstado([texto, avisosArchivos(archivos)].filter(Boolean).join(' '));
      const descargar = () => {
        if (zip) descargarPNG(zip, nombreZIP);
        else descargarPNG(archivos[0].blob, nombreArchivo(archivos[0]));
        informar(zip ? `Listo. Las ${archivos.length} imágenes se han enviado a descargas en un ZIP.` : 'Listo. Imagen enviada a descargas.');
      };
      if (puedeCompartir(archivos)) {
        informar('Imágenes preparadas. Revisa cómo quedarán antes de guardarlas.');
        confirmarDescargaTactil(archivos, async () => {
          try {
            // Compartir se invoca antes de cualquier espera para conservar el gesto en iOS.
            await compartirArchivos(archivos);
            informar(`Se han entregado ${archivos.length} imágenes al menú de compartir. Comprueba dónde las has guardado.`);
            return true;
          } catch (razon) {
            const cancelado = razon instanceof Error && razon.name === 'AbortError';
            informar(cancelado ? 'Guardado cancelado. Las imágenes siguen preparadas.' : 'No se ha podido compartir. Vuelve a intentarlo o descarga el ZIP.');
            return false;
          }
        }, zip ? descargar : undefined, () => informar('Guardado cancelado. Vuelve a pulsar Descargar cuando quieras intentarlo.'));
      } else descargar();
    } catch (razon) {
      const detalle = razon instanceof Error ? razon.message : mensajeError;
      setError(escala > 1 ? detalle.startsWith('No se ha podido preparar a 2×') ? detalle : 'No se ha podido preparar a 2×; prueba la descarga normal. ' + detalle : detalleError ? detalle : mensajeError);
    } finally { setExportando(false); }
  }
  return { exportando, exportar, altaResolucion, cambiarResolucion, progreso };
}
