import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { useEffect, useRef, useState } from 'react';
import { AvisoResolucion } from './AvisoResolucion';
import type { ResolucionImagen } from './remuestreo';
import type { CajaBloque } from './cajas';
import { useCambioTrabajo } from './CambioTrabajo';
import CampoImagen from './CampoImagen';
import {
  encuadresInicialesEditorial,
  etiquetaTipoLamina,
  laminaAdmiteFondo,
  laminaUsaFoto,
  laminasInicialesEditorial,
  nombreCarruselEditorial,
  nuevaLaminaEditorial,
  tiposLaminaEditorial,
  type EncuadreEditorial,
  type HitoEditorial,
  type LaminaEditorialDatos,
  type TipoLaminaEditorial,
} from './carrusel-editorial';
import { SeleccionLienzo } from './EdicionLienzo';
import Etiqueta from './Etiqueta';
import { abrirFondoFicha, fondoFicha } from './ficha-trabajo';
import { fondos, type Fondo } from './fondos';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import {
  cancelarImagenesLocales,
  cargaCancelada,
  imageError,
  liberarImagen,
  useImagenesLocales,
  type ImagenTrabajo,
} from './imagenes-locales';
import { LienzoFoto } from './LienzoFoto';
import { GuiaZonaSegura, MarcoEditor, VistaPreviaEditor } from './MarcoEditor';
import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { fechaLocal } from './modelos';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorFondo } from './SelectorFondo';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import styles from './SocialStudio.module.css';
import TextoPublicacion from './TextoPublicacion';
import { prepararPNG, useExportarPNG } from './useExportarPNG';
import { useFichaTrabajo } from './useFichaTrabajo';
import { parametrosVelo, velos, type NivelVelo } from './velos';

type LaminaRuntime = LaminaEditorialDatos & {
  imagen: ImagenTrabajo | null;
  nombreImagen: string;
  fondoImagen: ImagenTrabajo | null;
  nombreFondo: string;
  version: number;
};

type Base = { assets: Assets; fonts: Fonts };

function crearRuntime(datos: LaminaEditorialDatos, fondoImagen: ImagenTrabajo | null = null): LaminaRuntime {
  const fondoCatalogo = fondos.find(f => f.id === datos.fondoCatalogo);
  return {
    ...datos,
    imagen: null,
    nombreImagen: 'Sin fotografía',
    fondoImagen,
    nombreFondo: fondoCatalogo?.nombre ?? 'Sin fondo seleccionado',
    version: 0,
  };
}

function datosDeLamina(lamina: LaminaRuntime): LaminaEditorialDatos {
  return {
    id: lamina.id,
    tipo: lamina.tipo,
    tema: lamina.tema,
    antetitulo: lamina.antetitulo,
    titulo: lamina.titulo,
    subtitulo: lamina.subtitulo,
    cuerpo: lamina.cuerpo,
    cta: lamina.cta,
    hitos: lamina.hitos,
    nivelVelo: lamina.nivelVelo,
    fondoLiso: lamina.fondoLiso,
    fondoCatalogo: lamina.fondoCatalogo,
    credito: lamina.credito,
    encuadres: lamina.encuadres,
  };
}

