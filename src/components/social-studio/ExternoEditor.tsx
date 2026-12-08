import { descargarPNG } from './descargas';
import TextoPublicacion from './TextoPublicacion';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { cancelarImagenesLocales, esperarImagenesLocales, useImagenesLocales, liberarImagen, cargaCancelada, imageError } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
/* Las imágenes locales permanecen en la memoria del navegador. */
/* eslint-disable @next/next/no-img-element */
import { LienzoFoto } from './LienzoFoto';
import { EspacioEdicion, SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { camposExterno, lugaresExterno, nombreExterno } from './evento-externo';
import { fechaConvocatoria } from './modelos';
import { fondos, miniaturaFondo } from './fondos';
import { emptyText, medidasFormato, safeArea, type Format, type Problem } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { velos, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

export default function ExternoEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'claro'), [formato, setFormato] = useState<Format>('4-5');
  const [texto, setTexto] = useState({ ...emptyText }), [fecha, setFecha] = useState('');
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null), [credito, setCredito] = useState('');
  const [logo, setLogo] = useState<ImagenTrabajo | null>(null), [blanco, setBlanco] = useState(false);
  const [encuadres, setEncuadres] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } });
  const [textura, setTextura] = useState<ImagenTrabajo | null>(null), [liso, setLiso] = useState(true), [galeria, setGaleria] = useState(false);
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [exportando, setExportando] = useState(false);
  const [cargando, setCargando] = useState(false), [error, setError] = useState(''), [estado, setEstado] = useState('Introduce entidad, fecha y lugar confirmados antes de publicar.');
  const [guias, setGuias] = useState(true), [version, setVersion] = useState(0);
  const [avisosPareja, setAvisosPareja] = useState<string[]>([]);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const canvas = useRef<HTMLCanvasElement>(null), solicitud = useRef(0);
  useImagenesLocales([foto, textura, logo]);
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, texto, fecha, foto?.src, credito, logo?.src, blanco, encuadres, textura?.src, liso, nivel, tema, cargando]));
  const pieza: Composition = { template: 'M04', variant: 0, format: formato, text: texto, tema, fondoLiso: liso, nivelVelo: nivel, opacity: .88, credit: credito, ...encuadres[formato], externo: { blanco } };
  const clave = JSON.stringify([pieza, version]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const actual = JSON.parse(clave)[0] as Composition;
        const avisos = renderComposition(canvas.current!, actual, { ...base.assets, photo: foto, colaborador: logo, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
        setResultado({ clave, avisos, cajas: avisos.cajas });
        const otroFormato = actual.format === '4-5' ? '9-16' : '4-5';
        const otra = renderComposition(document.createElement('canvas'), { ...actual, format: otroFormato, ...encuadres[otroFormato] }, { ...base.assets, photo: foto, colaborador: logo, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
        setAvisosPareja(otra.map(item => `${otroFormato}: ${item.message}`));
      } catch { setError('No se puede dibujar el evento externo. Revisa la imagen y vuelve a intentarlo.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, textura, logo, encuadres]);
  async function cargar(fuente: File | string, fondo: boolean | 'logo' = false) {
    const id = ++solicitud.current; setCargando(true); setError('');
    try {
      let imagen: ImagenTrabajo;
      if (typeof fuente === 'string') { cancelarImagenesLocales(); await esperarImagenesLocales(); imagen = new Image(); imagen.src = fuente; await imagen.decode(); }
      else imagen = await abrirFoto(fuente);
      if (id !== solicitud.current) { liberarImagen(imagen); return; }
      if (fondo === 'logo') setLogo(imagen); else if (fondo) { setTextura(imagen); setLiso(false); } else { setFoto(imagen); setEncuadres({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }); }
      setVersion(valor => valor + 1); setEstado('Imagen abierta solo en este navegador. Revisa el encuadre y el crédito.');
    } catch (error) { if (id === solicitud.current && !cargaCancelada(error)) setError(imageError(error) + ' La imagen anterior se conserva.'); }
    finally { if (id === solicitud.current) setCargando(false); }
  }
  const avisos = [...(!texto.title.trim() ? ['Introduce el título aprobado.'] : []), ...(!fecha ? ['Elige la fecha del acto para nombrar la descarga.'] : []), ...(texto.openingHours.trim() && !/^([01]?\d|2[0-3]):[0-5]\d(?: h)?$/.test(texto.openingHours.trim()) ? ['Escribe la hora con formato 20:00 h.'] : []), ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : [])];
  const bloqueado = !base || cargando || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false) {
    if (bloqueado || !base || !canvas.current) return;
    setError('');
    setExportando(true);
    try {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (const formatoSalida of (todas ? ['4-5', '9-16'] as const : [formato])) {
      const destino = document.createElement('canvas');
      const problemas = renderComposition(destino, { ...pieza, format: formatoSalida, ...encuadres[formatoSalida] }, { ...base.assets, photo: foto, colaborador: logo, texture: textura ?? base.assets.texture }, readPalette(canvas.current), base.fonts);
      if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
      const blob = await new Promise<Blob>((resolve, reject) => destino.toBlob(valor => valor ? resolve(valor) : reject(new Error('No se puede preparar el PNG.')), 'image/png'));
      archivos.push({ blob, nombre: nombreExterno(fecha, formatoSalida) });
      }
      for (const archivo of archivos) { descargarPNG(archivo.blob, archivo.nombre); }
      setEstado('PNG preparado. Comprueba las descargas del navegador.');
    } catch (razon) { setError(razon instanceof Error ? razon.message : 'No se puede descargar el PNG.'); }
    finally { setExportando(false); }
  }
  const alto = medidasFormato(formato).alto, segura = safeArea(formato);
  return <EspacioEdicion acciones={<> <button type="button" className={styles.secondary} onClick={event => cambio.solicitar("la galería", onBack, event.currentTarget)}>Volver a la galería</button><button type="button" className={styles.secondary} id="empezar-nuevo" onClick={event => cambio.solicitar("un trabajo nuevo", () => onRestart(), event.currentTarget)}>Empezar de nuevo</button>{cambio.dialogo} </>} tipo="externo">
    <section className={styles.editor} aria-label="Editor de Evento externo">
      <h1>Evento externo</h1><p className={styles.help}>Sagrada Cena · Datos y fotografías solo en esta pestaña.</p>

      <fieldset className={styles.fieldset}><legend>Composición</legend>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" key={valor} id={`externo-tema-${valor}`} className={styles.secondary} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <nav className={styles.slideSelector} aria-label="Láminas de Evento externo"><button type="button" className={styles.secondary} aria-current={formato === '4-5' ? 'step' : undefined} onClick={() => setFormato('4-5')}>1 · Publicación 4:5</button><button type="button" className={styles.secondary} aria-current={formato === '9-16' ? 'step' : undefined} onClick={() => setFormato('9-16')}>2 · Historia 9:16</button></nav><p className={styles.help}>Las dos láminas comparten datos, imagen y tema. Cada formato conserva su zoom y posición. El navegador puede pedir permiso para descargar las dos.</p>
      </fieldset>
      <fieldset className={styles.fieldset}><legend>Textos compartidos</legend>
        <Etiqueta obligatorio className={styles.field}>Fecha del acto<input type="date" max="9999-12-31" value={fecha} onChange={evento => { const siguiente = evento.target.value; setTexto(actual => ({ ...actual, details: actual.details === fechaConvocatoria(fecha) ? fechaConvocatoria(siguiente) : actual.details })); setEstado(texto.details === fechaConvocatoria(fecha) ? 'Fecha recalculada.' : 'La fecha escrita a mano se conserva; revísala con la nueva fecha del selector.'); setFecha(siguiente); }} /></Etiqueta>
        {Object.entries(camposExterno).map(([claveCampo, etiqueta]) => { const campo = claveCampo as keyof typeof camposExterno, id = 'externo-' + campo; return <div key={campo}><Etiqueta obligatorio={campo === 'title'} className={styles.field}>{etiqueta}{campo === 'body' ? <textarea id={id} value={texto[campo]} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} /> : <input id={id} list={campo === 'reference' ? 'externo-lugares' : undefined} value={texto[campo]} onBlur={() => { if (campo === 'openingHours' && /^([01]?\d|2[0-3]):[0-5]\d(?: h)?$/.test(texto[campo].trim())) setTexto({ ...texto, openingHours: texto[campo].trim().replace(/ h$/, '').padStart(5, '0') + ' h' }); }} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} />}</Etiqueta>{texto[campo] !== (campo === 'details' ? fechaConvocatoria(fecha) : '') && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { setTexto({ ...texto, [campo]: campo === 'details' ? fechaConvocatoria(fecha) : '' }); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>; })}
        <datalist id="externo-lugares">{lugaresExterno.map(valor => <option key={valor}>{valor}</option>)}</datalist>
        <p className={styles.help}>Los campos vacíos no se dibujan. Todos los textos admiten restauración.</p>
      </fieldset>
      <fieldset className={styles.fieldset} disabled={cargando}><legend>Imagen opcional</legend>
        <Etiqueta className={styles.field}>Elegir imagen local<input type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo); evento.target.value = ''; }} /></Etiqueta>
        <button type="button" className={styles.secondary} disabled={!foto} onClick={() => { cancelarImagenesLocales(); ++solicitud.current; setCargando(false); setFoto(null); setVersion(valor => valor + 1); }}>Retirar imagen</button>
        {(['zoom', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'}<input aria-label={campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'} type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} disabled={!foto} onChange={evento => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(evento.target.value) } })} /></label>)}
        <Etiqueta className={styles.field}>Crédito fotográfico<input id="externo-credito" value={credito} onChange={evento => setCredito(evento.target.value)} /></Etiqueta>{credito && <button type="button" className={styles.secondary} aria-label="Restaurar texto del modelo: crédito fotográfico" onClick={() => { setCredito(''); document.getElementById('externo-credito')?.focus(); }}>Restaurar texto del modelo</button>}
        <p className={styles.help}>La fotografía conserva un encuadre propio por formato. El crédito se conserva al sustituirla: revísalo.</p>
      </fieldset>
      <fieldset className={styles.fieldset} disabled={cargando}><legend>Entidad colaboradora</legend>
        <Etiqueta className={styles.field}>Elegir logotipo local<input type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo, 'logo'); evento.target.value = ''; }} /></Etiqueta>
        <button type="button" className={styles.secondary} disabled={!logo} onClick={() => { cancelarImagenesLocales(); ++solicitud.current; setCargando(false); setLogo(null); setVersion(valor => valor + 1); }}>Retirar logotipo</button>
        {tema === 'oscuro' && <label className={styles.check}><input type="checkbox" checked={blanco} onChange={evento => setBlanco(evento.target.checked)} />Colocar el logotipo sobre fondo blanco</label>}
        <p className={styles.help}>Un solo logotipo, hasta 280 × 84 px, con proporción natural. Comprueba su contraste; en oscuro puedes activar el fondo blanco. No se envía al servidor.</p>
      </fieldset>
      <fieldset className={styles.fieldset} disabled={cargando}><legend>Fondo patrimonial</legend><p className={styles.help}>En claro, Yeserías, Monograma mariano y Damasco se integran como textura suave sobre papel. Los demás fondos y archivos propios se dibujan solo en oscuro.</p>
        <label className={styles.check}><input type="checkbox" checked={liso} onChange={evento => setLiso(evento.target.checked)} />Fondo liso</label>
        {!liso && <><button type="button" className={styles.secondary} aria-expanded={galeria} onClick={() => setGaleria(!galeria)}>Galería de fondos</button>{galeria && <div className={styles.gallery}>{fondos.filter(fondo => tema === 'oscuro' || fondo.tipo !== 'foto-oscura').map(fondo => <button type="button" key={fondo.id} className={styles.modelCard} onClick={() => void cargar(fondo.ruta, true)}><img src={miniaturaFondo(fondo)} alt="" width={120} height={150} /><span>{fondo.nombre}</span></button>)}</div>}
          <Etiqueta className={styles.field}>Fondo propio local<input type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo, true); evento.target.value = ''; }} /></Etiqueta>
          <Etiqueta className={styles.field}>Velo<select aria-label="Velo" value={nivel} onChange={evento => setNivel(evento.target.value as NivelVelo)}>{velos.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></Etiqueta></>}
      </fieldset>
