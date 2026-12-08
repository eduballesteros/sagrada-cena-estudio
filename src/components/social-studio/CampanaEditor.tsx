import { fechaLocal } from './modelos';
import { descargarPNG } from './descargas';
import TextoPublicacion from './TextoPublicacion';
import AsistentePromptIA from './AsistentePromptIA';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { cancelarImagenesLocales, esperarImagenesLocales, useImagenesLocales, liberarImagen, cargaCancelada, imageError } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
/* Las imágenes locales permanecen en la memoria del navegador. */
/* eslint-disable @next/next/no-img-element */
import { LienzoFoto } from './LienzoFoto';
import { useFiligrana } from './SelectorFiligrana';
import { EspacioEdicion, SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { camposCampana, lugaresCampana, nombreCampana, tiposCampana } from './campana';
import { tipoFondo, fondos, miniaturaFondo } from './fondos';
import { emptyText, medidasFormato, safeArea, type Format, type Problem } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { velos, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

export default function CampanaEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro'), [formato, setFormato] = useState<Format>('4-5');
  const [texto, setTexto] = useState({ ...emptyText }), [fecha, setFecha] = useState('');
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null), [credito, setCredito] = useState('');
  const [modo, setModo] = useState<'encuadre' | 'entera'>('entera');
  const [extras, setExtras] = useState<ImagenTrabajo[]>([]), [tamano, setTamano] = useState<'estandar' | 'protagonista'>('estandar'), [escudo, setEscudo] = useState(true);
  const [encuadres, setEncuadres] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } });
  const [textura, setTextura] = useState<ImagenTrabajo | null>(null), [liso, setLiso] = useState(true), [galeria, setGaleria] = useState(false);
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [exportando, setExportando] = useState(false);
  const [cargando, setCargando] = useState(false), [error, setError] = useState(''), [estado, setEstado] = useState('Introduce el lema aprobado y la fecha de la pieza.');
  const [guias, setGuias] = useState(true), [version, setVersion] = useState(0);
  const [avisosPareja, setAvisosPareja] = useState<string[]>([]);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const canvas = useRef<HTMLCanvasElement>(null), solicitud = useRef(0);
  useImagenesLocales([foto, textura, ...extras]);
  const filigrana = useFiligrana(base?.assets.crest, abrirFoto, !liso && (tema === 'oscuro' || tipoFondo((textura ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura'));
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, texto, fecha, foto?.src, extras.map(imagen => imagen.src), credito, modo, tamano, escudo, encuadres, textura?.src, liso, nivel, tema, cargando, filigrana.clave]));
  const pieza: Composition = { template: 'M04', variant: 0, format: formato, text: texto, tema, fondoLiso: liso, nivelVelo: nivel, opacity: .88, credit: credito, ...encuadres[formato], campana: { modo, tamano, escudo }, filigrana: filigrana.activa };
  const clave = JSON.stringify([pieza, version]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const actual = JSON.parse(clave)[0] as Composition;
        const avisos = renderComposition(canvas.current!, actual, { ...base.assets, photo: foto, fotosExtra: extras, filigrana: filigrana.imagen, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
        setResultado({ clave, avisos, cajas: avisos.cajas });
        const otroFormato = actual.format === '4-5' ? '9-16' : '4-5';
        const otra = renderComposition(document.createElement('canvas'), { ...actual, format: otroFormato, ...encuadres[otroFormato] }, { ...base.assets, photo: foto, fotosExtra: extras, filigrana: filigrana.imagen, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
        setAvisosPareja(otra.map(item => otroFormato + ': ' + item.message));
      } catch { setError('No se puede dibujar la campaña. Revisa la imagen y vuelve a intentarlo.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, textura, extras, filigrana.imagen, encuadres]);
  async function cargar(fuente: File | string, fondo = false, extra = false) {
    const id = ++solicitud.current; setCargando(true); setError('');
    try {
      let imagen: ImagenTrabajo;
      if (typeof fuente === 'string') { cancelarImagenesLocales(); await esperarImagenesLocales(); imagen = new Image(); imagen.src = fuente; await imagen.decode(); }
      else imagen = await abrirFoto(fuente);
      if (id !== solicitud.current) { liberarImagen(imagen); return; }
      if (fondo) { setTextura(imagen); setLiso(false); } else if (extra) setExtras(anteriores => [...anteriores, imagen].slice(0, 2)); else { setFoto(imagen); setEncuadres({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }); }
      setVersion(valor => valor + 1); setEstado('Imagen abierta solo en este navegador. Revisa el encuadre y el crédito.');
    } catch (error) { if (id === solicitud.current && !cargaCancelada(error)) setError(imageError(error) + ' La imagen anterior se conserva.'); }
    finally { if (id === solicitud.current) setCargando(false); }
  }
  const avisos = [...(!texto.title.trim() ? ['Introduce el lema aprobado.'] : []), ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []), ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : [])];
  const bloqueado = !base || cargando || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false) {
    if (bloqueado || !base || !canvas.current) return;
    setError('');
    setExportando(true);
    try {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (const formatoSalida of (todas ? ['4-5', '9-16'] as const : [formato])) {
      const destino = document.createElement('canvas');
      const problemas = renderComposition(destino, { ...pieza, format: formatoSalida, ...encuadres[formatoSalida] }, { ...base.assets, photo: foto, fotosExtra: extras, filigrana: filigrana.imagen, texture: textura ?? base.assets.texture }, readPalette(canvas.current), base.fonts);
      if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
      const blob = await new Promise<Blob>((resolve, reject) => destino.toBlob(valor => valor ? resolve(valor) : reject(new Error('No se puede preparar el PNG.')), 'image/png'));
      archivos.push({ blob, nombre: nombreCampana(fecha, formatoSalida) });
      }
      for (const archivo of archivos) { descargarPNG(archivo.blob, archivo.nombre); }
      setEstado('PNG preparado. Comprueba las descargas del navegador.');
    } catch (razon) { setError(razon instanceof Error ? razon.message : 'No se puede descargar el PNG.'); }
    finally { setExportando(false); }
  }
  const alto = medidasFormato(formato).alto, segura = safeArea(formato);
  return <EspacioEdicion acciones={<> <button type="button" className={styles.secondary} onClick={event => cambio.solicitar("la galería", onBack, event.currentTarget)}>Volver a la galería</button><button type="button" className={styles.secondary} id="empezar-nuevo" onClick={event => cambio.solicitar("un trabajo nuevo", () => onRestart(), event.currentTarget)}>Empezar de nuevo</button>{cambio.dialogo} </>} tipo="campana">
    <section className={styles.editor} aria-label="Editor de Campaña">
      <h1>Campaña</h1><p className={styles.help}>Sagrada Cena · Datos y fotografías solo en esta pestaña.</p>

      <fieldset className={styles.fieldset}><legend>Composición</legend>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" key={valor} id={`campana-tema-${valor}`} className={styles.secondary} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <nav className={styles.slideSelector} aria-label="Láminas de Campaña"><button type="button" className={styles.secondary} aria-current={formato === '4-5' ? 'step' : undefined} onClick={() => setFormato('4-5')}>1 · Publicación 4:5</button><button type="button" className={styles.secondary} aria-current={formato === '9-16' ? 'step' : undefined} onClick={() => setFormato('9-16')}>2 · Historia 9:16</button></nav><p className={styles.help}>Las dos láminas comparten datos, imagen y tema. Cada formato conserva su zoom y posición. El navegador puede pedir permiso para descargar las dos.</p>
      </fieldset>
      {filigrana.control}
      <fieldset className={styles.fieldset}><legend>Textos compartidos</legend>
        <Etiqueta obligatorio className={styles.field}>Fecha de la pieza<input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>Hoy</button>
        {Object.entries(camposCampana).map(([claveCampo, etiqueta]) => { const campo = claveCampo as keyof typeof camposCampana, id = 'campana-' + campo; return <div key={campo}><Etiqueta obligatorio={campo === 'title'} className={styles.field}>{etiqueta}<input id={id} list={campo === 'eyebrow' ? 'campana-tipos' : campo === 'reference' ? 'campana-lugares' : undefined} value={texto[campo]} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} /></Etiqueta>{texto[campo] !== '' && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { setTexto({ ...texto, [campo]: '' }); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>; })}
        <datalist id="campana-tipos">{tiposCampana.map(valor => <option key={valor}>{valor}</option>)}</datalist><datalist id="campana-lugares">{lugaresCampana.map(valor => <option key={valor}>{valor}</option>)}</datalist>
        <p className={styles.help}>Los campos opcionales vacíos no se dibujan. Todos los textos admiten restauración.</p>
      </fieldset>
      <fieldset className={styles.fieldset} disabled={cargando}><legend>Imagen opcional</legend>
        <Etiqueta className={styles.field}>Elegir imagen local<input type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo); evento.target.value = ''; }} /></Etiqueta>
        <button type="button" className={styles.secondary} disabled={!foto} onClick={() => { cancelarImagenesLocales(); ++solicitud.current; setCargando(false); setFoto(null); setExtras([]); setVersion(valor => valor + 1); }}>Retirar imágenes</button>
        <Etiqueta className={styles.field}>Añadir otra imagen debajo (hasta 3 en total)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={!foto || extras.length >= 2} onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo, false, true); evento.target.value = ''; }} /></Etiqueta>
        {extras.length > 0 && <button type="button" className={styles.secondary} onClick={() => { setExtras([]); setVersion(valor => valor + 1); }}>Quitar las imágenes añadidas ({extras.length})</button>}
        <Etiqueta className={styles.field}>Tamaño de la imagen<select aria-label="Tamaño de la imagen" value={tamano} disabled={!foto} onChange={evento => setTamano(evento.target.value as typeof tamano)}><option value="estandar">Estándar: deja aire alrededor de los textos</option><option value="protagonista">Protagonista: la imagen ocupa todo el espacio libre</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Modo de imagen<select disabled={extras.length > 0} value={extras.length > 0 ? 'entera' : modo} onChange={evento => setModo(evento.target.value as typeof modo)}><option value="entera">Sin recortar</option><option value="encuadre">Encuadre</option></select></Etiqueta>
        {(['zoom', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'}<input aria-label={campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'} type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} disabled={!foto || modo === 'entera' || extras.length > 0} onChange={evento => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(evento.target.value) } })} /></label>)}
        <Etiqueta className={styles.field}>Crédito fotográfico<input id="campana-credito" value={credito} onChange={evento => setCredito(evento.target.value)} /></Etiqueta>{credito && <button type="button" className={styles.secondary} aria-label="Restaurar texto del modelo: crédito fotográfico" onClick={() => { setCredito(''); document.getElementById('campana-credito')?.focus(); }}>Restaurar texto del modelo</button>}
        <label className={styles.check}><input type="checkbox" checked={escudo} onChange={evento => setEscudo(evento.target.checked)} />Mostrar escudo superior</label>
        <p className={styles.help}>Sin recortar conserva la imagen completa sin deformarla. Con varias imágenes (por ejemplo, un décimo de cada Titular) se apilan enteras con la misma separación. Quita el escudo superior si la imagen ya lleva escudo: la firma inferior lo conserva. El crédito se conserva al sustituir la imagen: revísalo.</p>
      </fieldset>
      <fieldset className={styles.fieldset} disabled={cargando}><legend>Fondo patrimonial</legend><p className={styles.help}>En claro, Yeserías, Monograma mariano y Damasco se integran como textura suave sobre papel. Los demás fondos y archivos propios se dibujan solo en oscuro.</p>
        <label className={styles.check}><input type="checkbox" checked={liso} onChange={evento => setLiso(evento.target.checked)} />Fondo liso</label>
        {!liso && <><button type="button" className={styles.secondary} aria-expanded={galeria} onClick={() => setGaleria(!galeria)}>Galería de fondos</button>{galeria && <div className={styles.gallery}>{fondos.filter(fondo => tema === 'oscuro' || fondo.tipo !== 'foto-oscura').map(fondo => <button type="button" key={fondo.id} className={styles.modelCard} onClick={() => void cargar(fondo.ruta, true)}><img src={miniaturaFondo(fondo)} alt="" width={120} height={150} /><span>{fondo.nombre}</span></button>)}</div>}
          <Etiqueta className={styles.field}>Fondo propio local<input type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo, true); evento.target.value = ''; }} /></Etiqueta>
          <Etiqueta className={styles.field}>Velo<select aria-label="Velo" value={nivel} onChange={evento => setNivel(evento.target.value as NivelVelo)}>{velos.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></Etiqueta></>}
      </fieldset>