export default function CarruselEditorialEditor({
  base,
  onBack,
  onRestart,
  abrirFoto,
}: {
  base: Base | null;
  onBack: () => void;
  onRestart: (tema?: 'claro' | 'oscuro') => void;
  temaInicial?: 'claro' | 'oscuro';
  abrirFoto: (archivo: File) => Promise<ImagenTrabajo>;
}) {
  const [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [fecha, setFecha] = useState('');
  const [laminas, setLaminas] = useState<LaminaRuntime[]>(() => laminasInicialesEditorial().map(l => crearRuntime(l)));
  const [activa, setActiva] = useState<number>(1);
  const [galeriaFondo, setGaleriaFondo] = useState(false);
  const [cargas, setCargas] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Combina portada, cronología, foto-relato y cierre. Cada lámina tiene su propio tipo y tema.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[]; resoluciones: ResolucionImagen[] }>({ clave: '', avisos: [], resoluciones: [] });
  const [guias, setGuias] = useState(true);

  const secuencia = useRef(2);
  const secuenciaHito = useRef(10);
  const solicitudes = useRef(new Map<string, number>());
  const fondosPendientes = useRef(new Map<number, ImagenTrabajo | null>());
  const encuadresDeFicha = useRef(new Set<number>());
  const canvas = useRef<HTMLCanvasElement>(null);

  const indiceActivo = Math.max(0, laminas.findIndex(l => l.id === activa));
  const laminaActiva = laminas[indiceActivo] ?? laminas[0];
  const encuadre = laminaActiva.encuadres[formato];

  useImagenesLocales([
    ...laminas.map(l => l.imagen),
    ...laminas.filter(l => !l.fondoCatalogo).map(l => l.fondoImagen),
  ]);

  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(
    JSON.stringify([
      versionBorrador,
      formato,
      emblemaParroquial,
      fecha,
      laminas.map(l => [datosDeLamina(l), l.imagen?.src, l.fondoImagen?.src]),
      cargas,
    ]),
  );

  const ficha = useFichaTrabajo(
    'carrusel-editorial',
    {
      formato: [formato, setFormato],
      emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
      fecha: [fecha, setFecha],
      activa: [activa, setActiva],
      laminas: [
        laminas.map(datosDeLamina),
        (valor: LaminaEditorialDatos[]) => {
          setLaminas(valor.map(l => crearRuntime(l, fondosPendientes.current.get(l.id) ?? null)));
        },
      ],
    },
    cambio,
    {
      recursos: Object.fromEntries([
        ...laminas.filter(l => l.imagen).map(l => ['foto-' + l.id, l.imagen]),
        ...laminas.filter(l => l.fondoImagen && !l.fondoCatalogo).map(l => ['fondo-' + l.id, l.fondoImagen]),
      ]),
      laminas: laminas.map(l => JSON.stringify([datosDeLamina(l), l.imagen?.src, l.fondoImagen?.src])),
      cargando: cargas.length > 0,
      restaurarRecursos: (recursos, d) => {
        setLaminas(anteriores =>
          d.laminas.map((l, idx) => {
            const actual = anteriores[idx];
            const foto = recursos['foto-' + l.id];
            const fondoPropio = recursos['fondo-' + l.id];
            const fondoCat = fondosPendientes.current.get(l.id) ?? actual?.fondoImagen ?? null;
            return {
              ...crearRuntime(l, fondoPropio?.imagen ?? fondoCat),
              imagen: foto?.imagen ?? null,
              nombreImagen: foto?.nombre ?? 'Sin fotografía',
              nombreFondo: fondoPropio?.nombre ?? fondos.find(f => f.id === l.fondoCatalogo)?.nombre ?? 'Sin fondo seleccionado',
              version: 1,
            };
          }),
        );
        encuadresDeFicha.current.clear();
      },
      recargar: [
        ...laminas
          .map((l, i) => (l.imagen ? `Fotografía lámina ${i + 1} (${etiquetaTipoLamina(l.tipo)}): ${l.nombreImagen.slice(0, 100)}` : ''))
          .filter(Boolean),
        ...laminas
          .map((l, i) => (l.fondoImagen && !l.fondoCatalogo ? `Fondo propio lámina ${i + 1}: ${l.nombreFondo.slice(0, 100)}` : ''))
          .filter(Boolean),
      ],
      preparar: async d => {
        const mapa = new Map<number, ImagenTrabajo | null>();
        for (const l of d.laminas) {
          if (l.fondoCatalogo) {
            mapa.set(l.id, await abrirFondoFicha(l.fondoCatalogo));
          } else {
            mapa.set(l.id, null);
          }
        }
        return () => {
          fondosPendientes.current = mapa;
          encuadresDeFicha.current = new Set(d.laminas.map(l => l.id));
          solicitudes.current.clear();
          cancelarImagenesLocales();
          setCargas([]);
          secuencia.current = Math.max(1, ...d.laminas.map(l => l.id));
          const maxHito = d.laminas.flatMap(l => l.hitos).reduce((max, h) => Math.max(max, Number(h.id.replace(/\D+/g, '')) || 0), 10);
          secuenciaHito.current = maxHito + 1;
        };
      },
    },
  );

  function construirPieza(lamina: LaminaRuntime, indice: number, formatoDestino: Format = formato): Composition {
    const enc = lamina.encuadres[formatoDestino];
    return {
      template: 'M03',
      variant: 0,
      format: formatoDestino,
      tema: lamina.tema,
      nivelVelo: lamina.nivelVelo,
      fondoLiso: lamina.fondoLiso,
      text: { ...emptyText, title: lamina.titulo, eyebrow: lamina.antetitulo, body: lamina.cuerpo, cta: lamina.cta },
      zoom: enc.zoom,
      positionX: enc.positionX,
      positionY: enc.positionY,
      credit: lamina.credito,
      opacity: parametrosVelo(lamina.nivelVelo).foto,
      carruselEditorial: {
        lamina: datosDeLamina(lamina),
        pagina: indice,
        total: laminas.length,
      },
      emblemaParroquial,
    };
  }

  const piezaActiva = construirPieza(laminaActiva, indiceActivo);
  const clave = JSON.stringify([piezaActiva, laminaActiva.version, laminaActiva.imagen?.src, laminaActiva.fondoImagen?.src, laminas.map(l => [datosDeLamina(l), l.imagen?.src, l.fondoImagen?.src])]);

  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const paleta = readPalette(canvas.current!);
        const actual = construirPieza(laminaActiva, indiceActivo);
        const avisos = renderComposition(
          canvas.current!,
          actual,
          { ...base.assets, photo: laminaActiva.imagen, texture: laminaActiva.fondoImagen ?? base.assets.texture },
          paleta,
          base.fonts,
        );
        // Validamos también el resto de láminas en lienzos auxiliares para evitar errores ocultos al descargar el carrusel
        const todosAvisos: Problem[] = [...avisos];
        const resoluciones = avisos.resoluciones.map(r => ({ ...r, recurso: `Lámina ${indiceActivo + 1} · ${r.recurso}` }));
        const aux = document.createElement('canvas');
        try {
          laminas.forEach((l, idx) => {
            if (idx === indiceActivo) return;
            const resAux = renderComposition(
              aux,
              construirPieza(l, idx),
              { ...base.assets, photo: l.imagen, texture: l.fondoImagen ?? base.assets.texture },
              paleta,
              base.fonts,
            );
            for (const p of resAux) {
              todosAvisos.push({ ...p, message: `Lámina ${idx + 1} (${etiquetaTipoLamina(l.tipo)}): ${p.message}` });
            }
            resoluciones.push(...resAux.resoluciones.map(r => ({ ...r, recurso: `Lámina ${idx + 1} · ${r.recurso}` })));
          });
          setResultado({ clave, avisos: todosAvisos, cajas: avisos.cajas, resoluciones });
        } finally { liberarLienzo(aux); }
      } catch {
        setError('No se ha podido dibujar la lámina. Revisa la fotografía o el fondo.');
      }
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, base]);

  function actualizarLamina(id: number, cambios: Partial<LaminaRuntime>) {
    setLaminas(anteriores => anteriores.map(item => (item.id === id ? { ...item, ...cambios } : item)));
  }

  function ajustarEncuadre(cambios: Partial<EncuadreEditorial>) {
    actualizarLamina(laminaActiva.id, {
      encuadres: {
        ...laminaActiva.encuadres,
        [formato]: { ...encuadre, ...cambios },
      },
    });
  }

  function cambiarTipo(nuevoTipo: TipoLaminaEditorial) {
    const cambios: Partial<LaminaRuntime> = { tipo: nuevoTipo };
    if (nuevoTipo === 'cronologia' && laminaActiva.hitos.length === 0) {
      cambios.hitos = [{ id: 'hito-' + ++secuenciaHito.current, etiqueta: '', descripcion: '' }];
    }
    actualizarLamina(laminaActiva.id, cambios);
    setEstado(`Lámina ${indiceActivo + 1} cambiada a ${etiquetaTipoLamina(nuevoTipo)}.`);
  }

  function anadirLamina() {
    if (laminas.length >= 8) return;
    const id = ++secuencia.current;
    const nueva = crearRuntime(nuevaLaminaEditorial(id, 'foto-relato', 'claro'));
    setLaminas(anteriores => [...anteriores, nueva]);
    setActiva(id);
    setEstado(`Lámina ${laminas.length + 1} añadida.`);
  }

  function moverLamina(direccion: -1 | 1) {
    const destino = indiceActivo + direccion;
    if (destino < 0 || destino >= laminas.length) return;
    setLaminas(anteriores => {
      const copia = [...anteriores];
      const [movida] = copia.splice(indiceActivo, 1);
      copia.splice(destino, 0, movida);
      return copia;
    });
    setEstado(`Lámina movida a la posición ${destino + 1}.`);
  }

  function eliminarLamina() {
    if (laminas.length <= 2) return;
    if (!window.confirm(`¿Eliminar la lámina ${indiceActivo + 1} y su contenido?`)) return;
    const idEliminar = laminaActiva.id;
    const siguiente = laminas[indiceActivo > 0 ? indiceActivo - 1 : 1];
    solicitudes.current.delete('foto-' + idEliminar);
    solicitudes.current.delete('fondo-' + idEliminar);
    setCargas(prev => prev.filter(c => c !== 'foto-' + idEliminar && c !== 'fondo-' + idEliminar));
    setLaminas(anteriores => anteriores.filter(item => item.id !== idEliminar));
    setActiva(siguiente.id);
    setEstado('Lámina eliminada del carrusel.');
  }

  function anadirHito() {
    const nuevo: HitoEditorial = { id: 'hito-' + ++secuenciaHito.current, etiqueta: '', descripcion: '' };
    actualizarLamina(laminaActiva.id, { hitos: [...laminaActiva.hitos, nuevo] });
  }

  function cambiarHito(hitoId: string, campo: 'etiqueta' | 'descripcion', valor: string) {
    actualizarLamina(laminaActiva.id, {
      hitos: laminaActiva.hitos.map(h => (h.id === hitoId ? { ...h, [campo]: valor } : h)),
    });
  }

  function quitarHito(hitoId: string) {
    if (laminaActiva.hitos.length <= 1) return;
    actualizarLamina(laminaActiva.id, {
      hitos: laminaActiva.hitos.filter(h => h.id !== hitoId),
    });
  }

  async function cargarFoto(archivo?: File) {
    if (!archivo) return;
    const id = laminaActiva.id;
    const claveCarga = 'foto-' + id;
    const num = (solicitudes.current.get(claveCarga) ?? 0) + 1;
    solicitudes.current.set(claveCarga, num);
    setCargas(prev => [...prev.filter(c => c !== claveCarga), claveCarga]);
    setError('');
    try {
      const imagen = await abrirFoto(archivo);
      if (solicitudes.current.get(claveCarga) !== num) {
        liberarImagen(imagen);
        return;
      }
      const conservar = encuadresDeFicha.current.delete(id);
      setLaminas(prev =>
        prev.map(item =>
          item.id === id
            ? {
                ...item,
                imagen,
                nombreImagen: archivo.name,
                encuadres: conservar ? item.encuadres : encuadresInicialesEditorial(),
                version: item.version + 1,
              }
            : item,
        ),
      );
      setEstado('Fotografía abierta solo en este navegador. Revisa el encuadre y el crédito.');
    } catch (e) {
      if (solicitudes.current.get(claveCarga) === num && !cargaCancelada(e)) {
        setError(imageError(e) + ' La imagen anterior se conserva.');
      }
    } finally {
      if (solicitudes.current.get(claveCarga) === num) {
        setCargas(prev => prev.filter(c => c !== claveCarga));
      }
    }
  }

  async function cargarFondoCatalogo(fondo: Fondo) {
    const id = laminaActiva.id;
    const claveCarga = 'fondo-' + id;
    const num = (solicitudes.current.get(claveCarga) ?? 0) + 1;
    solicitudes.current.set(claveCarga, num);
    setCargas(prev => [...prev.filter(c => c !== claveCarga), claveCarga]);
    setError('');
    try {
      const imagen = await abrirFondoFicha(fondo.id);
      if (solicitudes.current.get(claveCarga) !== num) return;
      actualizarLamina(id, {
        fondoImagen: imagen,
        fondoCatalogo: fondo.id,
        nombreFondo: fondo.nombre,
        fondoLiso: false,
        version: laminaActiva.version + 1,
      });
      setEstado(`Fondo «${fondo.nombre}» aplicado a la lámina ${indiceActivo + 1}.`);
    } catch {
      if (solicitudes.current.get(claveCarga) === num) {
        setError('No se ha podido cargar el fondo del catálogo.');
      }
    } finally {
      if (solicitudes.current.get(claveCarga) === num) {
        setCargas(prev => prev.filter(c => c !== claveCarga));
      }
    }
  }

  async function cargarFondoPropio(archivo?: File) {
    if (!archivo) return;
    const id = laminaActiva.id;
    const claveCarga = 'fondo-' + id;
    const num = (solicitudes.current.get(claveCarga) ?? 0) + 1;
    solicitudes.current.set(claveCarga, num);
    setCargas(prev => [...prev.filter(c => c !== claveCarga), claveCarga]);
    setError('');
    try {
      const imagen = await abrirFoto(archivo);
      if (solicitudes.current.get(claveCarga) !== num) {
        liberarImagen(imagen);
        return;
      }
      actualizarLamina(id, {
        fondoImagen: imagen,
        fondoCatalogo: fondoFicha(imagen),
        nombreFondo: archivo.name,
        fondoLiso: false,
        version: laminaActiva.version + 1,
      });
      setEstado(`Fondo propio aplicado a la lámina ${indiceActivo + 1}.`);
    } catch (e) {
      if (solicitudes.current.get(claveCarga) === num && !cargaCancelada(e)) {
        setError(imageError(e) + ' El fondo anterior se conserva.');
      }
    } finally {
      if (solicitudes.current.get(claveCarga) === num) {
        setCargas(prev => prev.filter(c => c !== claveCarga));
      }
    }
  }

  const avisosValidacion: string[] = [];
  laminas.forEach((l, i) => {
    const prefijo = `Lámina ${i + 1} (${etiquetaTipoLamina(l.tipo)}): `;
    if (!l.titulo.trim()) avisosValidacion.push(prefijo + 'escribe el titular.');
    if (laminaUsaFoto(l.tipo) && !l.imagen) avisosValidacion.push(prefijo + 'falta la fotografía.');
    if (l.tipo === 'cronologia') {
      const validos = l.hitos.filter(h => h.etiqueta.trim() || h.descripcion.trim());
      if (!validos.length) avisosValidacion.push(prefijo + 'añade al menos un hito.');
      validos.forEach((h, hi) => {
        if (!h.etiqueta.trim() || !h.descripcion.trim()) {
          avisosValidacion.push(`${prefijo}hito ${hi + 1} incompleto (etiqueta y descripción).`);
        }
      });
    }
  });

  const avisosRender = resultado.clave === clave ? resultado.avisos.map(item => item.message) : [];
  const avisos = [...new Set([...avisosValidacion, ...avisosRender])];
  const bloqueado = !base || cargas.length > 0 || exportando || resultado.clave !== clave || avisos.length > 0;
  const nombreArchivoActual = nombreCarruselEditorial(fecha, formato, indiceActivo, laminaActiva.tipo);

  async function descargar(todas = false, jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(
      async () => {
        const archivos: { blob: Blob; nombre: string }[] = [];
        const paleta = readPalette(canvas.current!);
        for (const [idx, item] of laminas.entries()) {
          const destino = document.createElement('canvas');
          try {
            const problemas = renderComposition(
              destino,
              construirPieza(item, idx),
              { ...base.assets, photo: item.imagen, texture: item.fondoImagen ?? base.assets.texture },
              paleta,
              base.fonts, escala,
            );
            if (problemas.length) {
              throw new Error(`Lámina ${idx + 1}: ${problemas.map(p => p.message).join(' ')}`);
            }
            if (!todas && idx !== indiceActivo) continue;
            const tipoMime = jpg ? 'image/jpeg' : 'image/png';
            const blob = await prepararPNG(destino, 'No se ha podido preparar la imagen.', tipoMime);
            const baseNombre = nombreCarruselEditorial(fecha, formato, idx, item.tipo);
            archivos.push({ blob, nombre: jpg ? baseNombre.replace(/\.png$/i, '.jpg') : baseNombre });
          } finally { liberarLienzo(destino); }
        }
        return {
          archivos,
          estado: `${archivos.length} ${jpg ? 'JPG' : 'PNG'} preparados. Comprueba los archivos descargados; puedes guardar el lote desde el menú de compartir o descargar un ZIP.`,
        };
      },
      { escala, mensajeError: 'No se ha podido descargar el carrusel editorial.' },
    );
  }

  return (
    <MarcoEditor incidenciasSecciones={[...(laminaUsaFoto(laminaActiva.tipo) && !laminaActiva.imagen ? [{ campo: 'editorial-foto', mensaje: 'Falta la fotografía de esta lámina.' }] : []), ...(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: ({ title: 'editorial-titulo', body: 'editorial-cuerpo', eyebrow: 'editorial-antetitulo', photo: 'editorial-foto', credit: 'editorial-credito' } as Record<string, string>)[aviso.field] ?? 'editorial-titulo', mensaje: aviso.message }))]} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button
            type="button"
            className={styles.primary}
            aria-describedby="editorial-avisos"
            disabled={bloqueado}
            onClick={() => void descargar(false, false)}
          >
            Descargar PNG
          </button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="editorial">
      <section className={styles.editor} aria-label="Editor de Carrusel editorial">
        <ControlesSecciones />
        <h1>Carrusel editorial</h1>
        <p className={styles.help}>
          Carrusel narrativo de 2 a 8 láminas con tipos y temas independientes. Todo permanece en este navegador; guarda el proyecto para retomarlo con sus fotografías.
        </p>

        <SeccionEditor seccion="CarruselEditorialEditor-1" titulo={<>Carrusel · {laminas.length} de 8 láminas</>} laminas className={styles.fieldset} disabled={exportando}>
          <Etiqueta className={styles.field}>
            Formato
            <select aria-label="Formato" value={formato} onChange={e => setFormato(e.target.value as Format)}>
              <option value="4-5">Publicación 4:5 · 1080 × 1350</option>
              <option value="9-16">Historia 9:16 · 1080 × 1920</option>
            </select>
          </Etiqueta>
          <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
          <Etiqueta className={styles.field}>
            Fecha de referencia (para el nombre de archivo)
            <input type="date" aria-label="Fecha de referencia" value={fecha} onChange={e => setFecha(e.target.value)} />
          </Etiqueta>
          <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>
            Hoy
          </button>

          <nav className={styles.slideSelector} aria-label="Láminas del carrusel editorial">
            {laminas.map((item, i) => (
              <button
                type="button"
                id={'editorial-lamina-' + item.id}
                key={item.id}
                className={styles.secondary}
                aria-label={`Lámina ${i + 1} · ${etiquetaTipoLamina(item.tipo)}${ficha.laminasModificadas[i] ? ' · cambios sin guardar' : ''}`}
                aria-current={laminaActiva.id === item.id ? 'step' : undefined}
                onClick={() => setActiva(item.id)}
              >
                {ficha.laminasModificadas[i] && <span className={styles.puntoCambio} aria-hidden="true">● </span>}{i + 1} · {etiquetaTipoLamina(item.tipo)}
              </button>
            ))}
          </nav>

          <div className={styles.buttonRow}>
            <button type="button" id="editorial-anadir" className={styles.secondary} disabled={laminas.length >= 8} onClick={anadirLamina}>
              Añadir lámina
            </button>
            <button type="button" className={styles.secondary} disabled={indiceActivo === 0} onClick={() => moverLamina(-1)}>
              Subir lámina
            </button>
            <button type="button" className={styles.secondary} disabled={indiceActivo >= laminas.length - 1} onClick={() => moverLamina(1)}>
              Bajar lámina
            </button>
            <button type="button" className={styles.secondary} disabled={laminas.length <= 2} onClick={eliminarLamina}>
              Eliminar lámina
            </button>
          </div>
        </SeccionEditor>

        <SeccionEditor seccion="CarruselEditorialEditor-2" titulo={<>Lámina {indiceActivo + 1} · Diseño y contenido</>} contenido className={styles.fieldset} disabled={exportando}>
          <Etiqueta className={styles.field}>
            Tipo de lámina
            <select
              aria-label="Tipo de lámina"
              value={laminaActiva.tipo}
              onChange={e => cambiarTipo(e.target.value as TipoLaminaEditorial)}
            >
              {tiposLaminaEditorial.map(item => (
                <option key={item.id} value={item.id}>
                  {item.nombre} — {item.descripcion}
                </option>
              ))}
            </select>
          </Etiqueta>

          <div className={styles.buttonRow} role="group" aria-label="Tema de la lámina">
            {(['claro', 'oscuro'] as const).map(valor => (
              <button
                type="button"
                key={valor}
                className={styles.secondary}
                aria-pressed={laminaActiva.tema === valor}
                onClick={() => actualizarLamina(laminaActiva.id, { tema: valor })}
              >
                {valor === 'claro' ? 'Claro' : 'Oscuro'}
              </button>
            ))}
          </div>

          {laminaActiva.tipo !== 'portada' && (
            <Etiqueta className={styles.field}>
              Antetítulo
              <input
                id="editorial-antetitulo"
                aria-label="Antetítulo"
                maxLength={100}
                value={laminaActiva.antetitulo}
                placeholder="Ej.: HITOS DEL REGRESO · 2026"
                onChange={e => actualizarLamina(laminaActiva.id, { antetitulo: e.target.value })}
              />
            </Etiqueta>
          )}

          <Etiqueta obligatorio className={styles.field}>
            {laminaActiva.tipo === 'cierre' ? 'Titular o cita destacada' : 'Titular'}
            <textarea
              id="editorial-titulo"
              aria-label={laminaActiva.tipo === 'cierre' ? 'Titular o cita destacada' : 'Titular'}
              rows={2}
              maxLength={160}
              value={laminaActiva.titulo}
              placeholder="Escribe el titular aprobado"
              onChange={e => actualizarLamina(laminaActiva.id, { titulo: e.target.value })}
            />
          </Etiqueta>

          {laminaActiva.tipo === 'portada' && (
            <Etiqueta className={styles.field}>
              Subtítulo o fecha
              <input
                id="editorial-subtitulo"
                aria-label="Subtítulo o fecha"
                maxLength={140}
                value={laminaActiva.subtitulo}
                placeholder="Ej.: Jueves 3 de diciembre · Regreso a Los Terceros"
                onChange={e => actualizarLamina(laminaActiva.id, { subtitulo: e.target.value })}
              />
            </Etiqueta>
          )}

          {laminaActiva.tipo === 'cronologia' && (
            <div>
              <p className={styles.help}>Hitos de la cronología (etiqueta a la izquierda y descripción a la derecha).</p>
              {laminaActiva.hitos.map((hito, hi) => (
                <fieldset className={styles.fieldset} key={hito.id}><legend>Hito {hi + 1}</legend>
                  <Etiqueta obligatorio className={styles.field}>
                    Etiqueta / fecha
                    <input
                      id={`editorial-hito-${hito.id}-etiqueta`}
                      aria-label={`Etiqueta del hito ${hi + 1}`}
                      maxLength={60}
                      value={hito.etiqueta}
                      placeholder="Ej.: 14 de mayo"
                      onChange={e => cambiarHito(hito.id, 'etiqueta', e.target.value)}
                    />
                  </Etiqueta>
                  <Etiqueta obligatorio className={styles.field}>
                    Descripción
                    <textarea
                      id={`editorial-hito-${hito.id}-descripcion`}
                      aria-label={`Descripción del hito ${hi + 1}`}
                      rows={2}
                      maxLength={240}
                      value={hito.descripcion}
                      placeholder="Ej.: Aprobación unánime en cabildo general extraordinario."
                      onChange={e => cambiarHito(hito.id, 'descripcion', e.target.value)}
                    />
                  </Etiqueta>
                  {laminaActiva.hitos.length > 1 && (
                    <button type="button" className={styles.secondary} onClick={() => quitarHito(hito.id)}>
                      Quitar hito {hi + 1}
                    </button>
                  )}
                </fieldset>
              ))}
              <button type="button" className={styles.secondary} onClick={anadirHito}>
                Añadir hito
              </button>
            </div>
          )}

          {(laminaActiva.tipo === 'foto-relato' || laminaActiva.tipo === 'cierre') && (
            <Etiqueta className={styles.field}>
              {laminaActiva.tipo === 'cierre' ? 'Párrafo de cierre' : 'Texto editorial'}
              <textarea
                id="editorial-cuerpo"
                aria-label={laminaActiva.tipo === 'cierre' ? 'Párrafo de cierre' : 'Texto editorial'}
                rows={5}
                maxLength={1200}
                value={laminaActiva.cuerpo}
                placeholder="Redacta el texto aprobado por la Hermandad."
                onChange={e => actualizarLamina(laminaActiva.id, { cuerpo: e.target.value })}
              />
            </Etiqueta>
          )}

          {laminaActiva.tipo === 'cierre' && (
            <Etiqueta className={styles.field}>
              Franja inferior (web o llamada)
              <input
                id="editorial-cta"
                aria-label="Franja inferior (web o llamada)"
                maxLength={90}
                value={laminaActiva.cta}
                placeholder="sagradacenadesevilla.org"
                onChange={e => actualizarLamina(laminaActiva.id, { cta: e.target.value })}
              />
            </Etiqueta>
          )}
        </SeccionEditor>

        {laminaUsaFoto(laminaActiva.tipo) && (
          <SeccionEditor seccion="CarruselEditorialEditor-4" titulo={<>Fotografía · lámina {indiceActivo + 1}</>} className={styles.fieldset} disabled={exportando}>
            {laminaActiva.tipo === 'portada' && (
              <Etiqueta className={styles.field}>
                Velo de portada
                <select
                  aria-label="Velo de portada"
                  value={laminaActiva.nivelVelo}
                  onChange={e => actualizarLamina(laminaActiva.id, { nivelVelo: e.target.value as NivelVelo })}
                >
                  {velos.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.nombre}
                    </option>
                  ))}
                </select>
              </Etiqueta>
            )}
            <CampoImagen
              obligatorio
              rotulo={['Elegir fotografía · lámina ', indiceActivo + 1]}
              id="editorial-foto"
              abrir={archivo => void cargarFoto(archivo)}
            />
            <p className={styles.help}>
              {laminaActiva.nombreImagen}
              {cargas.includes('foto-' + laminaActiva.id) ? ' · Abriendo fotografía…' : ''}
            </p>
            <Etiqueta className={styles.field}>
              Zoom
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={encuadre.zoom}
                onChange={e => ajustarEncuadre({ zoom: Number(e.target.value) })}
              />
            </Etiqueta>
            <Etiqueta className={styles.field}>
              Posición vertical
              <input
                type="range"
                min="0"
                max="100"
                value={encuadre.positionY}
                onChange={e => ajustarEncuadre({ positionY: Number(e.target.value) })}
              />
            </Etiqueta>
            <p className={styles.help}>Puedes arrastrar la fotografía en la vista previa. Cada formato conserva su propio encuadre.</p>
            <Etiqueta className={styles.field}>
              Crédito fotográfico · lámina {indiceActivo + 1}
              <input
                id="editorial-credito"
                aria-label={`Crédito fotográfico · lámina ${indiceActivo + 1}`}
                maxLength={100}
                value={laminaActiva.credito}
                placeholder="Nombre del fotógrafo o archivo"
                onChange={e => actualizarLamina(laminaActiva.id, { credito: e.target.value })}
              />
            </Etiqueta>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => {
                const credito = laminaActiva.credito;
                setLaminas(prev => prev.map(item => (laminaUsaFoto(item.tipo) ? { ...item, credito } : item)));
                setEstado('Crédito aplicado a todas las láminas con fotografía.');
              }}
            >
              Aplicar crédito a todas las fotos
            </button>
          </SeccionEditor>
        )}

        {laminaAdmiteFondo(laminaActiva.tipo) && (
          <SelectorFondo
            disabled={exportando || cargas.includes('fondo-' + laminaActiva.id)}
            tema={laminaActiva.tema}
            liso={laminaActiva.fondoLiso}
            cambiarLiso={valor => actualizarLamina(laminaActiva.id, { fondoLiso: valor })}
            galeria={galeriaFondo}
            cambiarGaleria={setGaleriaFondo}
            elegir={fondo => void cargarFondoCatalogo(fondo)}
            abrir={archivo => void cargarFondoPropio(archivo)}
            nivel={laminaActiva.nivelVelo}
            cambiarNivel={nivel => actualizarLamina(laminaActiva.id, { nivelVelo: nivel })}
          >
            <p className={styles.help}>Fondo actual: {laminaActiva.nombreFondo}.</p>
          </SelectorFondo>
        )}

        <div className={styles.export}>
          <TextoPublicacion
            onEditar={() => setVersionBorrador(v => v + 1)}
            laminas={laminas.map((l, idx) => ({
              pieza: construirPieza(l, idx),
              foto: laminaUsaFoto(l.tipo) && !!l.imagen,
            }))}
          />
          <div id="editorial-avisos" aria-live="polite">
            {avisos.length > 0 && (
              <ul className={styles.validation}>
                {avisos.map((aviso, i) => (
                  <li key={i}>{aviso}</li>
                ))}
              </ul>
            )}
          </div>
          {error && (
            <p role="alert" className={styles.notice}>
              {error}
            </p>
          )}
          <p className={styles.help}>{nombreArchivoActual}</p>
          <button
            type="button"
            className={styles.primary}
            aria-describedby="editorial-avisos"
            disabled={bloqueado}
            onClick={() => void descargar(false, false)}
          >
            Descargar PNG
          </button>
          <AvisoResolucion resultado={resultado.clave === clave ? resultado : undefined} />
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, true)}>
            Descargar JPG (calidad máxima, con compresión)
          </button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, false, 2)}>
            Descargar en alta resolución (2×)
          </button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado : undefined} />
          <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false)}>
            Descargar carrusel completo
          </button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false, 2)}>Carrusel completo en alta resolución</button>
          <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
          <p role="status" className={styles.status}>
            {estado}
          </p>
        </div>
      </section>

      <VistaPreviaEditor
        formato={formato}
        guias={guias}
        alternarGuias={() => setGuias(!guias)}
        aria-label="Vista previa de Carrusel editorial"
        aria-busy={resultado.clave !== clave || cargas.length > 0}
        controlesEnFila
      >
        <LienzoFoto
          foto={laminaUsaFoto(laminaActiva.tipo) && !!laminaActiva.imagen}
          encuadre={encuadre}
          cambiar={valor => ajustarEncuadre(valor)}
          className={styles.artboard}
        >
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label={`Carrusel editorial, lámina ${indiceActivo + 1} de ${laminas.length}, ${etiquetaTipoLamina(laminaActiva.tipo)}. ${laminaActiva.titulo || 'Sin titular'}. Sagrada Cena.`}
          />
          <SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
          {guias && <GuiaZonaSegura formato={formato} />}
          {guias && <GuiaPieHistoria formato={formato} />}
        </LienzoFoto>
        <p className={styles.previewNote}>
          Lámina {String(indiceActivo + 1).padStart(2, '0')} | {String(laminas.length).padStart(2, '0')} · {etiquetaTipoLamina(laminaActiva.tipo)} ({laminaActiva.tema === 'claro' ? 'Claro' : 'Oscuro'}). Las guías no se exportan.
        </p>
      </VistaPreviaEditor>
    </MarcoEditor>
  );
}