<div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={(["4-5", "9-16"] as const).map(format => ({ pieza: { ...pieza, format }, foto: !!foto }))} /><div id="externo-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map(aviso => <li key={aviso}>{aviso}</li>)}</ul>}</div>
        {avisosPareja.length > 0 && <p className={styles.help}>La otra lámina no cabe: {avisosPareja.join(' ')}</p>}{error && <p role="alert" className={styles.notice}>{error}</p>}<p className={styles.help}>{fecha ? nombreExterno(fecha, formato) : 'Fecha pendiente'}</p>
        <button type="button" className={styles.primary} aria-describedby="externo-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button><button type="button" className={styles.secondary} disabled={bloqueado || avisosPareja.length > 0} onClick={() => void descargar(true)}>Descargar las dos láminas</button><p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <section id="lienzo" className={styles.preview} aria-label="Vista previa de Evento externo" aria-busy={resultado.clave !== clave || cargando}>
      <h2>Vista previa</h2><p className={styles.dimensions}>1080 × {alto}</p><button type="button" className={styles.secondary} aria-pressed={guias} onClick={() => setGuias(!guias)}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>
      <LienzoFoto foto={!!foto} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${Object.keys(camposExterno).map(campo => texto[campo as keyof typeof camposExterno]).filter(Boolean).join('. ')}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />{guias && <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${80 / 1080 * 100}%`, right: `${80 / 1080 * 100}%`, top: `${segura.top / alto * 100}%`, bottom: `${(alto - segura.bottom) / alto * 100}%` }}><span>ZONA SEGURA</span></div>}{guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto><p className={styles.previewNote}>Las guías no se exportan. Revisa los datos confirmados antes de publicar.</p>
    </section>
  </EspacioEdicion>;
}
