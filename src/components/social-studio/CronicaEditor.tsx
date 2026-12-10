import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { AvisoResolucion } from './AvisoResolucion';
import type { ResolucionImagen } from './remuestreo';
import { useFichaTrabajo } from './useFichaTrabajo';
import CampoImagen from './CampoImagen';
import { MarcoEditor, GuiaZonaSegura, VistaPreviaEditor } from './MarcoEditor';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { cancelarImagenesLocales, useImagenesLocales, liberarImagen, cargaCancelada, imageError } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
import { LienzoFoto } from './LienzoFoto';
import { SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { fechaLocal, fechaConvocatoria } from './modelos';
import { nombreCronica } from './cronica';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { parametrosVelo, velos, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

type Encuadre = { zoom: number; positionX: number; posicion: number };
type Fotografia = { id: number; imagen: ImagenTrabajo | null; nombre: string; credito: string; encuadres: Record<Format, Encuadre>; version: number };
const encuadresIniciales = (): Record<Format, Encuadre> => ({ '4-5': { zoom: 1, positionX: 50, posicion: 50 }, '9-16': { zoom: 1, positionX: 50, posicion: 50 } });
const nuevaFoto = (id: number): Fotografia => ({ id, imagen: null, nombre: 'Sin fotografía', credito: '', encuadres: encuadresIniciales(), version: 0 });
type Base = { assets: Assets; fonts: Fonts };
export default function CronicaEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: Base | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [nivelVelo, setNivelVelo] = useState<NivelVelo>('medio');
  const [fecha, setFecha] = useState('');
  const [fechaTexto, setFechaTexto] = useState(() => fechaConvocatoria(fecha));
  const [titulo, setTitulo] = useState('');
  const [fotos, setFotos] = useState<Fotografia[]>([nuevaFoto(1)]);
  const [activa, setActiva] = useState(1);
  const [cargas, setCargas] = useState<number[]>([]);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Añade las fotografías del acto celebrado. Completa el título y la fecha confirmados.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[]; resoluciones?: ResolucionImagen[] }>({ clave: '', avisos: [] });
  const [guias, setGuias] = useState(true);
  const secuencia = useRef(1), solicitudes = useRef(new Map<number, number>());
  const canvas = useRef<HTMLCanvasElement>(null);
  const pagina = fotos.findIndex(foto => foto.id === activa), foto = fotos[pagina];
  const encuadre = foto.encuadres[formato];
  useImagenesLocales([...fotos.map(f => f.imagen)]);
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, formato, titulo, fecha, fechaTexto, fotos.map(f => [f.imagen?.src, f.credito, f.encuadres]), nivelVelo, tema, cargas, emblemaParroquial]));
  const encuadresDeFicha = useRef(new Set<number>());
  const ficha = useFichaTrabajo('cronica', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    nivelVelo: [nivelVelo, setNivelVelo],
    fecha: [fecha, setFecha],
    fechaTexto: [fechaTexto, setFechaTexto],
    titulo: [titulo, setTitulo],
    activa: [activa, setActiva],
    fotos: [fotos.map(({ id, credito, encuadres }) => ({ id, credito, encuadres })), (valor) => setFotos(valor.map(f => ({ ...nuevaFoto(f.id), ...f }))) ],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')]
  }, cambio, {
    recursos: Object.fromEntries(fotos.map(f => ['foto-' + f.id, f.imagen])),
    laminas: fotos.map((f, i) => JSON.stringify([f.id, f.credito, f.encuadres, f.imagen?.src, i === 0 ? [titulo, fechaTexto, fecha, tema, nivelVelo, emblemaParroquial] : null])),
    cargando: cargas.length > 0,
    restaurarRecursos: (recursos, d) => { setFotos(d.fotos.map(f => ({ ...nuevaFoto(f.id), ...f, imagen: recursos['foto-' + f.id]?.imagen ?? null, nombre: recursos['foto-' + f.id]?.nombre ?? 'Sin fotografía', version: 1 }))); encuadresDeFicha.current.clear(); },
    recargar: [...fotos.filter(f => f.imagen).map((f, i) => 'Fotografía de crónica ' + (i + 1) + ': ' + f.nombre.slice(0, 130))],
    preparar: async d => { return () => { encuadresDeFicha.current = new Set(d.fotos.map(f => f.id)); solicitudes.current.clear(); cancelarImagenesLocales(); setCargas([]); secuencia.current = Math.max(...d.fotos.map(f => f.id)); }; },
  });
  const pieza: Composition = { template: 'M01', variant: 0, format: formato, tema, nivelVelo, text: { ...emptyText, title: titulo, details: fechaTexto }, cronica: { pagina, total: fotos.length }, zoom: encuadre.zoom, positionX: encuadre.positionX, positionY: encuadre.posicion, credit: foto.credito, opacity: parametrosVelo(nivelVelo).foto, emblemaParroquial };
  const clave = JSON.stringify([pieza, foto.id, foto.version, fotos.map(f => [f.version, f.imagen?.src, f.credito, f.encuadres])]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const avisos = renderComposition(canvas.current!, JSON.parse(clave)[0], { ...base.assets, photo: foto.imagen }, readPalette(canvas.current!), base.fonts);
        // El título de portada también se valida al revisar una foto adicional.
        const composicion = JSON.parse(clave)[0] as Composition;
        if (composicion.cronica!.pagina > 0) {
          const portada = document.createElement('canvas');
          try {
            avisos.push(...renderComposition(portada, { ...composicion, cronica: { ...composicion.cronica!, pagina: 0 }, credit: '' }, { ...base.assets, photo: null }, readPalette(canvas.current!), base.fonts));
          } finally { liberarLienzo(portada); }
        }
        const resoluciones = avisos.resoluciones.map(r => ({ ...r, recurso: `Lámina ${pagina + 1} · ${r.recurso}` }));
        const auxiliar = document.createElement('canvas');
        try {
          fotos.forEach((item, indice) => {
            if (indice === pagina) return;
            const enc = item.encuadres[formato];
            const otros = renderComposition(auxiliar, { ...composicion, cronica: { pagina: indice, total: fotos.length }, zoom: enc.zoom, positionX: enc.positionX, positionY: enc.posicion, credit: item.credito }, { ...base.assets, photo: item.imagen }, readPalette(canvas.current!), base.fonts);
            resoluciones.push(...otros.resoluciones.map(r => ({ ...r, recurso: `Lámina ${indice + 1} · ${r.recurso}` })));
          });
        } finally { liberarLienzo(auxiliar); }
        setResultado({ clave, avisos, cajas: avisos.cajas, resoluciones });
      } catch { setError('No se ha podido dibujar la crónica. Revisa la fotografía.'); }
    });
    return () => cancelAnimationFrame(frame);
    // La clave recoge también las fotografías y encuadres de las láminas no activas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, base, foto.imagen]);
  function actualizar(id: number, cambios: Partial<Fotografia>) { setFotos(anteriores => anteriores.map(item => item.id === id ? { ...item, ...cambios } : item)); }
  function ajustar(cambios: Partial<Encuadre>) { actualizar(activa, { encuadres: { ...foto.encuadres, [formato]: { ...encuadre, ...cambios } } }); }
  async function cargar(archivo?: File) {
    if (!archivo) return;
    const id = activa, solicitud = (solicitudes.current.get(id) ?? 0) + 1;
    solicitudes.current.set(id, solicitud); setCargas(anteriores => [...anteriores.filter(item => item !== id), id]); setError('');
    try {
      const imagen = await abrirFoto(archivo);
      if (solicitudes.current.get(id) !== solicitud) { liberarImagen(imagen); return; }
      const conservar = encuadresDeFicha.current.delete(id);
      setFotos(anteriores => anteriores.map(item => item.id === id ? { ...item, imagen, nombre: archivo.name, encuadres: conservar ? item.encuadres : encuadresIniciales(), version: item.version + 1 } : item));
      setEstado('Fotografía abierta solo en este navegador. Revisa el encuadre y el crédito conservado.');
    } catch (error) { if (solicitudes.current.get(id) === solicitud && !cargaCancelada(error)) setError(imageError(error) + ' La imagen anterior se conserva.'); }
    finally { if (solicitudes.current.get(id) === solicitud) setCargas(anteriores => anteriores.filter(item => item !== id)); }
  }
  function cambiarFecha(valor: string) {
    const manual = fechaTexto !== fechaConvocatoria(fecha);
    setFecha(valor); if (!manual) setFechaTexto(fechaConvocatoria(valor));
    setEstado(manual ? 'Se conserva la fecha editada a mano. Revísala o restaura el texto del modelo para la fecha actual.' : 'Fecha actualizada. Revisa los datos.');
  }
  function campo(etiqueta: string, id: string, valor: string, original: string, cambiar: (valor: string) => void) {
    return <div><Etiqueta obligatorio={id === 'cronica-titulo' || id === 'cronica-fecha'} className={styles.field}>{etiqueta}<textarea aria-label={etiqueta} id={id} value={valor} onChange={evento => cambiar(evento.target.value)} /></Etiqueta>{valor !== original && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { cambiar(original); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>;
  }
  const faltan = fotos.flatMap((item, i) => item.imagen ? [] : [`Lámina ${i + 1}: falta la fotografía.`]);
  const avisos = [...faltan, ...(!titulo.trim() ? ['Escribe el título de la crónica.'] : []), ...(!fecha ? ['Elige la fecha del acto.'] : []), ...(!fechaTexto.trim() ? ['Escribe la fecha visible del acto.'] : []), ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : [])];
  const bloqueado = !base || cargas.length > 0 || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false, jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const archivos: { blob: Blob; nombre: string }[] = [];
      // Se valida el carrusel entero antes de permitir cualquier descarga.
      for (const [indice, item] of fotos.entries()) {
        const destino = document.createElement('canvas');
        try {
          const problemas = renderComposition(destino, { ...pieza, cronica: { pagina: indice, total: fotos.length }, zoom: item.encuadres[formato].zoom, positionX: item.encuadres[formato].positionX, positionY: item.encuadres[formato].posicion, credit: item.credito }, { ...base.assets, photo: item.imagen }, readPalette(canvas.current!), base.fonts, escala);
          if (!item.imagen || problemas.length) throw new Error(`Lámina ${indice + 1}: ${problemas.map(item => item.message).join(' ') || 'falta la fotografía.'}`);
          if (!todas && indice !== pagina) continue;
          const blob = await prepararPNG(destino, 'No se ha podido preparar el PNG.', jpg ? 'image/jpeg' : 'image/png');
          archivos.push({ blob, nombre: nombreCronica(fecha, formato, indice, fotos.length) });
        } finally { liberarLienzo(destino); }
      }
      return { archivos, estado: `${archivos.length} PNG preparados. Comprueba los archivos descargados; puedes guardar el lote desde el menú de compartir o descargar un ZIP.` };
    }, { escala, mensajeError: 'No se ha podido descargar la crónica.' });
  }
  return <MarcoEditor incidenciasSecciones={[...(!foto.imagen ? [{ campo: 'cronica-foto', mensaje: 'Falta la fotografía de esta lámina.' }] : []), ...(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: ({ title: 'cronica-titulo', details: 'cronica-fecha', credit: 'cronica-credito', photo: 'cronica-foto' } as Record<string, string>)[aviso.field] ?? 'cronica-titulo', mensaje: aviso.message }))]} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="cronica-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="cronica">
    <section className={styles.editor} aria-label="Editor de Crónica">
        <ControlesSecciones />
      <h1>Crónica</h1><p className={styles.help}>Fotografías de un acto celebrado, conservadas en este navegador; guarda el proyecto para conservarlos entre sesiones.</p>

      <SeccionEditor seccion="CronicaEditor-1" titulo={<>Composición</>} className={styles.fieldset} disabled={exportando}>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" className={styles.secondary} key={valor} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <Etiqueta className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={evento => setFormato(evento.target.value as Format)}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Velo<select value={nivelVelo} onChange={evento => setNivelVelo(evento.target.value as NivelVelo)}>{velos.map(item => <option value={item.id} key={item.id}>{item.nombre}</option>)}</select></Etiqueta>
        <p className={styles.help}>Velo local del pie y la microcabecera. Sutil oculta más la foto; Marcado deja ver más detalle.</p>
        <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
      </SeccionEditor>
      <SeccionEditor seccion="CronicaEditor-2" titulo={<>Portada</>} contenido className={styles.fieldset} disabled={exportando}>
        {campo('Título de la crónica', 'cronica-titulo', titulo, '', setTitulo)}
        <Etiqueta obligatorio className={styles.field}>Fecha del acto<input type="date" value={fecha} onChange={evento => cambiarFecha(evento.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => cambiarFecha(fechaLocal(new Date()))}>Hoy</button>
        {campo('Fecha del acto (texto)', 'cronica-fecha', fechaTexto, fechaConvocatoria(fecha), setFechaTexto)}
      </SeccionEditor>
      <SeccionEditor resumen={`${fotos.filter(item => item.imagen).length} de ${fotos.length} fotografías preparadas`} seccion="CronicaEditor-3" titulo={<>Fotografías · {fotos.length} de 5</>} className={styles.fieldset} disabled={exportando}>
        <nav className={styles.slideSelector} aria-label="Láminas de la crónica">{fotos.map((item, i) => <button type="button" id={'cronica-lamina-' + item.id} key={item.id} className={styles.secondary} aria-label={`Lámina ${i + 1} · ${i === 0 ? 'Portada' : 'Foto ' + (i + 1)}${ficha.laminasModificadas[i] ? ' · cambios sin guardar' : ''}`} aria-current={activa === item.id ? 'step' : undefined} onClick={() => setActiva(item.id)}>{ficha.laminasModificadas[i] && <span className={styles.puntoCambio} aria-hidden="true">● </span>}{i + 1} · {i === 0 ? 'Portada' : 'Foto ' + (i + 1)}</button>)}</nav>
        <button type="button" id="cronica-anadir" className={styles.secondary} disabled={fotos.length >= 5} onClick={() => { const id = ++secuencia.current; setFotos(anteriores => [...anteriores, nuevaFoto(id)]); setActiva(id); requestAnimationFrame(() => document.getElementById('cronica-foto')?.focus()); }}>Añadir fotografía</button>
        {pagina > 0 && <button type="button" className={styles.secondary} onClick={() => { cancelarImagenesLocales(); solicitudes.current.delete(activa); setCargas(anteriores => anteriores.filter(id => id !== activa)); setFotos(anteriores => anteriores.filter(item => item.id !== activa)); const id = fotos[pagina - 1].id; setActiva(id); requestAnimationFrame(() => document.getElementById('cronica-lamina-' + id)?.focus()); }}>Retirar foto {pagina + 1}</button>}
        <CampoImagen obligatorio rotulo={['Elegir fotografía · lámina ', pagina + 1]} id="cronica-foto" abrir={archivo => void cargar(archivo)} />
        <p className={styles.help}>{foto.nombre}{cargas.includes(activa) ? ' · Abriendo fotografía…' : ''}</p>
        <Etiqueta className={styles.field}>Zoom<input type="range" min="1" max="3" step="0.01" value={encuadre.zoom} onChange={evento => ajustar({ zoom: Number(evento.target.value) })} /></Etiqueta>
        <Etiqueta className={styles.field}>Posición vertical<input type="range" min="0" max="100" value={encuadre.posicion} onChange={evento => ajustar({ posicion: Number(evento.target.value) })} /></Etiqueta>
        <p className={styles.help}>Cada fotografía conserva un encuadre propio para publicación e historia.</p>
        {campo('Crédito fotográfico · lámina ' + (pagina + 1), 'cronica-credito', foto.credito, '', valor => actualizar(activa, { credito: valor }))}
        <button type="button" className={styles.secondary} onClick={() => { setFotos(anteriores => anteriores.map(item => ({ ...item, credito: foto.credito }))); setEstado('Crédito aplicado a todas las fotografías; puedes editar cada uno por separado.'); }}>Aplicar este crédito a todas</button>
      </SeccionEditor>
      <div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={fotos.map((item, indice) => ({ pieza: { ...pieza, cronica: { pagina: indice, total: fotos.length }, credit: item.credito }, foto: !!item.imagen }))} />
        <div id="cronica-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map((aviso, i) => <li key={i}>{aviso}</li>)}</ul>}</div>
        {error && <p role="alert" className={styles.notice}>{error}</p>}
        <p className={styles.help}>{nombreCronica(fecha, formato, pagina, fotos.length)}</p>
        <button type="button" className={styles.primary} aria-describedby="cronica-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        <AvisoResolucion resultado={resultado.clave === clave ? resultado : undefined} />
        <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, true)}>Descargar JPG (calidad máxima, con compresión)</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, false, 2)}>Descargar en alta resolución (2×)</button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado : undefined} />
        <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
        {fotos.length > 1 && <><button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>Descargar carrusel completo</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false, 2)}>Carrusel completo en alta resolución</button></>}
        <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
        <p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-label="Vista previa de Crónica" aria-busy={resultado.clave !== clave || cargas.length > 0} controlesEnFila>
      <LienzoFoto foto={!!foto.imagen} encuadre={{ zoom: encuadre.zoom, positionX: encuadre.positionX, positionY: encuadre.posicion }} cambiar={valor => ajustar({ zoom: valor.zoom, positionX: valor.positionX, posicion: valor.positionY })} className={styles.artboard}>
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label={`Crónica, lámina ${pagina + 1} de ${fotos.length}. ${pagina === 0 ? titulo + '. ' + fechaTexto + '. Sagrada Cena. ' : ''}${foto.credito ? 'Foto: ' + foto.credito : ''}`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
        {guias && <GuiaZonaSegura formato={formato} />}
      {guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto>
      <p className={styles.previewNote}>La portada lleva título, fecha y firma. Las fotos siguientes solo llevan paginación y crédito. Las guías no se exportan.</p>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
