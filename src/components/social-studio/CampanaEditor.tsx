import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { conLienzo } from './lienzos';
import { AvisoResolucion } from './AvisoResolucion';
import type { ResolucionImagen } from './remuestreo';
import { useFichaTrabajo } from './useFichaTrabajo';
import { fondoFicha, abrirFondoFicha } from './ficha-trabajo';
import { useCargaImagen } from './useCargaImagen';
import CampoImagen from './CampoImagen';
import { SelectorFondo } from './SelectorFondo';
import { MarcoEditor, GuiaZonaSegura, VistaPreviaEditor } from './MarcoEditor';
import { fechaLocal } from './modelos';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import AsistentePromptIA from './AsistentePromptIA';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { useImagenesLocales } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
/* Las imágenes locales permanecen en la memoria del navegador. */
import { LienzoFoto } from './LienzoFoto';
import { useFiligrana } from './SelectorFiligrana';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { DetalleIlustradoControl } from './DetalleIlustradoControl';
import { DETALLE_INICIAL, type ConfigDetalle } from './detalle-ilustrado';
import { SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { camposCampana, lugaresCampana, nombreCampana, tiposCampana } from './campana';
import { tipoFondo } from './fondos';
import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

export default function CampanaEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro'), [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [detalle, setDetalle] = useState<ConfigDetalle>(DETALLE_INICIAL);
  const [detalleImagen, setDetalleImagen] = useState<ImagenTrabajo | null>(null);
  const [texto, setTexto] = useState({ ...emptyText }), [fecha, setFecha] = useState('');
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null), [credito, setCredito] = useState('');
  const [modo, setModo] = useState<'encuadre' | 'entera'>('entera');
  const [extras, setExtras] = useState<ImagenTrabajo[]>([]), [tamano, setTamano] = useState<'estandar' | 'protagonista'>('estandar'), [escudo, setEscudo] = useState(true);
  const [encuadres, setEncuadres] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } });
  const [textura, setTextura] = useState<ImagenTrabajo | null>(null), [liso, setLiso] = useState(true), [galeria, setGaleria] = useState(false);
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [error, setError] = useState(''), [estado, setEstado] = useState('Introduce el lema aprobado y la fecha de la pieza.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const { cargando, cargarImagen, cancelarCarga } = useCargaImagen(abrirFoto, setError);
  const [guias, setGuias] = useState(true), [version, setVersion] = useState(0);
  const [avisosPareja, setAvisosPareja] = useState<string[]>([]);
  const [resolucionesPareja, setResolucionesPareja] = useState<ResolucionImagen[]>([]);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const canvas = useRef<HTMLCanvasElement>(null);
  useImagenesLocales([foto, textura, ...extras, detalleImagen]);
  const filigrana = useFiligrana(base?.assets.crest, abrirFoto, !liso && (tema === 'oscuro' || tipoFondo((textura ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura'));
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, formato, texto, fecha, foto?.src, extras.map(imagen => imagen.src), credito, modo, tamano, escudo, encuadres, textura?.src, liso, nivel, tema, cargando, filigrana.clave, emblemaParroquial, detalle, detalleImagen?.src]));
  const conservarEncuadreFicha = useRef(false);
  const ficha = useFichaTrabajo('campana', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    texto: [texto, setTexto],
    fecha: [fecha, setFecha],
    credito: [credito, setCredito],
    modo: [modo, setModo],
    tamano: [tamano, setTamano],
    escudo: [escudo, setEscudo],
    encuadres: [encuadres, setEncuadres],
    liso: [liso, setLiso],
    nivel: [nivel, setNivel],
    fondo: [fondoFicha(textura), () => {}],
    simbolo: [filigrana.opcion, () => {}],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
    detalle: [detalle, (valor: ConfigDetalle) => setDetalle(valor ?? DETALLE_INICIAL)]
  }, cambio, {
    recursos: { foto, ...Object.fromEntries(extras.map((imagen, i) => ['extra-' + i, imagen])), textura: fondoFicha(textura) ? null : textura, filigrana: filigrana.propio, detalle: detalleImagen },
    cargando: cargando || filigrana.cargando,
    restaurarRecursos: r => { setFoto(r.foto?.imagen ?? null); setExtras(Object.entries(r).filter(([k]) => k.startsWith('extra-')).map(([, v]) => v.imagen)); if (r.textura) setTextura(r.textura.imagen); filigrana.recuperarPropio(r.filigrana?.imagen ?? null); setDetalleImagen(r.detalle?.imagen ?? null); setVersion(v => v + 1); conservarEncuadreFicha.current = false; },
    recargar: [...(foto ? ['Imagen principal de campaña'] : []), ...extras.map((_, i) => 'Imagen adicional de campaña ' + (i + 1)), ...(textura && !fondoFicha(textura) ? ['Fondo propio'] : []), ...(filigrana.opcion === 'propio' ? ['Símbolo de filigrana'] : []), ...(detalleImagen ? ['Detalle ilustrado'] : [])],
    preparar: async d => { const fondo = await abrirFondoFicha(d.fondo); return () => { conservarEncuadreFicha.current = true; cancelarCarga(); setFoto(null); setExtras([]); setTextura(fondo); setDetalleImagen(null); filigrana.restaurar(d.simbolo); }; },
  });
  const pieza: Composition = { template: 'M04', variant: 0, format: formato, text: texto, tema, fondoLiso: liso, nivelVelo: nivel, opacity: .88, credit: credito, ...encuadres[formato], campana: { modo, tamano, escudo }, filigrana: filigrana.activa, emblemaParroquial, detalle };
  const clave = JSON.stringify([pieza, version]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const actual = JSON.parse(clave)[0] as Composition;
        const avisos = renderComposition(canvas.current!, actual, { ...base.assets, photo: foto, fotosExtra: extras, filigrana: filigrana.imagen, texture: textura ?? base.assets.texture, detalle: detalleImagen }, readPalette(canvas.current!), base.fonts);
        setResultado({ clave, avisos, cajas: avisos.cajas });
        const otroFormato = actual.format === '4-5' ? '9-16' : '4-5';
        const otra = conLienzo(auxiliar => renderComposition(auxiliar, { ...actual, format: otroFormato, ...encuadres[otroFormato] }, { ...base.assets, photo: foto, fotosExtra: extras, filigrana: filigrana.imagen, texture: textura ?? base.assets.texture, detalle: detalleImagen }, readPalette(canvas.current!), base.fonts));
        setAvisosPareja(otra.map(item => otroFormato + ': ' + item.message));
        setResolucionesPareja([...avisos.resoluciones.map(r => ({ ...r, recurso: `${actual.format} · ${r.recurso}` })), ...otra.resoluciones.map(r => ({ ...r, recurso: `${otroFormato} · ${r.recurso}` }))]);
      } catch { setError('No se puede dibujar la campaña. Revisa la imagen y vuelve a intentarlo.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, textura, extras, filigrana.imagen, detalleImagen, encuadres]);
  async function cargar(fuente: File | string, fondo = false, extra = false) {
    await cargarImagen(fuente, imagen => {
      if (fondo) { setTextura(imagen); setLiso(false); } else if (extra) setExtras(anteriores => [...anteriores, imagen].slice(0, 2)); else { setFoto(imagen); if (!conservarEncuadreFicha.current) setEncuadres({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }); conservarEncuadreFicha.current = false; }
      setVersion(valor => valor + 1); setEstado('Imagen abierta solo en este navegador. Revisa el encuadre y el crédito.');
    });
  }
  const avisos = [...(!texto.title.trim() ? ['Introduce el lema aprobado.'] : []), ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []), ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : [])];
  const bloqueado = !base || cargando || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false, jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (const formatoSalida of (todas ? ['4-5', '9-16'] as const : [formato])) {
      const destino = document.createElement('canvas');
      try {
        const problemas = renderComposition(destino, { ...pieza, format: formatoSalida, ...encuadres[formatoSalida] }, { ...base.assets, photo: foto, fotosExtra: extras, filigrana: filigrana.imagen, texture: textura ?? base.assets.texture, detalle: detalleImagen }, readPalette(canvas.current!), base.fonts, escala);
        if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
        const blob = await prepararPNG(destino, 'No se puede preparar el PNG.', jpg ? 'image/jpeg' : 'image/png');
        archivos.push({ blob, nombre: nombreCampana(fecha, formatoSalida) });
      } finally { liberarLienzo(destino); }
    }
      return { archivos, estado: 'PNG preparado. Comprueba las descargas del navegador.' };
    }, { escala, mensajeError: 'No se puede descargar el PNG.', limpiarPrimero: true });
  }
  return <MarcoEditor incidenciasSecciones={(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: aviso.field === 'credit' ? 'campana-credito' : 'campana-' + aviso.field, mensaje: aviso.message }))} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="campana-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="campana">
    <section className={styles.editor} aria-label="Editor de Campaña">
        <ControlesSecciones />
      <h1>Campaña</h1><p className={styles.help}>Sagrada Cena · Datos y fotografías en este navegador; guarda el proyecto para conservarlos entre sesiones.</p>

      <SeccionEditor seccion="CampanaEditor-1" titulo={<>Composición</>} className={styles.fieldset}>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" key={valor} id={`campana-tema-${valor}`} className={styles.secondary} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <nav className={styles.slideSelector} aria-label="Láminas de Campaña"><button type="button" className={styles.secondary} aria-current={formato === '4-5' ? 'step' : undefined} onClick={() => setFormato('4-5')}>1 · Publicación 4:5</button><button type="button" className={styles.secondary} aria-current={formato === '9-16' ? 'step' : undefined} onClick={() => setFormato('9-16')}>2 · Historia 9:16</button></nav><p className={styles.help}>Las dos láminas comparten datos, imagen y tema. Cada formato conserva su zoom y posición. Puedes guardar ambas imágenes desde el menú de compartir o descargar un ZIP.</p>
        <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
      </SeccionEditor>
      {filigrana.control}
      <SeccionEditor seccion="CampanaEditor-2" titulo={<>Textos compartidos</>} contenido className={styles.fieldset}>
        <Etiqueta obligatorio className={styles.field}>Fecha de la pieza<input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>Hoy</button>
        {Object.entries(camposCampana).map(([claveCampo, etiqueta]) => { const campo = claveCampo as keyof typeof camposCampana, id = 'campana-' + campo; return <div key={campo}><Etiqueta obligatorio={campo === 'title'} className={styles.field}>{etiqueta}<input id={id} list={campo === 'eyebrow' ? 'campana-tipos' : campo === 'reference' ? 'campana-lugares' : undefined} value={texto[campo]} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} /></Etiqueta>{texto[campo] !== '' && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { setTexto({ ...texto, [campo]: '' }); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>; })}
        <datalist id="campana-tipos">{tiposCampana.map(valor => <option key={valor}>{valor}</option>)}</datalist><datalist id="campana-lugares">{lugaresCampana.map(valor => <option key={valor}>{valor}</option>)}</datalist>
        <p className={styles.help}>Los campos opcionales vacíos no se dibujan. Todos los textos admiten restauración.</p>
      </SeccionEditor>
      <SeccionEditor seccion="CampanaEditor-3" titulo={<>Imagen opcional</>} className={styles.fieldset} disabled={cargando}>
        <CampoImagen rotulo="Elegir imagen local" abrir={archivo => void cargar(archivo)} />
        <button type="button" className={styles.secondary} disabled={!foto} onClick={() => { cancelarCarga(); setFoto(null); setExtras([]); setVersion(valor => valor + 1); }}>Retirar imágenes</button>
        <CampoImagen rotulo="Añadir otra imagen debajo (hasta 3 en total)" disabled={!foto || extras.length >= 2} abrir={archivo => void cargar(archivo, false, true)} />
        {extras.length > 0 && <button type="button" className={styles.secondary} onClick={() => { setExtras([]); setVersion(valor => valor + 1); }}>Quitar las imágenes añadidas ({extras.length})</button>}
        <Etiqueta className={styles.field}>Tamaño de la imagen<select aria-label="Tamaño de la imagen" value={tamano} disabled={!foto} onChange={evento => setTamano(evento.target.value as typeof tamano)}><option value="estandar">Estándar: deja aire alrededor de los textos</option><option value="protagonista">Protagonista: la imagen ocupa todo el espacio libre</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Modo de imagen<select disabled={extras.length > 0} value={extras.length > 0 ? 'entera' : modo} onChange={evento => setModo(evento.target.value as typeof modo)}><option value="entera">Sin recortar</option><option value="encuadre">Encuadre</option></select></Etiqueta>
        {(['zoom', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'}<input aria-label={campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'} type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} disabled={!foto || modo === 'entera' || extras.length > 0} onChange={evento => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(evento.target.value) } })} /></label>)}
        <Etiqueta className={styles.field}>Crédito fotográfico<input id="campana-credito" value={credito} onChange={evento => setCredito(evento.target.value)} /></Etiqueta>{credito && <button type="button" className={styles.secondary} aria-label="Restaurar texto del modelo: crédito fotográfico" onClick={() => { setCredito(''); document.getElementById('campana-credito')?.focus(); }}>Restaurar texto del modelo</button>}
        <label className={styles.check}><input type="checkbox" checked={escudo} onChange={evento => setEscudo(evento.target.checked)} />Mostrar escudo superior</label>
        <p className={styles.help}>Sin recortar conserva la imagen completa sin deformarla. Con varias imágenes (por ejemplo, un décimo de cada Titular) se apilan enteras con la misma separación. Quita el escudo superior si la imagen ya lleva escudo: la firma inferior lo conserva. El crédito se conserva al sustituir la imagen: revísalo.</p>
      </SeccionEditor>
      <SelectorFondo disabled={cargando} elegir={fondo => void cargar(fondo.ruta, true)} abrir={archivo => void cargar(archivo, true)} tema={tema} liso={liso} cambiarLiso={setLiso} galeria={galeria} cambiarGaleria={setGaleria} nivel={nivel} cambiarNivel={setNivel} />
