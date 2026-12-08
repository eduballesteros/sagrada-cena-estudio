import { useState } from 'react';
import { descargarPNG } from './descargas';

type ArchivoPNG = { blob: Blob; nombre: string };
type ResultadoPNG = { archivos: ArchivoPNG[]; estado: string };
type Opciones = { mensajeError: string; detalleError?: boolean; limpiarPrimero?: boolean };

export function prepararPNG(lienzo: HTMLCanvasElement, mensajeError: string): Promise<Blob> {
  return new Promise((resolve, reject) => lienzo.toBlob(valor => valor ? resolve(valor) : reject(new Error(mensajeError)), 'image/png'));
}

/** Cada editor decide qué valida y codifica; se descarga solo tras preparar el lote entero. */
export function useExportarPNG(setError: (valor: string) => void, setEstado: (valor: string) => void) {
  const [exportando, setExportando] = useState(false);
  async function exportar(preparar: () => Promise<ResultadoPNG>, { mensajeError, detalleError = true, limpiarPrimero = false }: Opciones) {
    if (limpiarPrimero) { setError(''); setExportando(true); }
    else { setExportando(true); setError(''); }
    try {
      const resultado = await preparar();
      for (const archivo of resultado.archivos) descargarPNG(archivo.blob, archivo.nombre);
      setEstado(resultado.estado);
    } catch (razon) {
      setError(detalleError && razon instanceof Error ? razon.message : mensajeError);
    } finally { setExportando(false); }
  }
  return { exportando, exportar };
}
