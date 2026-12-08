import { useRef, useState } from 'react';
import { cancelarImagenesLocales, esperarImagenesLocales, liberarImagen, cargaCancelada, imageError, type ImagenTrabajo } from './imagenes-locales';

/** Una solicitud vigente por editor; los recursos siguen en la memoria del navegador. */
export function useCargaImagen(abrirFoto: (archivo: File) => Promise<ImagenTrabajo>, setError: (valor: string) => void) {
  const solicitud = useRef(0);
  const [cargando, setCargando] = useState(false);
  async function cargarImagen(fuente: File | string, aceptar: (imagen: ImagenTrabajo) => void) {
    const id = ++solicitud.current;
    setCargando(true); setError('');
    try {
      let imagen: ImagenTrabajo;
      if (typeof fuente === 'string') {
        cancelarImagenesLocales(); await esperarImagenesLocales();
        imagen = new Image(); imagen.src = fuente; await imagen.decode();
      } else imagen = await abrirFoto(fuente);
      if (id !== solicitud.current) { liberarImagen(imagen); return; }
      aceptar(imagen);
    } catch (error) {
      if (id === solicitud.current && !cargaCancelada(error)) setError(imageError(error) + ' La imagen anterior se conserva.');
    } finally { if (id === solicitud.current) setCargando(false); }
  }
  function cancelarCarga() {
    cancelarImagenesLocales(); ++solicitud.current; setCargando(false);
  }
  return { cargando, cargarImagen, cancelarCarga };
}
