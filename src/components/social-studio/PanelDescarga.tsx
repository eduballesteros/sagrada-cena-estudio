import { useId, type ComponentProps } from 'react';
import { AvisoResolucion } from './AvisoResolucion';
import styles from './SocialStudio.module.css';

export type OpcionesPanelDescarga = {
  total: number;
  bloqueado: boolean;
  bloqueadoTodas?: boolean;
  ocupado: boolean;
  progreso: string;
  estado: string;
  error: string;
  altaResolucion: boolean;
  cambiarResolucion: (valor: boolean) => void;
  descargar: (todas: boolean, escala: number) => Promise<void>;
  ayuda?: string;
  resolucion?: ComponentProps<typeof AvisoResolucion>['resultado'];
};

/** El panel y la barra móvil comparten acción, resolución y validación. */
export function PanelDescarga({ compacto = false, ...opciones }: OpcionesPanelDescarga & { compacto?: boolean }) {
  const id = useId();
  const { total, bloqueado, bloqueadoTodas = bloqueado, ocupado, progreso, estado, error, altaResolucion, cambiarResolucion, descargar, ayuda, resolucion } = opciones;
  const varias = total > 1;
  const accion = (todas: boolean) => void descargar(todas, altaResolucion ? 2 : 1);
  const principal = <button type="button" className={styles.primary} disabled={ocupado || (varias ? bloqueadoTodas : bloqueado)} aria-describedby={varias && bloqueadoTodas ? id : undefined} onClick={() => accion(varias)}>{ocupado ? progreso : varias ? `Descargar todas (${total})` : 'Descargar imagen'}</button>;
  const mensaje = ocupado ? progreso : error ? 'No se ha podido descargar. Revisa el aviso en el editor.' : estado.startsWith('Listo.') ? 'Listo. Comprueba los archivos guardados.' : estado.startsWith('Guardado cancelado') ? 'Guardado cancelado. Puedes volver a intentarlo.' : estado.startsWith('Se han entregado') ? 'Imágenes entregadas al menú de compartir. Comprueba el guardado.' : '';
  if (compacto) return <>{principal}
    {varias && bloqueadoTodas && <p id={id} className={styles.ayudaDescargaMovil}>Revisa las incidencias de todas las láminas para descargar el conjunto.</p>}
    <p className={styles.ayudaDescargaMovil} role={error ? 'alert' : 'status'}>{mensaje}</p>
  </>;
  return <section className={styles.panelDescarga} aria-label="Descargar imágenes">
    <div className={styles.buttonRow}>
      {varias && <button type="button" className={styles.secondary} disabled={ocupado || bloqueado} onClick={() => accion(false)}>{ocupado ? progreso : 'Descargar esta lámina'}</button>}
      {principal}
    </div>
    {varias && bloqueadoTodas && <p id={id} className={styles.help}>Revisa las incidencias de todas las láminas para descargar el conjunto. La descarga de esta lámina depende solo de sus propios datos.</p>}
    {ayuda && varias && <p className={styles.help}>{ayuda}</p>}
    <label className={styles.check}><input type="checkbox" checked={altaResolucion} disabled={ocupado} onChange={evento => cambiarResolucion(evento.target.checked)} />Alta resolución (2×) · para imprimir o archivar</label>
    <p className={styles.help}>{altaResolucion ? 'PNG de 2160 px de ancho. El detalle de la fotografía depende de su resolución.' : 'PNG de 1080 px de ancho · para Instagram.'}</p>
    <AvisoResolucion resultado={resolucion} escala={altaResolucion ? 2 : 1} />
  </section>;
}
