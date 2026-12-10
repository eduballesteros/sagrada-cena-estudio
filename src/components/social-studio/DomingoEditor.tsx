import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { conLienzo } from './lienzos';
import { AvisoResolucion } from './AvisoResolucion';
import { useFichaTrabajo } from './useFichaTrabajo';
import { fondoFicha, abrirFondoFicha } from './ficha-trabajo';
import { useCargaImagen } from './useCargaImagen';
import { SelectorFondo } from './SelectorFondo';
import { MarcoEditor, GuiaZonaSegura, VistaPreviaEditor } from './MarcoEditor';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { useImagenesLocales } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
/* Las miniaturas locales del catálogo se muestran sin transformación ni subida. */
import { LienzoFoto } from './LienzoFoto';
import { useFiligrana } from './SelectorFiligrana';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { camposDomingo, nombreDomingo, tiemposLiturgicos } from './domingo-oracion';
import { tipoFondo } from './fondos';
import { fechaLocal } from './modelos';
import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { parametrosVelo, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

export default function DomingoEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [texto, setTexto] = useState({ ...emptyText });
  const [fecha, setFecha] = useState('');
  const [doble, setDoble] = useState(false), [pagina, setPagina] = useState(0);
  const [liso, setLiso] = useState(true), [galeria, setGaleria] = useState(false);
  const [imagen, setImagen] = useState<ImagenTrabajo | null>(null);
  const [nombreFondo, setNombreFondo] = useState('Capilla Sacramental de Los Terceros');
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [encuadres, setEncuadres] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } });
  const [error, setError] = useState(''), [estado, setEstado] = useState('Introduce la cita, la oración aprobada y la fecha.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const { cargando, cargarImagen, cancelarCarga } = useCargaImagen(abrirFoto, setError);
  const [guias, setGuias] = useState(true);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const canvas = useRef<HTMLCanvasElement>(null);
  useImagenesLocales([imagen]);
  const filigrana = useFiligrana(base?.assets.crest, abrirFoto, !liso && (tema === 'oscuro' || tipoFondo((imagen ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura'));
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, formato, texto, fecha, doble, liso, imagen?.src, nombreFondo, nivel, encuadres, tema, cargando, filigrana.clave, emblemaParroquial]));
  const conservarEncuadreFicha = useRef(false);
  const ficha = useFichaTrabajo('domingo-oracion', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    texto: [texto, setTexto],
    fecha: [fecha, setFecha],
    doble: [doble, setDoble],
    pagina: [pagina, setPagina],
    liso: [liso, setLiso],
    nombreFondo: [nombreFondo, setNombreFondo],
    nivel: [nivel, setNivel],
    encuadres: [encuadres, setEncuadres],
    fondo: [fondoFicha(imagen), () => {}],
    simbolo: [filigrana.opcion, () => {}],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')]
  }, cambio, {
    recursos: { fondo: fondoFicha(imagen) ? null : imagen, filigrana: filigrana.propio },
    cargando: cargando || filigrana.cargando,
    restaurarRecursos: r => { if (r.fondo) setImagen(r.fondo.imagen); filigrana.recuperarPropio(r.filigrana?.imagen ?? null); conservarEncuadreFicha.current = false; },
    recargar: [...(imagen && !fondoFicha(imagen) ? ['Fondo propio de Domingo y oración'] : []), ...(filigrana.opcion === 'propio' ? ['Símbolo de filigrana'] : [])],
    preparar: async d => { const fondo = await abrirFondoFicha(d.fondo); return () => { conservarEncuadreFicha.current = true; cancelarCarga(); setImagen(fondo); filigrana.restaurar(d.simbolo); }; },
  });
  const pieza: Composition = { template: 'M05', variant: tema === 'claro' ? 1 : 0, format: formato, text: texto, tema, fondoLiso: liso, nivelVelo: nivel, opacity: parametrosVelo(nivel).foto, credit: '', ...encuadres[formato], domingo: { pagina, doble }, filigrana: filigrana.activa, emblemaParroquial };
  const clave = JSON.stringify([pieza, nombreFondo]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const actual = JSON.parse(clave)[0] as Composition;
      const recursos = { ...base.assets, filigrana: filigrana.imagen, texture: imagen ?? base.assets.texture };
      const paleta = readPalette(canvas.current!);
      const avisos = renderComposition(canvas.current!, actual, recursos, paleta, base.fonts);
      if (actual.domingo!.doble) avisos.push(...conLienzo(auxiliar => renderComposition(auxiliar, { ...actual, domingo: { doble: true, pagina: 1 - actual.domingo!.pagina } }, recursos, paleta, base.fonts)));
      if (actual.format === '9-16' && !actual.domingo!.doble && avisos.length && actual.text.rows.trim()) { setDoble(true); setPagina(0); setEstado('El texto largo se ha repartido en dos historias consecutivas: cita y oración. Revisa ambas antes de descargar.'); }
      setResultado({ clave, avisos, cajas: avisos.cajas });
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, imagen, filigrana.imagen]);
  async function cargar(fuente: File | string, nombre: string) {
    await cargarImagen(fuente, imagen => {
      setImagen(imagen); if (!conservarEncuadreFicha.current) setEncuadres({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }); conservarEncuadreFicha.current = false; setNombreFondo(nombre); setLiso(false); setEstado('Fondo abierto en este navegador. Revisa el encuadre de cada formato.');
    });
  }
  const avisos = [
    ...(!texto.title.trim() ? ['Escribe el domingo o fiesta.'] : []),
    ...(!texto.body.trim() ? ['Introduce el texto de la cita bíblica aprobada.'] : []),
    ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []),
    ...(doble && !texto.rows.trim() ? ['La segunda lámina necesita una oración.'] : []),
    ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : []),
  ];
  const bloqueado = !base || cargando || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false, jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (let indice = 0; indice < (doble ? 2 : 1); indice++) {
        const destino = document.createElement('canvas');
        try {
          const problemas = renderComposition(destino, { ...pieza, domingo: { doble, pagina: indice } }, { ...base.assets, filigrana: filigrana.imagen, texture: imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
          if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
          if (!todas && indice !== pagina) continue;
          const blob = await prepararPNG(destino, 'No se ha podido preparar el PNG.', jpg ? 'image/jpeg' : 'image/png');
          archivos.push({ blob, nombre: nombreDomingo(fecha, formato, indice, doble) });
        } finally { liberarLienzo(destino); }
      }
      return { archivos, estado: `${archivos.length} PNG preparados. Comprueba las descargas del navegador.` };
    }, { escala, mensajeError: 'No se ha podido descargar.' });
  }
  return <MarcoEditor incidenciasSecciones={(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: aviso.field === 'credit' ? 'domingo-credito' : 'domingo-' + aviso.field, mensaje: aviso.message }))} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="domingo-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="domingo">
    <section className={styles.editor} aria-label="Editor de Domingo y oración">
        <ControlesSecciones />
      <h1>Domingo y oración</h1><p className={styles.help}>Sagrada Cena · Textos y fotografías conservados en este navegador; guarda el proyecto para conservarlos entre sesiones.</p>

      <SeccionEditor seccion="DomingoEditor-1" titulo={<>Composición</>} className={styles.fieldset} disabled={exportando}>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" key={valor} id={`domingo-tema-${valor}`} className={styles.secondary} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <Etiqueta className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={evento => setFormato(evento.target.value as Format)}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Reparto<select aria-label="Reparto" value={doble ? 'dos' : 'una'} onChange={evento => { setDoble(evento.target.value === 'dos'); setPagina(0); }}><option value="una">Una lámina</option><option value="dos">{formato === '9-16' ? 'Dos historias seguidas (cita y oración)' : 'Carrusel de dos láminas (cita y oración)'}</option></select></Etiqueta>
        {doble && <nav className={styles.slideSelector} aria-label="Láminas">{['Cita', 'Oración'].map((nombre, i) => <button type="button" key={nombre} className={styles.secondary} aria-current={pagina === i ? 'step' : undefined} onClick={() => setPagina(i)}>{i + 1} · {nombre}</button>)}</nav>}
        <p className={styles.help}>Navidad y Pascua pueden usar papel en Claro. Los demás tiempos conservan la paleta corporativa y el filete oro; no se añaden colores litúrgicos.</p>
        <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
      </SeccionEditor>
      {filigrana.control}
      <SeccionEditor seccion="DomingoEditor-2" titulo={<>Textos</>} contenido className={styles.fieldset} disabled={exportando}>
        <Etiqueta obligatorio className={styles.field}>Fecha de la pieza<input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} /></Etiqueta>
        <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>Usar la fecha de hoy</button>
        <Etiqueta className={styles.field}>Tiempo litúrgico sugerido<select value={tiemposLiturgicos.includes(texto.eyebrow) ? texto.eyebrow : ''} onChange={evento => setTexto({ ...texto, eyebrow: evento.target.value })}><option value="" disabled>Texto personalizado</option>{tiemposLiturgicos.map(valor => <option key={valor}>{valor}</option>)}</select></Etiqueta>
        {Object.entries(camposDomingo).map(([claveCampo, etiqueta]) => { const campo = claveCampo as keyof typeof camposDomingo, id = 'domingo-' + campo; return <div key={campo}><Etiqueta obligatorio={campo === 'title' || campo === 'body' || campo === 'rows' && doble} className={styles.field}>{etiqueta}<textarea id={id} aria-label={etiqueta} value={texto[campo]} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} /></Etiqueta>{texto[campo] !== '' && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { setTexto({ ...texto, [campo]: '' }); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>; })}
      </SeccionEditor>
      <SelectorFondo disabled={exportando || cargando} elegir={fondo => void cargar(fondo.ruta, fondo.nombre)} abrir={archivo => void cargar(archivo, archivo.name)} tema={tema} liso={liso} cambiarLiso={setLiso} galeria={galeria} cambiarGaleria={setGaleria} nivel={nivel} cambiarNivel={setNivel}>
          <p className={styles.help}>{nombreFondo}. Cada formato conserva su encuadre.</p>
          {(['zoom', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom del fondo' : 'Posición vertical del fondo'}<input type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} onChange={evento => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(evento.target.value) } })} /></label>)}
      </SelectorFondo>
<div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={(doble ? [0, 1] : [0]).map(indice => ({ pieza: { ...pieza, domingo: { pagina: indice, doble } }, fecha }))} /><div id="domingo-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{[...new Set(avisos)].map(aviso => <li key={aviso}>{aviso}</li>)}</ul>}</div>
        {error && <p role="alert" className={styles.notice}>{error}</p>}<p className={styles.help}>{fecha ? nombreDomingo(fecha, formato, pagina, doble) : 'Fecha pendiente'}</p>
        <button type="button" className={styles.primary} aria-describedby="domingo-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
        <AvisoResolucion resultado={resultado.clave === clave ? resultado.avisos : undefined} />
        <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, true)}>Descargar JPG (calidad máxima, con compresión)</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, false, 2)}>Descargar en alta resolución (2×)</button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado.avisos : undefined} />
        <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
        {doble && <><button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>Descargar las dos láminas</button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false, 2)}>Carrusel completo en alta resolución</button></>}
        <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
        <p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-label="Vista previa de Domingo y oración" aria-busy={resultado.clave !== clave || cargando}>
      <LienzoFoto foto={tema === 'oscuro' && !liso && !!(imagen ?? base?.assets.texture)} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${texto.eyebrow}. ${texto.title}. ${doble && pagina ? texto.rows : texto.body + '. ' + texto.reference + (doble ? '' : '. ' + texto.rows)}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
        {guias && <GuiaZonaSegura formato={formato} />}
      {guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto><p className={styles.previewNote}>Las guías no se exportan. Revisa el texto aprobado antes de publicar.</p>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
