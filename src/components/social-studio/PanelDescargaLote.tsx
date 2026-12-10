import { descargarPNG, nombreArchivo } from './descargas';
import type { LoteDescarga } from './useExportarPNG';
import styles from './SocialStudio.module.css';

/** El lote conserva las imágenes preparadas hasta la siguiente exportación. */
export function PanelDescargaLote({ lote, guardar, ocupado }: { lote: LoteDescarga | null; guardar: () => Promise<void>; ocupado: boolean }) {
  if (!lote) return null;
  return <section className={styles.panelDescarga} aria-label="Imágenes preparadas">
    <p role="status" className={styles.help}>{lote.estado}</p>
    <p className={styles.help}>{lote.archivos.length} imágenes de la última exportación preparada. Si has editado la pieza, vuelve a exportar. En el menú de compartir puedes elegir «Guardar imágenes» si tu dispositivo lo ofrece. El ZIP conserva los archivos originales.</p>
    <div className={styles.buttonRow}>
      {lote.compartir && <button type="button" className={styles.primary} disabled={ocupado} onClick={() => void guardar()}>Guardar las {lote.archivos.length} imágenes</button>}
      <button type="button" className={styles.secondary} disabled={!lote.zip || ocupado} onClick={() => lote.zip && descargarPNG(lote.zip, lote.escala > 1 ? 'sagrada-cena-laminas-2x.zip' : 'sagrada-cena-laminas.zip')}>Descargar ZIP{lote.escala > 1 ? ' (2×)' : ''}</button>
      {lote.archivos.map((archivo, indice) => <button key={indice} type="button" className={styles.secondary} disabled={ocupado} onClick={() => descargarPNG(archivo.blob, nombreArchivo(archivo))}>Guardar lámina {indice + 1}</button>)}
    </div>
  </section>;
}