<AsistentePromptIA pieza={pieza} recursos={base ? { ...base.assets, photo: foto, fotosExtra: extras } : null} fuentes={base?.fonts} />
      <DetalleIlustradoControl tema={tema} config={detalle} onChangeConfig={setDetalle} imagen={detalleImagen} onImagen={setDetalleImagen} abrirFoto={abrirFoto} />
      <div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={(["4-5", "9-16"] as const).map(format => ({ pieza: { ...pieza, format }, foto: !!foto || extras.length > 0, fecha }))} /><div id="campana-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map(aviso => <li key={aviso}>{aviso}</li>)}</ul>}</div>
        {avisosPareja.length > 0 && <p className={styles.help}>La otra lámina no cabe: {avisosPareja.join(' ')}</p>}
        {error && <p role="alert" className={styles.notice}>{error}</p>}<p className={styles.help}>{fecha ? nombreCampana(fecha, formato) : 'Fecha pendiente'}</p>
        <button type="button" className={styles.primary} aria-describedby="campana-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        <AvisoResolucion resultado={resultado.clave === clave ? resultado.avisos : undefined} />
        <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, true)}>Descargar JPG (calidad máxima, con compresión)</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, false, 2)}>Descargar en alta resolución (2×)</button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado.avisos : undefined} />
        <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p><button type="button" className={styles.secondary} disabled={bloqueado || avisosPareja.length > 0} onClick={() => void descargar(true)}>Descargar las dos láminas</button>
          <button type="button" className={styles.secondary} disabled={bloqueado || avisosPareja.length > 0} onClick={() => void descargar(true, false, 2)}>Carrusel completo en alta resolución</button><PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
<p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-label="Vista previa de Campaña" aria-busy={resultado.clave !== clave || cargando}>
      <LienzoFoto foto={!!foto && extras.length === 0} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} activar={() => setModo('encuadre')} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${Object.keys(camposCampana).map(campo => texto[campo as keyof typeof camposCampana]).filter(Boolean).join('. ')}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />{guias && <GuiaZonaSegura formato={formato} />}{guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto><p className={styles.previewNote}>Las guías no se exportan. Revisa los datos confirmados antes de publicar.</p>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
