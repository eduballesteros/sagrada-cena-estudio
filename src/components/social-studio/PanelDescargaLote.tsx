import { useEffect, useRef, useState } from 'react';
import { descargarPNG, nombreArchivo } from './descargas';
import { confirmarDescargaTactil, type SolicitudDescarga } from './confirmacion-descarga';
import { avisosPNG, type LoteDescarga } from './useExportarPNG';
import styles from './SocialStudio.module.css';

/** El lote conserva las imágenes preparadas hasta la siguiente exportación. */
export function PanelDescargaLote({ lote, guardar, ocupado }: { lote: LoteDescarga | null; guardar: () => Promise<void>; ocupado: boolean }) {
  if (!lote) return null;
  function descargar(archivos: LoteDescarga['archivos'], blob: Blob, nombre: string) {
    const accion = async () => { descargarPNG(blob, nombre); return true; };
    if (!confirmarDescargaTactil(archivos, accion)) void accion();
  }
  return <section className={styles.panelDescarga} aria-label="Imágenes preparadas">
    <p role="status" className={styles.help}>{lote.estado}</p>
    <p className={styles.help}>{lote.archivos.length} imágenes de la última exportación preparada. Si has editado la pieza, vuelve a exportar. En el menú de compartir puedes elegir «Guardar imágenes» si tu dispositivo lo ofrece. El ZIP conserva los archivos originales.</p>
    <div className={styles.buttonRow}>
      {lote.compartir && <button type="button" className={styles.primary} disabled={ocupado} onClick={() => void guardar()}>Guardar las {lote.archivos.length} imágenes</button>}
      <button type="button" className={styles.secondary} disabled={!lote.zip || ocupado} onClick={() => lote.zip && descargar(lote.archivos, lote.zip, lote.escala > 1 ? 'sagrada-cena-laminas-2x.zip' : 'sagrada-cena-laminas.zip')}>Descargar ZIP{lote.escala > 1 ? ' (2×)' : ''}</button>
      {lote.archivos.map((archivo, indice) => <button key={indice} type="button" className={styles.secondary} disabled={ocupado} onClick={() => descargar([archivo], archivo.blob, nombreArchivo(archivo))}>Guardar lámina {indice + 1}</button>)}
    </div>
  </section>;
}

/** Una sola hoja por espacio de edición, aunque el panel de lote aparezca dos veces. */
export function ConfirmacionDescarga({ editar }: { editar: () => void }) {
  const [solicitud, setSolicitud] = useState<(SolicitudDescarga & { urls: string[] }) | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const dialogo = useRef<HTMLDialogElement>(null);
  const urls = useRef<string[]>([]);
  const montado = useRef(false);
  function liberar() { urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = []; }
  useEffect(() => {
    montado.current = true;
    const recibir = (evento: Event) => {
      evento.preventDefault();
      liberar();
      const datos = (evento as CustomEvent<SolicitudDescarga>).detail;
      urls.current = datos.archivos.map(archivo => URL.createObjectURL(archivo.blob));
      setMensaje(''); setOcupado(false); setSolicitud({ ...datos, urls: urls.current });
    };
    document.addEventListener('confirmar-descarga', recibir);
    return () => { montado.current = false; liberar(); document.removeEventListener('confirmar-descarga', recibir); };
  }, []);
  useEffect(() => { if (solicitud && !dialogo.current?.open) dialogo.current?.showModal(); }, [solicitud]);
  function cerrar(volver: boolean) {
    dialogo.current?.close(); liberar(); setSolicitud(null);
    if (volver) editar();
  }
  async function guardar() {
    if (!solicitud || ocupado) return;
    setOcupado(true);
    try {
      // Invoca compartir sin esperas previas para conservar la activación del botón.
      const resultado = await solicitud.guardar();
      if (!montado.current) return;
      if (resultado) cerrar(false);
      else setMensaje('Guardado cancelado o no disponible. Puedes volver a pulsar Guardar.');
    } catch { if (montado.current) setMensaje('No se ha podido guardar. Vuelve a intentarlo.'); }
    finally { if (montado.current) setOcupado(false); }
  }
  return <dialog ref={dialogo} className={`${styles.changeDialog} ${styles.hojaDescarga}`} aria-labelledby="confirmacion-descarga-titulo" onCancel={evento => { evento.preventDefault(); cerrar(true); }}>
    <h2 id="confirmacion-descarga-titulo">Así quedará</h2>
    <div className={styles.carrilDescarga} role="group" tabIndex={0} aria-label="Imágenes preparadas para guardar">
      {solicitud?.urls.map((url, indice) => <figure key={url}>
        {/* Los blobs locales se liberan al cerrar; no pasan por un servicio de imágenes. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={`Vista final de la lámina ${indice + 1}`} />
        <figcaption>Lámina {indice + 1} de {solicitud.urls.length}</figcaption>
        {avisosPNG(solicitud.archivos[indice].blob).map((aviso, i) => <p key={i} className={styles.help}>{aviso}</p>)}
      </figure>)}
    </div>
    <p role="status">{mensaje}</p>
    <div className={styles.buttonRow}>
      <button type="button" className={styles.primary} disabled={ocupado} onClick={() => void guardar()}>Guardar</button>
      <button type="button" className={styles.secondary} onClick={() => cerrar(true)}>Volver a editar</button>
    </div>
  </dialog>;
}
