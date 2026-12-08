import { useState } from 'react';
import { descargarPNG } from './descargas';

type ArchivoPNG = { blob: Blob; nombre: string };
type ResultadoPNG = { archivos: ArchivoPNG[]; estado: string };
type Opciones = { mensajeError: string; detalleError?: boolean; limpiarPrimero?: boolean };

export function prepararPNG(lienzo: HTMLCanvasElement, mensajeError: string, tipo: 'image/png' | 'image/jpeg' = 'image/png'): Promise<Blob> {
  return new Promise((resolve, reject) => lienzo.toBlob(valor => valor && valor.type === tipo ? resolve(valor) : reject(new Error(mensajeError)), tipo, tipo === 'image/jpeg' ? .94 : undefined));
}

/** Cada editor decide qué valida y codifica; se descarga solo tras preparar el lote entero. */
export function useExportarPNG(setError: (valor: string) => void, setEstado: (valor: string) => void) {
  const [exportando, setExportando] = useState(false);
  async function exportar(preparar: () => Promise<ResultadoPNG>, { mensajeError, detalleError = true, limpiarPrimero = false }: Opciones) {
    if (limpiarPrimero) { setError(''); setExportando(true); }
    else { setExportando(true); setError(''); }
    try {
      await document.fonts.ready;
      const resultado = await preparar();
      for (const archivo of resultado.archivos) descargarPNG(archivo.blob, archivo.nombre);
      setEstado(resultado.archivos.some(archivo => archivo.blob.type === 'image/jpeg') ? resultado.estado.replaceAll('PNG', 'JPG') : resultado.estado);
    } catch (razon) {
      setError(detalleError && razon instanceof Error ? razon.message : mensajeError);
    } finally { setExportando(false); }
  }
  return { exportando, exportar };
}
