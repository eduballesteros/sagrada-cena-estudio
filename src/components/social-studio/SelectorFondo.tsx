import CampoImagen from './CampoImagen';
/* Las miniaturas son recursos locales del catálogo; el original se abre al elegirlo. */
/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react';
import Etiqueta from './Etiqueta';
import { fondos, miniaturaFondo, type Fondo } from './fondos';
import { velos, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

/** Conserva los tamaños, estilos y estados propios de cada presentación. */
export function GaleriaFondos({ tema, elegir, presentacion = 'guiada', seleccionado }: {
  tema: 'claro' | 'oscuro'; elegir: (fondo: Fondo) => void; presentacion?: 'guiada' | 'libre'; seleccionado?: string;
}) {
  const libre = presentacion === 'libre';
  return <div className={libre ? styles.backgroundGallery : styles.gallery} role={libre ? 'group' : undefined} aria-label={libre ? 'Fondos patrimoniales' : undefined}>
    {fondos.filter(fondo => tema === 'oscuro' || fondo.tipo !== 'foto-oscura').map(fondo => <button type="button" key={fondo.id} className={libre ? styles.backgroundCard : styles.modelCard} aria-pressed={libre ? seleccionado === fondo.id : undefined} onClick={() => elegir(fondo)}><img src={miniaturaFondo(fondo)} alt="" width={libre ? 240 : 120} height={libre ? 300 : 150} /><span>{fondo.nombre}</span></button>)}
  </div>;
}

export function SelectorFondo({ disabled, tema, liso, cambiarLiso, galeria, cambiarGaleria, elegir, abrir, nivel, cambiarNivel, children }: {
  disabled: boolean; tema: 'claro' | 'oscuro'; liso: boolean; cambiarLiso: (valor: boolean) => void;
  galeria: boolean; cambiarGaleria: (valor: boolean) => void; elegir: (fondo: Fondo) => void;
  abrir: (archivo: File) => void; nivel: NivelVelo; cambiarNivel: (valor: NivelVelo) => void; children?: ReactNode;
}) {
  return <fieldset className={styles.fieldset} disabled={disabled}><legend>Fondo patrimonial</legend><p className={styles.help}>En claro, Yeserías, Monograma mariano y Damasco se integran como textura suave sobre papel. Los demás fondos y archivos propios se dibujan solo en oscuro.</p>
    <label className={styles.check}><input type="checkbox" checked={liso} onChange={evento => cambiarLiso(evento.target.checked)} />Fondo liso</label>
    {!liso && <><button type="button" className={styles.secondary} aria-expanded={galeria} onClick={() => cambiarGaleria(!galeria)}>Galería de fondos</button>
      {galeria && <GaleriaFondos tema={tema} elegir={elegir} />}
      <CampoImagen rotulo="Fondo propio local" abrir={abrir} />
      {children}
      <Etiqueta className={styles.field}>Velo<select aria-label="Velo" value={nivel} onChange={evento => cambiarNivel(evento.target.value as NivelVelo)}>{velos.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></Etiqueta></>}
  </fieldset>;
}
