import { ContextoPublicacion, type FichaEditor } from './useFichaTrabajo';
import type { ComponentProps } from 'react';
import { EspacioEdicion } from './EdicionLienzo';
import type { useCambioTrabajo } from './CambioTrabajo';
import { safeArea, medidasFormato, type Format } from './model';
import styles from './SocialStudio.module.css';

type Navegacion = {
  cambio: ReturnType<typeof useCambioTrabajo>;
  volver: () => void;
  reiniciar: () => void;
};

/** Reutiliza el espacio P04 sin añadir nodos ni alterar las vistas de cada modelo. */
export function MarcoEditor({ navegacion, acciones, ficha, ...props }: ComponentProps<typeof EspacioEdicion> & { navegacion?: Navegacion; ficha?: FichaEditor }) {
  return <ContextoPublicacion.Provider value={ficha?.publicacion ?? null}><EspacioEdicion {...props} avisos={ficha?.avisos} acciones={<>{ficha?.acciones}{navegacion ? <>
    <button type="button" className={styles.secondary} onClick={event => navegacion.cambio.solicitar('la galería', navegacion.volver, event.currentTarget)}>Volver a la galería</button>
    <button type="button" className={styles.secondary} id="empezar-nuevo" onClick={event => navegacion.cambio.solicitar('un trabajo nuevo', navegacion.reiniciar, event.currentTarget)}>Empezar de nuevo</button>
    {navegacion.cambio.dialogo}
  </> : acciones}</>} /></ContextoPublicacion.Provider>;
}

/** Cabecera común de la vista guiada, con el contenedor de controles propio de Crónica. */
export function VistaPreviaEditor({ formato, guias, alternarGuias, controlesEnFila = false, ayuda, children, ...props }: ComponentProps<'section'> & {
  formato: Format; guias: boolean; alternarGuias: () => void; controlesEnFila?: boolean; ayuda?: string;
}) {
  const control = <button type="button" className={styles.secondary} aria-pressed={guias} onClick={alternarGuias}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>;
  return <section id="lienzo" className={styles.preview} {...props}>
    <h2>Vista previa</h2><p className={styles.dimensions}>1080 × {medidasFormato(formato).alto}</p>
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
