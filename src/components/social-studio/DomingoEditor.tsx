import { descargarPNG } from './descargas';
import TextoPublicacion from './TextoPublicacion';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { cancelarImagenesLocales, esperarImagenesLocales, useImagenesLocales, liberarImagen, cargaCancelada, imageError } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
/* Las miniaturas locales del catálogo se muestran sin transformación ni subida. */
/* eslint-disable @next/next/no-img-element */
import { LienzoFoto } from './LienzoFoto';
import { useFiligrana } from './SelectorFiligrana';
import { EspacioEdicion, SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { camposDomingo, nombreDomingo, tiemposLiturgicos } from './domingo-oracion';
import { tipoFondo, fondos, miniaturaFondo } from './fondos';
import { fechaLocal } from './modelos';
import { emptyText, medidasFormato, safeArea, type Format, type Problem } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { parametrosVelo, velos, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

export default function DomingoEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [texto, setTexto] = useState({ ...emptyText });
  const [fecha, setFecha] = useState('');
  const [doble, setDoble] = useState(false), [pagina, setPagina] = useState(0);
  const [liso, setLiso] = useState(true), [galeria, setGaleria] = useState(false);
  const [imagen, setImagen] = useState<ImagenTrabajo | null>(null);
  const [nombreFondo, setNombreFondo] = useState('Capilla Sacramental de Los Terceros');
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [encuadres, setEncuadres] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } });
  const [cargando, setCargando] = useState(false), [exportando, setExportando] = useState(false);
  const [error, setError] = useState(''), [estado, setEstado] = useState('Introduce la cita, la oración aprobada y la fecha.');
  const [guias, setGuias] = useState(true);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const solicitud = useRef(0), canvas = useRef<HTMLCanvasElement>(null);
  useImagenesLocales([imagen]);
  const filigrana = useFiligrana(base?.assets.crest, abrirFoto, !liso && (tema === 'oscuro' || tipoFondo((imagen ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura'));
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, texto, fecha, doble, liso, imagen?.src, nombreFondo, nivel, encuadres, tema, cargando, filigrana.clave]));
  const pieza: Composition = { template: 'M05', variant: tema === 'claro' ? 1 : 0, format: formato, text: texto, tema, fondoLiso: liso, nivelVelo: nivel, opacity: parametrosVelo(nivel).foto, credit: '', ...encuadres[formato], domingo: { pagina, doble }, filigrana: filigrana.activa };
  const clave = JSON.stringify([pieza, nombreFondo]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const actual = JSON.parse(clave)[0] as Composition;
      const recursos = { ...base.assets, filigrana: filigrana.imagen, texture: imagen ?? base.assets.texture };
      const paleta = readPalette(canvas.current!);
      const avisos = renderComposition(canvas.current!, actual, recursos, paleta, base.fonts);
      if (actual.domingo!.doble) avisos.push(...renderComposition(document.createElement('canvas'), { ...actual, domingo: { doble: true, pagina: 1 - actual.domingo!.pagina } }, recursos, paleta, base.fonts));
      if (actual.format === '9-16' && !actual.domingo!.doble && avisos.length && actual.text.rows.trim()) { setDoble(true); setPagina(0); setEstado('El texto largo se ha repartido en dos historias consecutivas: cita y oración. Revisa ambas antes de descargar.'); }
      setResultado({ clave, avisos, cajas: avisos.cajas });
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, imagen, filigrana.imagen]);
  async function cargar(fuente: File | string, nombre: string) {
    const id = ++solicitud.current; setCargando(true); setError('');
    try {
      let nueva: ImagenTrabajo;
      if (typeof fuente === 'string') { cancelarImagenesLocales(); await esperarImagenesLocales(); nueva = new Image(); nueva.src = fuente; await nueva.decode(); }
      else nueva = await abrirFoto(fuente);
      if (id !== solicitud.current) { liberarImagen(nueva); return; }
      setImagen(nueva); setEncuadres({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }); setNombreFondo(nombre); setLiso(false); setEstado('Fondo abierto en este navegador. Revisa el encuadre de cada formato.');
    } catch (error) { if (id === solicitud.current && !cargaCancelada(error)) setError(imageError(error) + ' La imagen anterior se conserva.'); }
    finally { if (id === solicitud.current) setCargando(false); }
  }
  const avisos = [
    ...(!texto.title.trim() ? ['Escribe el domingo o fiesta.'] : []),
    ...(!texto.body.trim() ? ['Introduce el texto de la cita bíblica aprobada.'] : []),
    ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []),
    ...(doble && !texto.rows.trim() ? ['La segunda lámina necesita una oración.'] : []),
    ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : []),
  ];
  const bloqueado = !base || cargando || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false) {
    if (bloqueado || !base || !canvas.current) return;
    setExportando(true); setError('');
    try {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (let indice = 0; indice < (doble ? 2 : 1); indice++) {
        const destino = document.createElement('canvas');
        const problemas = renderComposition(destino, { ...pieza, domingo: { doble, pagina: indice } }, { ...base.assets, filigrana: filigrana.imagen, texture: imagen ?? base.assets.texture }, readPalette(canvas.current), base.fonts);
        if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
        if (!todas && indice !== pagina) continue;
        const blob = await new Promise<Blob>((resolve, reject) => destino.toBlob(valor => valor ? resolve(valor) : reject(new Error('No se ha podido preparar el PNG.')), 'image/png'));
        archivos.push({ blob, nombre: nombreDomingo(fecha, formato, indice, doble) });
      }
      for (const archivo of archivos) { descargarPNG(archivo.blob, archivo.nombre); }
      setEstado(`${archivos.length} PNG preparados. Comprueba las descargas del navegador.`);
    } catch (razon) { setError(razon instanceof Error ? razon.message : 'No se ha podido descargar.'); }
    finally { setExportando(false); }
  }
  const alto = medidasFormato(formato).alto, segura = safeArea(formato);
  return <EspacioEdicion acciones={<> <button type="button" className={styles.secondary} onClick={event => cambio.solicitar("la galería", onBack, event.currentTarget)}>Volver a la galería</button><button type="button" className={styles.secondary} id="empezar-nuevo" onClick={event => cambio.solicitar("un trabajo nuevo", () => onRestart(), event.currentTarget)}>Empezar de nuevo</button>{cambio.dialogo} </>} tipo="domingo">
    <section className={styles.editor} aria-label="Editor de Domingo y oración">
      <h1>Domingo y oración</h1><p className={styles.help}>Sagrada Cena · Textos y fotografías conservados solo en esta pestaña.</p>

      <fieldset className={styles.fieldset} disabled={exportando}><legend>Composición</legend>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" key={valor} id={`domingo-tema-${valor}`} className={styles.secondary} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <Etiqueta className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={evento => setFormato(evento.target.value as Format)}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Reparto<select aria-label="Reparto" value={doble ? 'dos' : 'una'} onChange={evento => { setDoble(evento.target.value === 'dos'); setPagina(0); }}><option value="una">Una lámina</option><option value="dos">{formato === '9-16' ? 'Dos historias seguidas (cita y oración)' : 'Carrusel de dos láminas (cita y oración)'}</option></select></Etiqueta>
        {doble && <nav className={styles.slideSelector} aria-label="Láminas">{['Cita', 'Oración'].map((nombre, i) => <button type="button" key={nombre} className={styles.secondary} aria-current={pagina === i ? 'step' : undefined} onClick={() => setPagina(i)}>{i + 1} · {nombre}</button>)}</nav>}
        <p className={styles.help}>Navidad y Pascua pueden usar papel en Claro. Los demás tiempos conservan la paleta corporativa y el filete oro; no se añaden colores litúrgicos.</p>
      </fieldset>
      {filigrana.control}
      <fieldset className={styles.fieldset} disabled={exportando}><legend>Textos</legend>
        <Etiqueta obligatorio className={styles.field}>Fecha de la pieza<input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>Usar la fecha de hoy</button>
        <Etiqueta className={styles.field}>Tiempo litúrgico sugerido<select value={tiemposLiturgicos.includes(texto.eyebrow) ? texto.eyebrow : ''} onChange={evento => setTexto({ ...texto, eyebrow: evento.target.value })}><option value="" disabled>Texto personalizado</option>{tiemposLiturgicos.map(valor => <option key={valor}>{valor}</option>)}</select></Etiqueta>
        {Object.entries(camposDomingo).map(([claveCampo, etiqueta]) => { const campo = claveCampo as keyof typeof camposDomingo, id = 'domingo-' + campo; return <div key={campo}><Etiqueta obligatorio={campo === 'title' || campo === 'body' || campo === 'rows' && doble} className={styles.field}>{etiqueta}<textarea id={id} aria-label={etiqueta} value={texto[campo]} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} /></Etiqueta>{texto[campo] !== '' && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { setTexto({ ...texto, [campo]: '' }); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>; })}
      </fieldset>
      <fieldset className={styles.fieldset} disabled={exportando || cargando}><legend>Fondo patrimonial</legend><p className={styles.help}>En claro, Yeserías, Monograma mariano y Damasco se integran como textura suave sobre papel. Los demás fondos y archivos propios se dibujan solo en oscuro.</p>
        <label className={styles.check}><input type="checkbox" checked={liso} onChange={evento => setLiso(evento.target.checked)} />Fondo liso</label>
        {!liso && <><button type="button" className={styles.secondary} aria-expanded={galeria} onClick={() => setGaleria(!galeria)}>Galería de fondos</button>
          {galeria && <div className={styles.gallery}>{fondos.filter(fondo => tema === 'oscuro' || fondo.tipo !== 'foto-oscura').map(fondo => <button type="button" key={fondo.id} className={styles.modelCard} onClick={() => void cargar(fondo.ruta, fondo.nombre)}><img src={miniaturaFondo(fondo)} alt="" width={120} height={150} /><span>{fondo.nombre}</span></button>)}</div>}
          <Etiqueta className={styles.field}>Fondo propio local<input type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => { const archivo = evento.target.files?.[0]; if (archivo) void cargar(archivo, archivo.name); evento.target.value = ''; }} /></Etiqueta>
          <p className={styles.help}>{nombreFondo}. Cada formato conserva su encuadre.</p>
          {(['zoom', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom del fondo' : 'Posición vertical del fondo'}<input type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} onChange={evento => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(evento.target.value) } })} /></label>)}
          <Etiqueta className={styles.field}>Velo<select aria-label="Velo" value={nivel} onChange={evento => setNivel(evento.target.value as NivelVelo)}>{velos.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></Etiqueta></>}
      </fieldset>
<div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={(doble ? [0, 1] : [0]).map(indice => ({ pieza: { ...pieza, domingo: { pagina: indice, doble } }, fecha }))} /><div id="domingo-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{[...new Set(avisos)].map(aviso => <li key={aviso}>{aviso}</li>)}</ul>}</div>
        {error && <p role="alert" className={styles.notice}>{error}</p>}<p className={styles.help}>{fecha ? nombreDomingo(fecha, formato, pagina, doble) : 'Fecha pendiente'}</p>
        <button type="button" className={styles.primary} aria-describedby="domingo-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        {doble && <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>Descargar las dos láminas</button>}
        <p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <section id="lienzo" className={styles.preview} aria-label="Vista previa de Domingo y oración" aria-busy={resultado.clave !== clave || cargando}>
      <h2>Vista previa</h2><p className={styles.dimensions}>1080 × {alto}</p><button type="button" className={styles.secondary} aria-pressed={guias} onClick={() => setGuias(!guias)}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>
      <LienzoFoto foto={tema === 'oscuro' && !liso && !!(imagen ?? base?.assets.texture)} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${texto.eyebrow}. ${texto.title}. ${doble && pagina ? texto.rows : texto.body + '. ' + texto.reference + (doble ? '' : '. ' + texto.rows)}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
        {guias && <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${80 / 1080 * 100}%`, right: `${80 / 1080 * 100}%`, top: `${segura.top / alto * 100}%`, bottom: `${(alto - segura.bottom) / alto * 100}%` }}><span>ZONA SEGURA</span></div>}
      {guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto><p className={styles.previewNote}>Las guías no se exportan. Revisa el texto aprobado antes de publicar.</p>
    </section>
  </EspacioEdicion>;
}