<AsistentePromptIA pieza={pieza} recursos={base ? { ...base.assets, photo: foto, fotosExtra: extras } : null} fuentes={base?.fonts} />
      <div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={(["4-5", "9-16"] as const).map(format => ({ pieza: { ...pieza, format }, foto: !!foto || extras.length > 0, fecha }))} /><div id="campana-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map(aviso => <li key={aviso}>{aviso}</li>)}</ul>}</div>
        {avisosPareja.length > 0 && <p className={styles.help}>La otra lámina no cabe: {avisosPareja.join(' ')}</p>}
        {error && <p role="alert" className={styles.notice}>{error}</p>}<p className={styles.help}>{fecha ? nombreCampana(fecha, formato) : 'Fecha pendiente'}</p>
        <button type="button" className={styles.primary} aria-describedby="campana-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button><button type="button" className={styles.secondary} disabled={bloqueado || avisosPareja.length > 0} onClick={() => void descargar(true)}>Descargar las dos láminas</button><p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <section id="lienzo" className={styles.preview} aria-label="Vista previa de Campaña" aria-busy={resultado.clave !== clave || cargando}>
      <h2>Vista previa</h2><p className={styles.dimensions}>1080 × {alto}</p><button type="button" className={styles.secondary} aria-pressed={guias} onClick={() => setGuias(!guias)}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>
      <LienzoFoto foto={!!foto && extras.length === 0} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} activar={() => setModo('encuadre')} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${Object.keys(camposCampana).map(campo => texto[campo as keyof typeof camposCampana]).filter(Boolean).join('. ')}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />{guias && <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${80 / 1080 * 100}%`, right: `${80 / 1080 * 100}%`, top: `${segura.top / alto * 100}%`, bottom: `${(alto - segura.bottom) / alto * 100}%` }}><span>ZONA SEGURA</span></div>}{guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto><p className={styles.previewNote}>Las guías no se exportan. Revisa los datos confirmados antes de publicar.</p>
    </section>
  </EspacioEdicion>;
}
