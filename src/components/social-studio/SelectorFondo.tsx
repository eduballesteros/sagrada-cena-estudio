import { SeccionEditor } from './SeccionEditor';
import { useState, type ReactNode } from 'react';
import CampoImagen from './CampoImagen';
/* Las miniaturas son recursos locales del catálogo; el original se abre al elegirlo. */
/* eslint-disable @next/next/no-img-element */
import Etiqueta from './Etiqueta';
import { fondos, miniaturaFondo, type Fondo } from './fondos';
import { abrirFondoFicha, fondoFicha } from './ficha-trabajo';
import { localImage, useImagenesLocales, type ImagenTrabajo } from './imagenes-locales';
import { useCargaImagen } from './useCargaImagen';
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
  return <SeccionEditor seccion="SelectorFondo-1" resumen={liso ? 'Fondo liso' : 'Fondo patrimonial'} titulo={<>Fondo patrimonial</>} className={styles.fieldset} disabled={disabled}><p className={styles.help}>En claro, Yeserías, Monograma mariano y Damasco se integran como textura suave sobre papel. Los demás fondos y archivos propios se dibujan solo en oscuro.</p>
    <label className={styles.check}><input type="checkbox" checked={liso} onChange={evento => cambiarLiso(evento.target.checked)} />Fondo liso</label>
    {!liso && <><button type="button" className={styles.secondary} aria-expanded={galeria} onClick={() => cambiarGaleria(!galeria)}>Galería de fondos</button>
      {galeria && <GaleriaFondos tema={tema} elegir={elegir} />}
      <CampoImagen rotulo="Fondo propio local" abrir={abrir} />
      {children}
      <Etiqueta className={styles.field}>Velo<select aria-label="Velo" value={nivel} onChange={evento => cambiarNivel(evento.target.value as NivelVelo)}>{velos.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></Etiqueta></>}
  </SeccionEditor>;
}

/** Estado y control compartidos de fondo patrimonial opcional (liso por defecto). */
export function useFondoOpcional(onError: (mensaje: string) => void, abrirFoto: (archivo: File) => Promise<ImagenTrabajo> = localImage) {
  const [liso, setLiso] = useState(true);
  const [galeria, setGaleria] = useState(false);
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [imagen, setImagen] = useState<ImagenTrabajo | null>(null);
  const { cargando, cargarImagen, cancelarCarga } = useCargaImagen(abrirFoto, onError);
  useImagenesLocales([imagen]);

  async function elegirCatalogo(fondo: Fondo) {
    await cargarImagen(fondo.ruta, img => { setImagen(img); setLiso(false); });
  }
  async function abrirLocal(archivo: File) {
    await cargarImagen(archivo, img => { setImagen(img); setLiso(false); });
  }

  return {
    liso, setLiso,
    galeria, setGaleria,
    nivel, setNivel,
    imagen, setImagen,
    cargando, cancelarCarga,
    elegirCatalogo, abrirLocal,
    fondoId: fondoFicha(imagen),
    recursoPropio: imagen && !fondoFicha(imagen) ? imagen : null,
    prepararFicha: async (fondoId?: string) => {
      const catalogo = fondoId ? await abrirFondoFicha(fondoId) : null;
      return () => { cancelarCarga(); setImagen(catalogo); };
    },
    restaurarRecurso: (recurso?: { imagen: ImagenTrabajo }) => {
      if (recurso?.imagen) setImagen(recurso.imagen);
    },
    clave: JSON.stringify([liso, nivel, imagen?.src ?? '']),
    control: (tema: 'claro' | 'oscuro', disabled = false) => (
      <SelectorFondo
        disabled={disabled || cargando}
        tema={tema}
        liso={liso}
        cambiarLiso={setLiso}
        galeria={galeria}
        cambiarGaleria={setGaleria}
        elegir={fondo => void elegirCatalogo(fondo)}
        abrir={archivo => void abrirLocal(archivo)}
        nivel={nivel}
        cambiarNivel={setNivel}
      />
    ),
  };
}
