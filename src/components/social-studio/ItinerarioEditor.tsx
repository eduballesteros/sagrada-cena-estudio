import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { useEffect, useRef, useState } from 'react';
import { AvisoResolucion } from './AvisoResolucion';
import type { CajaBloque } from './cajas';
import { useCambioTrabajo } from './CambioTrabajo';
import { SeleccionLienzo } from './EdicionLienzo';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import Etiqueta from './Etiqueta';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import {
  itinerarioInicial,
  MAX_PUNTOS_ITINERARIO,
  nombreItinerario,
  nuevoPuntoItinerario,
  type ItinerarioDatos,
  type PuntoItinerario,
} from './itinerario';
import { GuiaZonaSegura, MarcoEditor, VistaPreviaEditor } from './MarcoEditor';
import { emptyText, medidasFormato, SEDE_CANONICA, type Format, type Problem } from './model';
import { fechaLocal } from './modelos';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import { useFondoOpcional } from './SelectorFondo';
import type { NivelVelo } from './velos';
import styles from './SocialStudio.module.css';
import TextoPublicacion from './TextoPublicacion';
import { prepararPNG, useExportarPNG } from './useExportarPNG';
import { useFichaTrabajo } from './useFichaTrabajo';

export default function ItinerarioEditor({
  base,
  onBack,
  onRestart,
  temaInicial,
}: {
  base: { assets: Assets; fonts: Fonts } | null;
  onBack: () => void;
  onRestart: (tema?: 'claro' | 'oscuro') => void;
  temaInicial?: 'claro' | 'oscuro';
  abrirFoto: (archivo: File) => Promise<ImagenTrabajo>;
}) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [fecha, setFecha] = useState('');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [datos, setDatos] = useState<ItinerarioDatos>(() => itinerarioInicial());
  const [guias, setGuias] = useState(true);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Introduce el titular, la fecha y los puntos de paso confirmados.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const [versionBorrador, setVersionBorrador] = useState(0);
  const fondo = useFondoOpcional(setError);
  const secuencia = useRef(2);
  const canvas = useRef<HTMLCanvasElement>(null);

  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, tema, formato, fecha, emblemaParroquial, datos, fondo.clave]));
  const ficha = useFichaTrabajo('itinerario', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    fecha: [fecha, setFecha],
    antetitulo: [datos.antetitulo, (valor: string) => setDatos(prev => ({ ...prev, antetitulo: valor }))],
    titulo: [datos.titulo, (valor: string) => setDatos(prev => ({ ...prev, titulo: valor }))],
    subtitulo: [datos.subtitulo, (valor: string) => setDatos(prev => ({ ...prev, subtitulo: valor }))],
    puntos: [datos.puntos, (valor: PuntoItinerario[]) => {
      const lista = valor.length ? valor : [nuevoPuntoItinerario('punto-1')];
      secuencia.current = Math.max(secuencia.current, lista.length + 1);
      setDatos(prev => ({ ...prev, puntos: lista }));
    }],
    nota: [datos.nota, (valor: string) => setDatos(prev => ({ ...prev, nota: valor }))],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
    liso: [fondo.liso, (valor: boolean) => fondo.setLiso(valor ?? true)],
    nivel: [fondo.nivel, (valor: NivelVelo) => fondo.setNivel(valor ?? 'medio')],
    fondo: [fondo.fondoId, () => {}],
  }, cambio, {
    recursos: { fondo: fondo.recursoPropio },
    cargando: fondo.cargando,
    recargar: fondo.recursoPropio ? ['Fondo propio local'] : [],
    preparar: async d => fondo.prepararFicha(d.fondo),
    restaurarRecursos: r => fondo.restaurarRecurso(r.fondo),
  });

  const pieza: Composition = {
    template: 'M02B',
    variant: 0,
    format: formato,
    text: emptyText,
    tema,
    fondoLiso: fondo.liso,
    nivelVelo: fondo.nivel,
    zoom: 1,
    positionY: 50,
    opacity: 0.88,
    credit: '',
    itinerario: datos,
    emblemaParroquial,
  };
  const clave = JSON.stringify([pieza, fondo.imagen?.src ?? '']);

  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const actual = JSON.parse(clave)[0] as Composition;
      const avisos = renderComposition(canvas.current!, actual, { ...base.assets, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
      setResultado({ clave, avisos, cajas: avisos.cajas });
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, fondo.imagen]);

  function actualizarPunto(id: string, campo: 'hora' | 'lugar', valor: string) {
    setDatos(prev => ({
      ...prev,
      puntos: prev.puntos.map(p => (p.id === id ? { ...p, [campo]: valor } : p)),
    }));
  }

  function anadirPunto() {
    if (datos.puntos.length >= MAX_PUNTOS_ITINERARIO) return;
    const id = `punto-${secuencia.current++}`;
    setDatos(prev => ({ ...prev, puntos: [...prev.puntos, nuevoPuntoItinerario(id)] }));
  }

  function quitarPunto(id: string) {
    if (datos.puntos.length <= 1) return;
    setDatos(prev => ({ ...prev, puntos: prev.puntos.filter(p => p.id !== id) }));
  }

  function moverPunto(indice: number, delta: -1 | 1) {
    const destino = indice + delta;
    if (destino < 0 || destino >= datos.puntos.length) return;
    setDatos(prev => {
      const copia = [...prev.puntos];
      const [item] = copia.splice(indice, 1);
      copia.splice(destino, 0, item);
      return { ...prev, puntos: copia };
    });
  }

  const hayPuntos = datos.puntos.some(p => p.hora.trim() || p.lugar.trim());
  const avisos = [
    ...(!datos.titulo.trim() ? ['Escribe el titular del itinerario.'] : []),
    ...(!hayPuntos ? ['Añade al menos un punto de paso con hora o lugar.'] : []),
    ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []),
    ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : []),
  ];
  const bloqueado = !base || exportando || resultado.clave !== clave || avisos.length > 0;

  async function descargar(jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const destino = document.createElement('canvas');
      try {
        const problemas = renderComposition(destino, pieza, { ...base.assets, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
        if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
        const blob = await prepararPNG(destino, 'No se ha podido preparar la imagen.', jpg ? 'image/jpeg' : 'image/png');
        const nombreBase = nombreItinerario(fecha, formato);
        return {
          archivos: [{ blob, nombre: jpg ? nombreBase.replace(/\.png$/i, '.jpg') : nombreBase }],
          estado: '1 PNG preparado. Comprueba las descargas del navegador.',
        };
      } finally { liberarLienzo(destino); }
    }, { escala, mensajeError: 'No se ha podido descargar el itinerario.' });
  }

  return (
    <MarcoEditor incidenciasSecciones={[...(!hayPuntos ? [{ campo: 'itinerario-puntos', mensaje: 'Añade al menos un punto de paso con hora o lugar.' }] : []), ...(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: ({ title: 'itinerario-titulo', eyebrow: 'itinerario-antetitulo', body: 'itinerario-nota', reference: 'itinerario-subtitulo', rows: 'itinerario-puntos' } as Record<string, string>)[aviso.field] ?? 'itinerario-titulo', mensaje: aviso.message }))]} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="itinerario-avisos" disabled={bloqueado} onClick={() => void descargar(false)}>
            Descargar PNG
          </button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="itinerario">
      <section className={styles.editor} aria-label="Editor de Itinerario y horarios">
        <ControlesSecciones />
        <h1>Itinerario y horarios</h1>
        <p className={styles.help}>Sagrada Cena · Procesiones, traslados y cultos externos con hasta {MAX_PUNTOS_ITINERARIO} puntos de paso.</p>

        <SeccionEditor seccion="ItinerarioEditor-1" titulo={<>Composición</>} className={styles.fieldset} disabled={exportando}>
          <div className={styles.buttonRow} role="group" aria-label="Aspecto">
            {(['oscuro', 'claro'] as const).map(valor => (
              <button
                type="button"
                key={valor}
                id={`itinerario-tema-${valor}`}
                className={styles.secondary}
                aria-pressed={tema === valor}
                onClick={() => setTema(valor)}
              >
                {valor === 'claro' ? 'Claro' : 'Oscuro'}
              </button>
            ))}
          </div>
          <Etiqueta className={styles.field}>
            Formato
            <select aria-label="Formato" value={formato} onChange={evento => setFormato(evento.target.value as Format)}>
              <option value="4-5">Publicación 4:5 · 1080 × 1350</option>
              <option value="9-16">Historia 9:16 · 1080 × 1920</option>
            </select>
          </Etiqueta>
          <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
        </SeccionEditor>

        <SeccionEditor seccion="ItinerarioEditor-2" titulo={<>Cabecera</>} contenido className={styles.fieldset} disabled={exportando}>
          <Etiqueta obligatorio className={styles.field}>
            Fecha de la pieza
            <input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} />
          </Etiqueta>
          <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>
            Usar la fecha de hoy
          </button>

          <div className={styles.buttonRow} role="group" aria-label="Sugerencias de cabecera">
            <button type="button" className={styles.secondary} onClick={() => setDatos(prev => ({ ...prev, antetitulo: 'Itinerario y horarios' }))}>
              Itinerario y horarios
            </button>
            <button type="button" className={styles.secondary} onClick={() => setDatos(prev => ({ ...prev, subtitulo: SEDE_CANONICA }))}>
              Usar sede canónica
            </button>
          </div>

          <Etiqueta className={styles.field}>
            Antetítulo
            <input
              id="itinerario-antetitulo"
              type="text"
              value={datos.antetitulo}
              onChange={evento => setDatos(prev => ({ ...prev, antetitulo: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta obligatorio className={styles.field}>
            Titular
            <input
              id="itinerario-titulo"
              type="text"
              value={datos.titulo}
              onChange={evento => setDatos(prev => ({ ...prev, titulo: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta className={styles.field}>
            Subtítulo o sede
            <input
              id="itinerario-subtitulo"
              type="text"
              value={datos.subtitulo}
              onChange={evento => setDatos(prev => ({ ...prev, subtitulo: evento.target.value }))}
            />
          </Etiqueta>
        </SeccionEditor>

        <SeccionEditor id="itinerario-puntos" tabIndex={-1} seccion="ItinerarioEditor-3" titulo={<>Puntos de paso ({datos.puntos.length} de {MAX_PUNTOS_ITINERARIO})</>} className={styles.fieldset} disabled={exportando}>
          <p className={styles.help}>Cuando hay muchos puntos, la pieza reparte la tabla automáticamente en dos bloques limpios sin invadir el pie.</p>
          {datos.puntos.map((punto, indice) => (
            <div key={punto.id} className={styles.fieldset}>
              <div className={styles.buttonRow}>
                <strong>Punto {indice + 1}</strong>
                <button type="button" className={styles.secondary} disabled={indice === 0} onClick={() => moverPunto(indice, -1)} aria-label={`Subir punto ${indice + 1}`}>
                  Subir
                </button>
                <button type="button" className={styles.secondary} disabled={indice === datos.puntos.length - 1} onClick={() => moverPunto(indice, 1)} aria-label={`Bajar punto ${indice + 1}`}>
                  Bajar
                </button>
                <button type="button" className={styles.secondary} disabled={datos.puntos.length <= 1} onClick={() => quitarPunto(punto.id)} aria-label={`Quitar punto ${indice + 1}`}>
                  Quitar
                </button>
              </div>
              <Etiqueta className={styles.field}>
                Hora
                <input
                  id={`itinerario-punto-${punto.id}-hora`}
                  type="text"
                  value={punto.hora}
                  placeholder="18:30"
                  onChange={evento => actualizarPunto(punto.id, 'hora', evento.target.value)}
                />
              </Etiqueta>
              <Etiqueta className={styles.field}>
                Lugar o punto de paso
                <input
                  id={`itinerario-punto-${punto.id}-lugar`}
                  type="text"
                  value={punto.lugar}
                  onChange={evento => actualizarPunto(punto.id, 'lugar', evento.target.value)}
                />
              </Etiqueta>
            </div>
          ))}
          <button
            type="button"
            className={styles.secondary}
            disabled={datos.puntos.length >= MAX_PUNTOS_ITINERARIO}
            onClick={anadirPunto}
          >
            Añadir punto de paso
          </button>

          <Etiqueta className={styles.field}>
            Nota breve al pie del itinerario
            <textarea
              id="itinerario-nota"
              rows={2}
              value={datos.nota}
              onChange={evento => setDatos(prev => ({ ...prev, nota: evento.target.value }))}
            />
          </Etiqueta>
        </SeccionEditor>

        {fondo.control(tema, exportando)}

        <div className={styles.export}>
          <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={[{ pieza, fecha }]} />
          <div id="itinerario-avisos" aria-live="polite">
            {avisos.length > 0 && (
              <ul className={styles.validation}>
                {[...new Set(avisos)].map(aviso => <li key={aviso}>{aviso}</li>)}
              </ul>
            )}
          </div>
          {error && <p role="alert" className={styles.notice}>{error}</p>}
          <p className={styles.help}>{fecha ? nombreItinerario(fecha, formato) : 'Fecha pendiente'}</p>
          <button type="button" className={styles.primary} aria-describedby="itinerario-avisos" disabled={bloqueado} onClick={() => void descargar(false)}>
            Descargar PNG
          </button>
          <AvisoResolucion resultado={resultado.clave === clave ? resultado.avisos : undefined} />
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>
            Descargar JPG (calidad máxima, con compresión)
          </button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, 2)}>
            Descargar en alta resolución (2×)
          </button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado.avisos : undefined} />
          <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
          <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
          <p role="status" className={styles.status}>{estado}</p>
        </div>
      </section>

      <VistaPreviaEditor
        formato={formato}
        guias={guias}
        alternarGuias={() => setGuias(!guias)}
        aria-label="Vista previa de Itinerario y horarios"
        aria-busy={resultado.clave !== clave}
      >
        <div className={styles.artboard}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label={`${datos.antetitulo}. ${datos.titulo}. ${datos.subtitulo}. Sagrada Cena.`}
          />
          <SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
          {guias && <GuiaZonaSegura formato={formato} />}
          {guias && <GuiaPieHistoria formato={formato} />}
        </div>
        <p className={styles.previewNote}>Las guías no se exportan. Revisa horarios y calles confirmadas antes de publicar.</p>
      </VistaPreviaEditor>
    </MarcoEditor>
  );
}
