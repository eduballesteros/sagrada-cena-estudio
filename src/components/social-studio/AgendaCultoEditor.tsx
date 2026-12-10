import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { AvisoResolucion } from './AvisoResolucion';
import { useEffect, useRef, useState } from 'react';
import { useFichaTrabajo } from './useFichaTrabajo';
import CampoImagen from './CampoImagen';
import { MarcoEditor, VistaPreviaEditor } from './MarcoEditor';
import { useCambioTrabajo } from './CambioTrabajo';
import { useCargaImagen } from './useCargaImagen';
import { useImagenesLocales, type ImagenTrabajo } from './imagenes-locales';
import { LienzoFoto } from './LienzoFoto';
import { SeleccionLienzo } from './EdicionLienzo';
import { type ResultadoDibujo } from './cajas';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import { nombreAgendaCulto } from './descargas';
import { fechaAgendaCulto } from './agenda-culto';
import { actosCulto, titularesCulto, lugaresCulto } from './modelos';
import { emptyText, medidasFormato, type Format, type TramoAgendaCulto } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import { useFondoOpcional } from './SelectorFondo';
import type { NivelVelo } from './velos';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import styles from './SocialStudio.module.css';

export default function AgendaCultoEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: Tema) => void; temaInicial?: Tema; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'claro'), [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [texto, setTexto] = useState({ ...emptyText }), [fecha, setFecha] = useState('');
  const [tramos, setTramos] = useState<TramoAgendaCulto[]>([]), secuencia = useRef(0);
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null), [credito, setCredito] = useState('');
  const [encuadres, setEncuadres] = useState({ '4-5': { zoom: 1, positionX: 50, positionY: 18 }, '9-16': { zoom: 1, positionX: 50, positionY: 18 } });
  const [error, setError] = useState(''), [estado, setEstado] = useState('Completa los horarios confirmados de la jornada.');
  const { cargando, cargarImagen, cancelarCarga } = useCargaImagen(abrirFoto, setError);
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const [resultado, setResultado] = useState<{ clave: string; avisos: ResultadoDibujo } | null>(null);
  const [versionTexto, setVersionTexto] = useState(0), [guias, setGuias] = useState(true);
  const fondo = useFondoOpcional(setError, abrirFoto);
  const canvas = useRef<HTMLCanvasElement>(null);
  useImagenesLocales([foto]);
  const pieza: Composition = { template: 'M01', variant: 0, format: formato, text: texto, tema, fondoLiso: fondo.liso, nivelVelo: fondo.nivel, agendaCulto: { tramos }, ...encuadres[formato], opacity: 1, credit: credito, emblemaParroquial };
  const clave = JSON.stringify([pieza, fondo.imagen?.src ?? '']);
  const cambio = useCambioTrabajo(JSON.stringify([pieza, fecha, foto?.src, encuadres, versionTexto, cargando, fondo.clave]));
  const ficha = useFichaTrabajo('agenda-culto', {
    tema: [tema, setTema], formato: [formato, setFormato], texto: [texto, setTexto], fecha: [fecha, setFecha],
    tramos: [tramos, setTramos], credito: [credito, setCredito], encuadres: [encuadres, setEncuadres],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
    liso: [fondo.liso, (valor: boolean) => fondo.setLiso(valor ?? true)],
    nivel: [fondo.nivel, (valor: NivelVelo) => fondo.setNivel(valor ?? 'medio')],
    fondo: [fondo.fondoId, () => {}],
  }, cambio, {
    recargar: [...(foto ? ['Fotografía de agenda especial de culto'] : []), ...(fondo.recursoPropio ? ['Fondo propio local'] : [])], recursos: { foto, fondo: fondo.recursoPropio }, cargando: cargando || fondo.cargando,
    preparar: async d => { const aplicarFondo = await fondo.prepararFicha(d.fondo); return () => { cancelarCarga(); setFoto(null); aplicarFondo(); secuencia.current = Math.max(0, ...d.tramos.map(t => Number(t.id.replace('tramo-', '')) || 0)); }; },
    restaurarRecursos: r => { setFoto(r.foto?.imagen ?? null); fondo.restaurarRecurso(r.fondo); },
  });
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try { setResultado({ clave, avisos: renderComposition(canvas.current!, JSON.parse(clave)[0], { ...base.assets, photo: foto, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts) }); }
      catch { setError('No se puede dibujar la agenda. Revisa la fotografía.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, fondo.imagen]);
  function enfocar(id: string) { requestAnimationFrame(() => document.getElementById(id)?.focus()); }
  function mover(indice: number, direccion: number) {
    const siguiente = [...tramos], destino = indice + direccion;
    [siguiente[indice], siguiente[destino]] = [siguiente[destino], siguiente[indice]];
    setTramos(siguiente); enfocar(`programa-agenda-${tramos[indice].id}-hora`);
  }
  const avisos = resultado?.clave === clave ? resultado.avisos : [];
  const bloqueado = !base || cargando || exportando || resultado?.clave !== clave || avisos.length > 0;
  async function descargar(jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const salida = document.createElement('canvas');
      try {
        const problemas = renderComposition(salida, pieza, { ...base.assets, photo: foto, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
        if (problemas.length) throw new Error(problemas.map(p => p.message).join(' '));
        return { archivos: [{ nombre: nombreAgendaCulto(fecha, formato), blob: await prepararPNG(salida, 'No se puede preparar el PNG.', jpg ? 'image/jpeg' : 'image/png') }], estado: 'PNG preparado. Comprueba las descargas del navegador.' };
      } finally { liberarLienzo(salida); }
    }, { escala, mensajeError: 'No se puede descargar la agenda.', limpiarPrimero: true });
  }
  return <MarcoEditor incidenciasSecciones={avisos.map(aviso => ({ campo: ({ credit: 'agenda-culto-credito', rows: tramos[(aviso.row ?? 1) - 1] ? 'programa-agenda-' + tramos[(aviso.row ?? 1) - 1].id + '-hora' : 'agenda-culto-anadir' } as Record<string, string>)[aviso.field] ?? 'agenda-culto-' + aviso.field, mensaje: aviso.message }))} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="agenda-culto-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>} ficha={ficha} tipo="agenda-culto" navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }}>
    <section className={styles.editor} aria-label="Editor de Agenda especial de culto">
        <ControlesSecciones />
      <h1>Agenda especial de culto</h1><p className={styles.help}>Datos compartidos y fotografía local. Cada formato conserva su encuadre.</p>
      <SeccionEditor seccion="AgendaCultoEditor-1" titulo={<>Composición</>} className={styles.fieldset}>
        <div className={styles.buttonRow}>{(['claro', 'oscuro'] as const).map(t => <button type="button" className={styles.secondary} key={t} aria-pressed={tema === t} onClick={() => setTema(t)}>{t === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <label className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={e => setFormato(e.target.value as Format)}><option value="4-5">Publicación 4:5 · recomendado</option><option value="9-16">Historia 9:16</option></select></label>
        <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
      </SeccionEditor>
      <SeccionEditor seccion="AgendaCultoEditor-2" titulo={<>Fecha y culto</>} contenido className={styles.fieldset}>
        <label className={styles.field}>Fecha del culto<input type="date" max="9999-12-31" value={fecha} onChange={e => { setFecha(e.target.value); setTexto(t => ({ ...t, ...fechaAgendaCulto(e.target.value) })); }} /></label>
        <p className={styles.help}>El calendario genera las dos líneas. Puedes editarlas después; al cambiar la fecha se generan de nuevo.</p>
        {([['details', 'Día y número'], ['eyebrow', 'Mes'], ['title', 'Subtítulo del culto'], ['reference', 'Sede / lugar']] as const).map(([campo, etiqueta]) => <label key={campo} className={styles.field}>{etiqueta}<input id={`agenda-culto-${campo}`} value={texto[campo]} maxLength={campo === 'title' ? 240 : 180} list={campo === 'title' ? 'agenda-culto-sugerencias' : campo === 'reference' ? 'agenda-culto-lugares' : undefined} onChange={e => setTexto({ ...texto, [campo]: e.target.value })} /></label>)}
        <datalist id="agenda-culto-sugerencias">{actosCulto.flatMap(acto => titularesCulto.map(t => <option key={acto + t} value={`${acto} a ${t}`} />))}</datalist>
        <datalist id="agenda-culto-lugares">{lugaresCulto.map(l => <option key={l} value={l} />)}</datalist>
      </SeccionEditor>
      <SeccionEditor seccion="AgendaCultoEditor-3" titulo={<>Tramos horarios</>} className={styles.fieldset}>
        {tramos.map((tramo, indice) => <fieldset className={styles.fieldset} key={tramo.id}><legend>Tramo {indice + 1}</legend>
          {(['hora', 'descripcion', 'nota'] as const).map(campo => <label className={styles.field} key={campo}>{campo === 'hora' ? 'Hora (obligatoria)' : campo === 'descripcion' ? 'Descripción (obligatoria)' : 'Nota en cursiva (opcional)'}<textarea id={`programa-agenda-${tramo.id}-${campo}`} required={campo !== 'nota'} rows={campo === 'hora' ? 1 : 2} maxLength={campo === 'hora' ? 120 : 2400} value={tramo[campo]} onChange={e => setTramos(tramos.map(t => t.id === tramo.id ? { ...t, [campo]: e.target.value } : t))} /></label>)}
          <div className={styles.buttonRow}><button type="button" className={styles.secondary} disabled={indice === 0} onClick={() => mover(indice, -1)} aria-label={`Subir tramo ${indice + 1}`}>Subir</button><button type="button" className={styles.secondary} disabled={indice === tramos.length - 1} onClick={() => mover(indice, 1)} aria-label={`Bajar tramo ${indice + 1}`}>Bajar</button><button type="button" className={styles.secondary} aria-label={`Quitar tramo ${indice + 1}`} onClick={() => { setTramos(tramos.filter(t => t.id !== tramo.id)); enfocar(tramos[indice + 1] ? `programa-agenda-${tramos[indice + 1].id}-hora` : tramos[indice - 1] ? `programa-agenda-${tramos[indice - 1].id}-hora` : 'agenda-culto-anadir'); }}>Quitar</button></div>
        </fieldset>)}
        <button id="agenda-culto-anadir" type="button" className={styles.secondary} onClick={() => { const id = String(++secuencia.current); setTramos([...tramos, { id, hora: '', descripcion: '', nota: '' }]); enfocar(`programa-agenda-${id}-hora`); }}>Añadir tramo horario</button>
      </SeccionEditor>
      <SeccionEditor resumen={`${foto ? 'Fotografía local' : 'Sin fotografía'} · zoom ${encuadres[formato].zoom.toLocaleString('es-ES')}`} seccion="AgendaCultoEditor-5" titulo={<>Fotografía del Titular</>} className={styles.fieldset} disabled={cargando}>
        <CampoImagen rotulo="Elegir fotografía local" abrir={archivo => void cargarImagen(archivo, setFoto)} />
        <button type="button" className={styles.secondary} disabled={!foto} onClick={() => { cancelarCarga(); setFoto(null); }}>Retirar fotografía</button>
        <label className={styles.field}>Crédito fotográfico (opcional)<input id="agenda-culto-credito" value={credito} maxLength={180} onChange={e => setCredito(e.target.value)} /></label>
        {(['zoom', 'positionX', 'positionY'] as const).map(campo => <label className={styles.field} key={campo}>{campo === 'zoom' ? 'Zoom' : campo === 'positionX' ? 'Posición horizontal' : 'Posición vertical'}<input type="range" disabled={!foto} min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} onChange={e => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(e.target.value) } })} /></label>)}
        <p className={styles.help}>La fotografía permanece en este navegador. Revisa el crédito al sustituirla. Sin foto se conserva la base de penumbra.</p>
      </SeccionEditor>
      {fondo.control(tema, exportando || cargando)}
      <div className={styles.export}><TextoPublicacion onEditar={() => setVersionTexto(v => v + 1)} laminas={[{ pieza, foto: !!foto }]} />
        <div id="agenda-culto-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map((a, i) => <li key={i}>{a.message}</li>)}</ul>}</div>
        <p className={styles.help}>{nombreAgendaCulto(fecha, formato)}</p>
        <button type="button" className={styles.primary} aria-describedby="agenda-culto-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        <AvisoResolucion resultado={resultado?.clave === clave ? resultado.avisos : undefined} />
        <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>Descargar JPG (calidad máxima, con compresión)</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, 2)}>Descargar en alta resolución (2×)</button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado?.clave === clave ? resultado.avisos : undefined} />
        <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
        {error && <p role="alert" className={styles.notice}>{error}</p>}<PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
<p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-busy={resultado?.clave !== clave || cargando}>
      <LienzoFoto foto={!!foto} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} className={styles.artboard}>
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${texto.details} ${texto.eyebrow}. ${texto.title}. ${tramos.map(t => [t.hora, t.descripcion, t.nota].join('. ')).join('. ')}. ${texto.reference}. Sagrada Cena.`} />
        <SeleccionLienzo cajas={resultado?.clave === clave ? resultado.avisos.cajas : undefined} alto={medidasFormato(formato).alto} />
        {guias && <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${610 / 1080 * 100}%`, right: `${42 / 1080 * 100}%`, top: `${(formato === '9-16' ? 250 : 52) / medidasFormato(formato).alto * 100}%`, bottom: `${(medidasFormato(formato).alto - (formato === '9-16' ? 1776 : 1298)) / medidasFormato(formato).alto * 100}%` }}><span>PANEL · PIE COMPACTO</span></div>}
      </LienzoFoto><p className={styles.previewNote}>Panel editorial desde y={formato === '9-16' ? '250' : '52'}. Pie compacto protegido hasta y={formato === '9-16' ? '1776' : '1298'}. La fotografía va a sangre.</p>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
