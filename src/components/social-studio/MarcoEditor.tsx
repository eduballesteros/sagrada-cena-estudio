import { ContextoPublicacion, type FichaEditor } from './useFichaTrabajo';
import type { ComponentProps, ReactNode } from 'react';
import { EspacioEdicion } from './EdicionLienzo';
import type { useCambioTrabajo } from './CambioTrabajo';
import { safeArea, medidasFormato, type Format } from './model';
import styles from './SocialStudio.module.css';
import { SeccionesEditor } from './SeccionEditor';

type Navegacion = {
  cambio: ReturnType<typeof useCambioTrabajo>;
  volver: () => void;
  reiniciar: () => void;
};

/** Reúne la navegación, el estado del proyecto y las opciones de cada editor. */
export function MarcoEditor({ navegacion, acciones, ficha, reinicio, modeloSecciones, incidenciasSecciones, ...props }: ComponentProps<typeof EspacioEdicion> & { navegacion?: Navegacion; ficha?: FichaEditor; reinicio?: ReactNode; modeloSecciones?: string; incidenciasSecciones?: ComponentProps<typeof SeccionesEditor>['incidencias'] }) {
  const modelo = modeloSecciones ?? props.tipo ?? 'texto';
  return <ContextoPublicacion.Provider value={ficha?.publicacion ?? null}><SeccionesEditor key={modelo} modelo={modelo} incidencias={incidenciasSecciones}><EspacioEdicion {...props} avisos={ficha?.avisos} acciones={<>{ficha?.acciones}{navegacion ? <>
    <button type="button" className={styles.secondary} onClick={event => navegacion.cambio.solicitar('la galería', navegacion.volver, event.currentTarget)}>Volver a la galería</button>
    <OpcionesProyecto>{ficha?.opciones}<button type="button" className={styles.secondary} id="empezar-nuevo" onClick={event => navegacion.cambio.solicitar('un trabajo nuevo', navegacion.reiniciar, event.currentTarget)}>Empezar de nuevo</button></OpcionesProyecto>
    {navegacion.cambio.dialogo}
  </> : <>{acciones}<OpcionesProyecto>{ficha?.opciones}{reinicio}</OpcionesProyecto></>}</>} /></SeccionesEditor></ContextoPublicacion.Provider>;
}

/** Cabecera común de la vista guiada, con el contenedor de controles propio de Crónica. */
export function VistaPreviaEditor({ formato, youtube = false, guias, alternarGuias, controlesEnFila = false, ayuda, children, ...props }: ComponentProps<'section'> & {
  formato: Format; youtube?: boolean; guias: boolean; alternarGuias: () => void; controlesEnFila?: boolean; ayuda?: string;
}) {
  const control = <button type="button" className={styles.secondary} aria-pressed={guias} onClick={alternarGuias}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>;
  return <section id="lienzo" className={styles.preview} {...props}>
    <h2>Vista previa</h2><p className={styles.dimensions}>{youtube ? '1280 × 720 · 16:9' : `1080 × ${medidasFormato(formato).alto}`}</p>
    {controlesEnFila ? <div className={styles.previewControls}>{control}</div> : control}
    {ayuda && <p className={styles.help}>{ayuda}</p>}
    {children}
  </section>;
}

/** La leyenda libre difiere de la de los modelos guiados; ambas se conservan. */
export function GuiaZonaSegura({ formato, reel = false, leyenda = 'ZONA SEGURA' }: { formato: Format; reel?: boolean; leyenda?: string }) {
  const alto = medidasFormato(formato).alto, segura = safeArea(formato, reel);
  return <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${80 / 1080 * 100}%`, right: `${80 / 1080 * 100}%`, top: `${segura.top / alto * 100}%`, bottom: `${(alto - segura.bottom) / alto * 100}%` }}><span>{leyenda}</span></div>;
}

function OpcionesProyecto({ children }: { children: ReactNode }) {
  return <details className={styles.opcionesProyecto} onKeyDown={evento => {
    if (evento.key === 'Escape') { evento.preventDefault(); evento.currentTarget.open = false; evento.currentTarget.querySelector('summary')?.focus(); }
  }}><summary>Más opciones</summary><div className={styles.menuProyecto}>{children}</div></details>;
}
