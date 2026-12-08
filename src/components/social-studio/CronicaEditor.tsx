import { descargarPNG } from './descargas';
import TextoPublicacion from './TextoPublicacion';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { cancelarImagenesLocales, useImagenesLocales, liberarImagen, cargaCancelada, imageError } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
import { LienzoFoto } from './LienzoFoto';
import { EspacioEdicion, SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { emptyText, medidasFormato, safeArea, type Format, type Problem } from './model';
import { fechaLocal, fechaConvocatoria } from './modelos';
import { nombreCronica } from './cronica';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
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
  const [nivelVelo, setNivelVelo] = useState<NivelVelo>('medio');
  const [fecha, setFecha] = useState('');
  const [fechaTexto, setFechaTexto] = useState(() => fechaConvocatoria(fecha));
  const [titulo, setTitulo] = useState('');
  const [fotos, setFotos] = useState<Fotografia[]>([nuevaFoto(1)]);
  const [activa, setActiva] = useState(1);
  const [cargas, setCargas] = useState<number[]>([]);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Añade las fotografías del acto celebrado. Completa el título y la fecha confirmados.');
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const [guias, setGuias] = useState(true);
  const secuencia = useRef(1), solicitudes = useRef(new Map<number, number>());
  const canvas = useRef<HTMLCanvasElement>(null);
  const pagina = fotos.findIndex(foto => foto.id === activa), foto = fotos[pagina];
  const encuadre = foto.encuadres[formato];
  useImagenesLocales([...fotos.map(f => f.imagen)]);
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, titulo, fecha, fechaTexto, fotos.map(f => [f.imagen?.src, f.credito, f.encuadres]), nivelVelo, tema, cargas]));
  const pieza: Composition = { template: 'M01', variant: 0, format: formato, tema, nivelVelo, text: { ...emptyText, title: titulo, details: fechaTexto }, cronica: { pagina, total: fotos.length }, zoom: encuadre.zoom, positionX: encuadre.positionX, positionY: encuadre.posicion, credit: foto.credito, opacity: parametrosVelo(nivelVelo).foto };
  const clave = JSON.stringify([pieza, foto.id, foto.version]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const avisos = renderComposition(canvas.current!, JSON.parse(clave)[0], { ...base.assets, photo: foto.imagen }, readPalette(canvas.current!), base.fonts);
        // El título de portada también se valida al revisar una foto adicional.
        const composicion = JSON.parse(clave)[0] as Composition;
        if (composicion.cronica!.pagina > 0) {
          const portada = document.createElement('canvas');
          avisos.push(...renderComposition(portada, { ...composicion, cronica: { ...composicion.cronica!, pagina: 0 }, credit: '' }, { ...base.assets, photo: null }, readPalette(canvas.current!), base.fonts));
        }
        setResultado({ clave, avisos, cajas: avisos.cajas });
      } catch { setError('No se ha podido dibujar la crónica. Revisa la fotografía.'); }
    });
    return () => cancelAnimationFrame(frame);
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
      setFotos(anteriores => anteriores.map(item => item.id === id ? { ...item, imagen, nombre: archivo.name, encuadres: encuadresIniciales(), version: item.version + 1 } : item));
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
  async function descargar(todas = false) {
    if (bloqueado || !base || !canvas.current) return;
    setExportando(true); setError('');
    try {
      const archivos: { blob: Blob; nombre: string }[] = [];
      // Se valida el carrusel entero antes de permitir cualquier descarga.
      for (const [indice, item] of fotos.entries()) {
        const destino = document.createElement('canvas');
        const problemas = renderComposition(destino, { ...pieza, cronica: { pagina: indice, total: fotos.length }, zoom: item.encuadres[formato].zoom, positionX: item.encuadres[formato].positionX, positionY: item.encuadres[formato].posicion, credit: item.credito }, { ...base.assets, photo: item.imagen }, readPalette(canvas.current), base.fonts);
        if (!item.imagen || problemas.length) throw new Error(`Lámina ${indice + 1}: ${problemas.map(item => item.message).join(' ') || 'falta la fotografía.'}`);
        if (!todas && indice !== pagina) continue;
        const blob = await new Promise<Blob>((resolve, reject) => destino.toBlob(valor => valor ? resolve(valor) : reject(new Error('No se ha podido preparar el PNG.')), 'image/png'));
        archivos.push({ blob, nombre: nombreCronica(fecha, formato, indice, fotos.length) });
      }
      for (const archivo of archivos) {
        descargarPNG(archivo.blob, archivo.nombre);
      }
      setEstado(`${archivos.length} PNG preparados. Comprueba los archivos descargados; el navegador puede pedir permiso para varias descargas.`);
    } catch (razon) { setError(razon instanceof Error ? razon.message : 'No se ha podido descargar la crónica.'); }
    finally { setExportando(false); }
  }
  const alto = medidasFormato(formato).alto, segura = safeArea(formato);
  return <EspacioEdicion acciones={<> <button type="button" className={styles.secondary} onClick={event => cambio.solicitar("la galería", onBack, event.currentTarget)}>Volver a la galería</button><button type="button" className={styles.secondary} id="empezar-nuevo" onClick={event => cambio.solicitar("un trabajo nuevo", () => onRestart(), event.currentTarget)}>Empezar de nuevo</button>{cambio.dialogo} </>} tipo="cronica">
    <section className={styles.editor} aria-label="Editor de Crónica">
      <h1>Crónica</h1><p className={styles.help}>Fotografías de un acto celebrado, conservadas solo en esta pestaña.</p>

      <fieldset className={styles.fieldset} disabled={exportando}><legend>Composición</legend>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" className={styles.secondary} key={valor} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <Etiqueta className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={evento => setFormato(evento.target.value as Format)}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Velo<select value={nivelVelo} onChange={evento => setNivelVelo(evento.target.value as NivelVelo)}>{velos.map(item => <option value={item.id} key={item.id}>{item.nombre}</option>)}</select></Etiqueta>
        <p className={styles.help}>Velo local del pie y la microcabecera. Sutil oculta más la foto; Marcado deja ver más detalle.</p>
      </fieldset>
      <fieldset className={styles.fieldset} disabled={exportando}><legend>Portada</legend>
        {campo('Título de la crónica', 'cronica-titulo', titulo, '', setTitulo)}
        <Etiqueta obligatorio className={styles.field}>Fecha del acto<input type="date" value={fecha} onChange={evento => cambiarFecha(evento.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => cambiarFecha(fechaLocal(new Date()))}>Hoy</button>
        {campo('Fecha del acto (texto)', 'cronica-fecha', fechaTexto, fechaConvocatoria(fecha), setFechaTexto)}
      </fieldset>
      <fieldset className={styles.fieldset} disabled={exportando}><legend>Fotografías · {fotos.length} de 5</legend>
        <nav className={styles.slideSelector} aria-label="Láminas de la crónica">{fotos.map((item, i) => <button type="button" id={'cronica-lamina-' + item.id} key={item.id} className={styles.secondary} aria-current={activa === item.id ? 'step' : undefined} onClick={() => setActiva(item.id)}>{i + 1} · {i === 0 ? 'Portada' : 'Foto ' + (i + 1)}</button>)}</nav>
        <button type="button" id="cronica-anadir" className={styles.secondary} disabled={fotos.length >= 5} onClick={() => { const id = ++secuencia.current; setFotos(anteriores => [...anteriores, nuevaFoto(id)]); setActiva(id); requestAnimationFrame(() => document.getElementById('cronica-foto')?.focus()); }}>Añadir fotografía</button>
        {pagina > 0 && <button type="button" className={styles.secondary} onClick={() => { cancelarImagenesLocales(); solicitudes.current.delete(activa); setCargas(anteriores => anteriores.filter(id => id !== activa)); setFotos(anteriores => anteriores.filter(item => item.id !== activa)); const id = fotos[pagina - 1].id; setActiva(id); requestAnimationFrame(() => document.getElementById('cronica-lamina-' + id)?.focus()); }}>Retirar foto {pagina + 1}</button>}
        <Etiqueta obligatorio className={styles.field}>Elegir fotografía · lámina {pagina + 1}<input id="cronica-foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { void cargar(evento.target.files?.[0]); evento.target.value = ''; }} /></Etiqueta>
        <p className={styles.help}>{foto.nombre}{cargas.includes(activa) ? ' · Abriendo fotografía…' : ''}</p>
        <Etiqueta className={styles.field}>Zoom<input type="range" min="1" max="3" step="0.01" value={encuadre.zoom} onChange={evento => ajustar({ zoom: Number(evento.target.value) })} /></Etiqueta>
        <Etiqueta className={styles.field}>Posición vertical<input type="range" min="0" max="100" value={encuadre.posicion} onChange={evento => ajustar({ posicion: Number(evento.target.value) })} /></Etiqueta>
        <p className={styles.help}>Cada fotografía conserva un encuadre propio para publicación e historia.</p>
        {campo('Crédito fotográfico · lámina ' + (pagina + 1), 'cronica-credito', foto.credito, '', valor => actualizar(activa, { credito: valor }))}
        <button type="button" className={styles.secondary} onClick={() => { setFotos(anteriores => anteriores.map(item => ({ ...item, credito: foto.credito }))); setEstado('Crédito aplicado a todas las fotografías; puedes editar cada uno por separado.'); }}>Aplicar este crédito a todas</button>
      </fieldset>
      <div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={fotos.map((item, indice) => ({ pieza: { ...pieza, cronica: { pagina: indice, total: fotos.length }, credit: item.credito }, foto: !!item.imagen }))} />
        <div id="cronica-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map((aviso, i) => <li key={i}>{aviso}</li>)}</ul>}</div>
        {error && <p role="alert" className={styles.notice}>{error}</p>}
        <p className={styles.help}>{nombreCronica(fecha, formato, pagina, fotos.length)}</p>
        <button type="button" className={styles.primary} aria-describedby="cronica-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        {fotos.length > 1 && <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>Descargar carrusel completo</button>}
        <p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <section id="lienzo" className={styles.preview} aria-label="Vista previa de Crónica" aria-busy={resultado.clave !== clave || cargas.length > 0}>
      <h2>Vista previa</h2><p className={styles.dimensions}>1080 × {alto}</p>
      <div className={styles.previewControls}><button type="button" className={styles.secondary} aria-pressed={guias} onClick={() => setGuias(!guias)}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button></div>
      <LienzoFoto foto={!!foto.imagen} encuadre={{ zoom: encuadre.zoom, positionX: encuadre.positionX, positionY: encuadre.posicion }} cambiar={valor => ajustar({ zoom: valor.zoom, positionX: valor.positionX, posicion: valor.positionY })} className={styles.artboard}>
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label={`Crónica, lámina ${pagina + 1} de ${fotos.length}. ${pagina === 0 ? titulo + '. ' + fechaTexto + '. Sagrada Cena. ' : ''}${foto.credito ? 'Foto: ' + foto.credito : ''}`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
        {guias && <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${80 / 1080 * 100}%`, right: `${80 / 1080 * 100}%`, top: `${segura.top / alto * 100}%`, bottom: `${(alto - segura.bottom) / alto * 100}%` }}><span>ZONA SEGURA</span></div>}
      {guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto>
      <p className={styles.previewNote}>La portada lleva título, fecha y firma. Las fotos siguientes solo llevan paginación y crédito. Las guías no se exportan.</p>
    </section>
  </EspacioEdicion>;
}
