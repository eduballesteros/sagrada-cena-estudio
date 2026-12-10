import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { AvisoResolucion } from './AvisoResolucion';
import PlantillaActo from './PlantillaActo';
import { useFichaTrabajo } from './useFichaTrabajo';
import { useCargaImagen } from './useCargaImagen';
import CampoImagen from './CampoImagen';
import { MarcoEditor, GuiaZonaSegura, VistaPreviaEditor } from './MarcoEditor';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import AsistentePromptIA from './AsistentePromptIA';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { useImagenesLocales } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
import { LienzoFoto } from './LienzoFoto';
import { useFiligrana } from './SelectorFiligrana';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import { useFondoOpcional } from './SelectorFondo';
import type { NivelVelo } from './velos';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { DetalleIlustradoControl } from './DetalleIlustradoControl';
import { DETALLE_INICIAL, type ConfigDetalle } from './detalle-ilustrado';
import { SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { medidasFormato, emptyText, type Format, type Problem } from './model';
import { fechaLocal, fechaConvocatoria, modelos } from './modelos';
import { eventoInicial, limiteEvento, nombreEvento, type Evento } from './evento-inscripcion';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts } from './render';
import styles from './SocialStudio.module.css';

type Base = { assets: Assets; fonts: Fonts };
export default function EventEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: Base | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [evento, setEvento] = useState(() => eventoInicial());
  const [tema, setTema] = useState<'claro' | 'oscuro'>(() => temaInicial ?? modelos.find(modelo => modelo.id === 'evento-inscripcion')?.tema ?? 'claro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [detalle, setDetalle] = useState<ConfigDetalle>(DETALLE_INICIAL);
  const [detalleImagen, setDetalleImagen] = useState<ImagenTrabajo | null>(null);
  const [pagina, setPagina] = useState(0);
  const [guias, setGuias] = useState(true);
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null);
  const [credito, setCredito] = useState('');
  const [zoom, setZoom] = useState(1);
  const [positionX, setPositionX] = useState(50);
  const [posicion, setPosicion] = useState(50);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Revisa todos los datos antes de descargar. Completa los datos confirmados del evento.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const { cargando, cargarImagen, cancelarCarga } = useCargaImagen(abrirFoto, setError);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const canvas = useRef<HTMLCanvasElement>(null);
  const grupo = useRef(1);
  const sellos = useRef<Record<string, string>>({});
  useImagenesLocales([foto, detalleImagen]);
  const filigrana = useFiligrana(base?.assets.crest, abrirFoto);
  const [versionBorrador, setVersionBorrador] = useState(0);
  const fondo = useFondoOpcional(setError, abrirFoto);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, formato, evento, foto?.src, credito, zoom, positionX, posicion, tema, cargando, filigrana.clave, emblemaParroquial, detalle, detalleImagen?.src, fondo.clave]));
  const conservarEncuadreFicha = useRef(false);
  const ficha = useFichaTrabajo('evento-inscripcion', {
    evento: [evento, setEvento],
    tema: [tema, setTema],
    formato: [formato, setFormato],
    pagina: [pagina, setPagina],
    credito: [credito, setCredito],
    zoom: [zoom, setZoom],
    positionX: [positionX, setPositionX],
    posicion: [posicion, setPosicion],
    simbolo: [filigrana.opcion, () => {}],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
    detalle: [detalle, (valor: ConfigDetalle) => setDetalle(valor ?? DETALLE_INICIAL)],
    liso: [fondo.liso, (valor: boolean) => fondo.setLiso(valor ?? true)],
    nivel: [fondo.nivel, (valor: NivelVelo) => fondo.setNivel(valor ?? 'medio')],
    fondo: [fondo.fondoId, () => {}],
  }, cambio, {
    recursos: { foto, filigrana: filigrana.propio, detalle: detalleImagen, fondo: fondo.recursoPropio },
    cargando: cargando || filigrana.cargando || fondo.cargando,
    restaurarRecursos: r => { setFoto(r.foto?.imagen ?? null); filigrana.recuperarPropio(r.filigrana?.imagen ?? null); setDetalleImagen(r.detalle?.imagen ?? null); fondo.restaurarRecurso(r.fondo); conservarEncuadreFicha.current = false; },
    recargar: [...(foto ? ['Fotografía del evento'] : []), ...(filigrana.opcion === 'propio' ? ['Símbolo de filigrana'] : []), ...(detalleImagen ? ['Detalle ilustrado'] : []), ...(fondo.recursoPropio ? ['Fondo propio local'] : [])],
    preparar: async d => { const aplicarFondo = await fondo.prepararFicha(d.fondo); return () => { conservarEncuadreFicha.current = true; cancelarCarga(); setFoto(null); setDetalleImagen(null); aplicarFondo(); filigrana.restaurar(d.simbolo); grupo.current = Math.max(1, ...d.evento.precios.map(f => Number(f.id.replace('grupo-', '')) || 1)); sellos.current = {}; }; },
  });
  const pieza: Composition = { tema, template: 'M04', variant: 0, format: formato, text: { ...emptyText }, evento, paginaEvento: evento.carrusel ? pagina : 0, filigrana: filigrana.activa, fondoLiso: fondo.liso, nivelVelo: fondo.nivel, zoom, positionX, positionY: posicion, opacity: .88, credit: foto && (!evento.carrusel || pagina === 0) ? credito : '', emblemaParroquial, detalle };
  const clave = JSON.stringify([pieza, fondo.imagen?.src ?? '']);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const avisos = renderComposition(canvas.current!, JSON.parse(clave)[0], { ...base.assets, photo: foto, filigrana: filigrana.imagen, detalle: detalleImagen, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
        setResultado({ clave, avisos, cajas: avisos.cajas });
      } catch { setError('No se ha podido dibujar el evento. Revisa la fotografía.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, filigrana.imagen, detalleImagen, fondo.imagen]);
  const entrada = evento.modalidad === 'entrada';
  const originales = eventoInicial(evento.fecha);
  originales.limiteTexto = limiteEvento(evento.limite);
  originales.sello = evento.estado.toLocaleUpperCase('es');
  function cambiar<K extends keyof Evento>(campo: K, valor: Evento[K]) { setEvento(anterior => ({ ...anterior, [campo]: valor })); }
  function texto(campo: 'lema' | 'hora' | 'precio' | 'venta' | 'antetitulo' | 'titulo' | 'fechaTexto' | 'lugar' | 'salida' | 'vuelta' | 'pago' | 'limiteTexto' | 'nota' | 'sello', etiqueta: string) {
    const id = 'evento-' + campo;
    return <div key={campo}><Etiqueta obligatorio={campo === 'titulo'} className={styles.field}>{etiqueta}<textarea aria-label={etiqueta} id={id} rows={2} value={evento[campo]} onChange={event => cambiar(campo, event.target.value)} /></Etiqueta>
      {evento[campo] !== originales[campo] && <button className={styles.secondary} type="button" aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { cambiar(campo, originales[campo]); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>;
  }
  function fecha(campo: 'fecha' | 'limite', valor: string) {
    const textoCampo = campo === 'fecha' ? 'fechaTexto' : 'limiteTexto';
    const generar = campo === 'fecha' ? fechaConvocatoria : limiteEvento;
    const manual = evento[textoCampo] !== generar(evento[campo]);
    setEvento(anterior => ({ ...anterior, [campo]: valor, [textoCampo]: manual ? anterior[textoCampo] : generar(valor) }));
    setEstado(manual ? 'Se conserva la fecha editada a mano. Revísala o restaura el texto del modelo para la fecha actual.' : 'Fecha actualizada. Revisa los datos.');
  }
  async function cargar(archivo?: File) {
    if (!archivo) return;
    await cargarImagen(archivo, imagen => {
      setFoto(imagen); if (!conservarEncuadreFicha.current) { setZoom(1); setPositionX(50); setPosicion(50); } conservarEncuadreFicha.current = false; setEstado('Fotografía cargada solo en este navegador.');
    });
  }
  async function descargar(todas = false, jpg = false, escala = 1) {
    if (!base || !canvas.current || bloqueado) return;
    await exportar(async () => {
      const archivos: { blob: Blob; nombre: string }[] = [];
      for (const indice of todas && evento.carrusel ? [0, 1] : [pagina]) {
        const destino = document.createElement('canvas');
        try {
          const avisos = renderComposition(destino, { ...pieza, paginaEvento: indice, credit: foto && indice === 0 ? credito : '' }, { ...base.assets, photo: foto, filigrana: filigrana.imagen, detalle: detalleImagen, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
          if (avisos.length) throw new Error(`Lámina ${indice + 1}: ` + avisos.map(aviso => aviso.message).join(' '));
          const blob = await prepararPNG(destino, 'PNG vacío', jpg ? 'image/jpeg' : 'image/png');
          archivos.push({ blob, nombre: nombreEvento(evento, formato, indice) });
        } finally { liberarLienzo(destino); }
      }
      return { archivos, estado: 'PNG preparados. Comprueba los archivos guardados; también puedes descargar el ZIP o cada lámina.' };
    }, { escala, mensajeError: 'No se ha podido descargar el PNG. Inténtalo de nuevo.', limpiarPrimero: true });
  }
  const bloqueado = !evento.titulo.trim() || !base || cargando || exportando || resultado.clave !== clave || resultado.avisos.length > 0;
  return <MarcoEditor incidenciasSecciones={(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: ({ title: 'evento-titulo', body: 'evento-subtitulo', details: 'evento-fechaTexto', reference: 'evento-lugar' } as Record<string, string>)[aviso.field] ?? 'evento-titulo', mensaje: aviso.message }))} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="evento">
    <section className={styles.editor} aria-label="Editor de evento con inscripción">
        <ControlesSecciones />
      <h1>Evento con inscripción</h1>
      <p className={styles.help}>{formato === '4-5' ? 'Publicación · 1080 × 1350' : 'Historia · 1080 × 1920'}. Guarda el proyecto para conservar los datos en este navegador.</p>

      <PlantillaActo cambio={cambio} aplicar={nombre => { setEvento({ ...eventoInicial(), titulo: nombre, precios: [] }); grupo.current = 1; sellos.current = {}; setPagina(0); ficha.reiniciar(); }} />
      <SeccionEditor seccion="EventEditor-1" titulo={<>Composición</>} className={styles.fieldset}>
        {<div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" className={styles.secondary} key={valor} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>}
        <Etiqueta className={styles.field}>Variante del evento<select aria-label="Variante del evento" value={evento.modalidad} onChange={event => { const valor = event.target.value as Evento['modalidad']; if (valor !== evento.modalidad) cambio.solicitar(valor === 'entrada' ? 'Concierto / entrada' : 'Inscripción por grupos', () => { cancelarCarga(); setError(''); sellos.current = {}; grupo.current = 1; setEvento({ ...eventoInicial(), modalidad: valor }); setFoto(null); setCredito(''); setZoom(1); setPositionX(50); setPosicion(50); setPagina(0); setEmblemaParroquial('ninguno'); setDetalle(DETALLE_INICIAL); setDetalleImagen(null); filigrana.reiniciar(); ficha.reiniciar(); cambio.establecerInicio(); }, event.currentTarget); }}><option value="inscripcion">Inscripción por grupos</option><option value="entrada">Concierto / entrada</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={event => setFormato(event.target.value as Format)}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Modo de composición<select aria-label="Modo de composición" value={evento.carrusel ? 'dos' : 'una'} onChange={event => { cambiar('carrusel', event.target.value === 'dos'); setPagina(0); }}><option value="una">Una lámina</option><option value="dos">Carrusel de dos láminas</option></select></Etiqueta>
        {evento.carrusel && <div className={styles.slideSelector}>{['01 · Evento y precios', '02 · Horarios e inscripción'].map((nombre, i) => <button type="button" className={styles.secondary} key={nombre} aria-pressed={pagina === i} onClick={() => setPagina(i)}>{nombre}</button>)}</div>}
        <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
      </SeccionEditor>
      {filigrana.control}
      <SeccionEditor seccion="EventEditor-2" titulo={<>Evento</>} contenido className={styles.fieldset}>
        {texto('antetitulo', 'Antetítulo opcional')}{texto('titulo', 'Título del evento')}{entrada && texto('lema', 'Lema del evento')}
        <Etiqueta className={styles.field}>Fecha del evento<input type="date" value={evento.fecha} onChange={event => fecha('fecha', event.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => fecha('fecha', fechaLocal(new Date()))}>Hoy</button>
        {texto('fechaTexto', 'Fecha del evento (texto)')}{entrada && texto('hora', 'Hora del evento')}{texto('lugar', 'Lugar del evento')}
      </SeccionEditor>
      {!entrada && <SeccionEditor seccion="EventEditor-3" titulo={<>Precios por grupo</>} className={styles.fieldset}>
        <p className={styles.help}>Las columnas sin precios se omiten en el PNG.</p>
        {evento.precios.map((fila, i) => <fieldset className={styles.fieldset} key={fila.id}><legend>Grupo {i + 1}</legend>
          {(['grupo', 'con', 'sin'] as const).map(campo => {
            const etiqueta = ({ grupo: 'Nombre del grupo', con: 'Con autobús', sin: 'Sin autobús' })[campo];
            const inicial = fila.id === 'grupo-1' && campo === 'grupo' ? 'Hermanos' : '';
            const id = `evento-${fila.id}-${campo}`;
            const actualizar = (valor: string) => cambiar('precios', evento.precios.map(item => item.id === fila.id ? { ...item, [campo]: valor } : item));
            return <div key={campo}><Etiqueta className={styles.field}>{etiqueta} · grupo {i + 1}<input id={id} value={fila[campo]} onChange={event => actualizar(event.target.value)} /></Etiqueta>{fila[campo] !== inicial && <button type="button" className={styles.secondary} aria-label={`Restaurar texto del modelo: ${etiqueta}, grupo ${i + 1}`} onClick={() => { actualizar(inicial); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>;
          })}
          <button type="button" className={styles.secondary} onClick={() => { cambiar('precios', evento.precios.filter(item => item.id !== fila.id)); requestAnimationFrame(() => document.getElementById('evento-anadir-grupo')?.focus()); }}>Quitar grupo {i + 1}</button>
        </fieldset>)}
        <button type="button" id="evento-anadir-grupo" className={styles.secondary} onClick={() => { const id = 'grupo-' + ++grupo.current; cambiar('precios', [...evento.precios, { id, grupo: '', con: '', sin: '' }]); requestAnimationFrame(() => document.getElementById(`evento-${id}-grupo`)?.focus()); }}>Añadir grupo</button>
      </SeccionEditor>}
      <SeccionEditor seccion="EventEditor-5" titulo={<>{entrada ? 'Entradas' : 'Horarios e inscripción'}</>} className={styles.fieldset}>
        {entrada ? <>
          <div>
            <Etiqueta className={styles.field}>Etiqueta de precio (opcional)<input id="evento-etiquetaPrecio" placeholder="Por defecto: Entrada" value={evento.etiquetaPrecio ?? ''} onChange={event => cambiar('etiquetaPrecio', event.target.value)} /></Etiqueta>
            <p className={styles.help}>Deja vacío para «Entrada» o escribe «-» para omitir el prefijo.</p>
          </div>
          {texto('precio', 'Precio único')}
          <div>
            <Etiqueta className={styles.field}>Etiqueta de venta (opcional)<input id="evento-etiquetaVenta" placeholder="Por defecto: Venta de entradas" value={evento.etiquetaVenta ?? ''} onChange={event => cambiar('etiquetaVenta', event.target.value)} /></Etiqueta>
            <p className={styles.help}>Deja vacío para «Venta de entradas» o escribe «-» para omitir el prefijo.</p>
          </div>
          {texto('venta', 'Punto de venta')}
        </> : <>{texto('salida', 'Salida: hora y punto de encuentro')}{texto('vuelta', 'Vuelta: hora y lugar o estimación')}{texto('pago', 'Forma y lugar de pago')}</>}
        <Etiqueta className={styles.field}>Fecha límite de inscripción<input type="date" value={evento.limite} onChange={event => fecha('limite', event.target.value)} /></Etiqueta>
        {texto('limiteTexto', 'Fecha límite (texto)')}{texto('nota', 'Nota breve opcional')}
      </SeccionEditor>
      <SeccionEditor seccion="EventEditor-6" titulo={<>Estado</>} className={styles.fieldset}>
        <Etiqueta className={styles.field}>Sello de estado<select aria-label="Sello de estado" value={evento.estado} onChange={event => { const valor = event.target.value; if (evento.estado) sellos.current[evento.estado] = evento.sello; setEvento({ ...evento, estado: valor, sello: valor ? sellos.current[valor] ?? valor.toLocaleUpperCase('es') : evento.sello }); }}><option value="">Sin sello</option>{['Aplazado', 'Cancelado', 'Completo'].map(valor => <option key={valor}>{valor}</option>)}</select></Etiqueta>
        {evento.estado && texto('sello', 'Texto del sello')}
      </SeccionEditor>
      <SeccionEditor resumen={`${foto ? 'Fotografía local' : 'Sin fotografía'} · zoom ${zoom.toLocaleString('es-ES')}`} seccion="EventEditor-7" titulo={<>Fotografía opcional</>} className={styles.fieldset}>
        <CampoImagen rotulo="Elegir fotografía" clave={evento.modalidad} abrir={archivo => void cargar(archivo)} />
        <button type="button" className={styles.secondary} onClick={() => { cancelarCarga(); setFoto(null); setError(''); }}>Quitar fotografía</button>
        <Etiqueta className={styles.field}>Modo de imagen<select aria-label="Modo de imagen" value={evento.modoImagen} onChange={event => cambiar('modoImagen', event.target.value as Evento['modoImagen'])}><option value="encuadre">Encuadre: rellena la franja y recorta</option><option value="entera">Sin recortar: imagen completa</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Zoom<input type="range" min="1" max="3" step="0.01" value={zoom} disabled={evento.modoImagen === 'entera'} onChange={event => setZoom(Number(event.target.value))} /></Etiqueta>
        <Etiqueta className={styles.field}>Posición vertical<input type="range" min="0" max="100" value={posicion} disabled={evento.modoImagen === 'entera'} onChange={event => setPosicion(Number(event.target.value))} /></Etiqueta>
        {tema === 'claro' && <label className={styles.check}><input type="checkbox" checked={evento.papel} onChange={event => cambiar('papel', event.target.checked)} />Integrar sobre papel (ilustración o grabado)</label>}
        <p className={styles.help}>Usa «Sin recortar» si la franja corta cabezas, torres o letras: la imagen se ve entera, más pequeña. «Integrar sobre papel» funde el fondo blanco de un dibujo a plumilla, grabado o acuarela con el papel crema; no la uses con fotografías.</p>
        <Etiqueta className={styles.field}>Crédito fotográfico opcional<input id="evento-credito" value={credito} onChange={event => setCredito(event.target.value)} /></Etiqueta>
        {credito && <button type="button" className={styles.secondary} aria-label="Restaurar texto del modelo: crédito fotográfico" onClick={() => { setCredito(''); document.getElementById('evento-credito')?.focus(); }}>Restaurar texto del modelo</button>}
      </SeccionEditor>
      {fondo.control(tema, exportando || cargando)}
      <AsistentePromptIA pieza={pieza} recursos={base ? { ...base.assets, photo: foto } : null} fuentes={base?.fonts} integrarPapel />
      <DetalleIlustradoControl tema={tema} config={detalle} onChangeConfig={setDetalle} imagen={detalleImagen} onImagen={setDetalleImagen} abrirFoto={abrirFoto} />
      <div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} key={evento.modalidad} laminas={(evento.carrusel ? [0, 1] : [0]).map(indice => ({ pieza: { ...pieza, paginaEvento: indice, credit: indice ? "" : credito }, foto: !indice && !!foto }))} />
        {!evento.titulo.trim() && <p className={styles.notice}>Escribe el título del evento antes de descargar.</p>}
        {resultado.clave === clave && resultado.avisos.length > 0 && <div role="alert" className={styles.notice}>{resultado.avisos.map((aviso, i) => <p key={i}>{aviso.message}</p>)}{!evento.carrusel && <button type="button" className={styles.secondary} onClick={() => { cambiar('carrusel', true); setPagina(0); }}>Activar Carrusel de dos láminas</button>}</div>}
        {error && <p role="alert">{error}</p>}
        <p className={styles.help}>{nombreEvento(evento, formato, pagina)}</p>
        <button type="button" className={styles.primary} disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        <AvisoResolucion resultado={resultado.clave === clave ? resultado.avisos : undefined} />
        <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, true)}>Descargar JPG (calidad máxima, con compresión)</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, false, 2)}>Descargar en alta resolución (2×)</button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado.avisos : undefined} />
        <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
        {evento.carrusel && <><button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>Descargar todas las láminas</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false, 2)}>Carrusel completo en alta resolución</button><p className={styles.help}>Puedes guardar el lote desde el menú de compartir o descargar un ZIP. Comprueba los dos archivos.</p></>}
        <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
        <p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-label="Vista previa del evento" aria-busy={resultado.clave !== clave || cargando} ayuda="En historia, el pie ocupa una franja inferior fuera de la zona segura. El sello aparece en ambas láminas.">
      <LienzoFoto foto={!!foto && evento.modoImagen === 'encuadre' && (!evento.carrusel || pagina === 0)} encuadre={{ zoom, positionX, positionY: posicion }} cambiar={valor => { setZoom(valor.zoom); setPositionX(valor.positionX); setPosicion(valor.positionY); }} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${evento.titulo || 'Evento con inscripción'}. ${evento.fechaTexto}. ${evento.lugar}. Lámina ${pagina + 1} de ${evento.carrusel ? 2 : 1}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />{guias && <GuiaZonaSegura formato={formato} />}{guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
