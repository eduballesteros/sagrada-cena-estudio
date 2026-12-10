import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { conLienzo } from './lienzos';
import { AvisoResolucion } from './AvisoResolucion';
import { useFichaTrabajo } from './useFichaTrabajo';
import { fondoFicha, abrirFondoFicha } from './ficha-trabajo';
import { useCargaImagen } from './useCargaImagen';
import CampoImagen from './CampoImagen';
import { SelectorFondo } from './SelectorFondo';
import { MarcoEditor, GuiaZonaSegura, VistaPreviaEditor } from './MarcoEditor';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { useImagenesLocales } from './imagenes-locales';
import Etiqueta from './Etiqueta';
import { useCambioTrabajo } from './CambioTrabajo';
/* Las imágenes locales permanecen en la memoria del navegador. */
import { LienzoFoto } from './LienzoFoto';
import { SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import { useEffect, useRef, useState } from 'react';
import { camposExterno, lugaresExterno, nombreExterno } from './evento-externo';
import { fechaConvocatoria } from './modelos';

import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

export default function ExternoEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: { base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: 'claro' | 'oscuro') => void; temaInicial?: 'claro' | 'oscuro'; abrirFoto: (archivo: File) => Promise<ImagenTrabajo> }) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'claro'), [formato, setFormato] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [texto, setTexto] = useState({ ...emptyText }), [fecha, setFecha] = useState('');
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null), [credito, setCredito] = useState('');
  const [logo, setLogo] = useState<ImagenTrabajo | null>(null), [blanco, setBlanco] = useState(false);
  const [encuadres, setEncuadres] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } });
  const [textura, setTextura] = useState<ImagenTrabajo | null>(null), [liso, setLiso] = useState(true), [galeria, setGaleria] = useState(false);
  const [nivel, setNivel] = useState<NivelVelo>('medio');
  const [error, setError] = useState(''), [estado, setEstado] = useState('Introduce entidad, fecha y lugar confirmados antes de publicar.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const { cargando, cargarImagen, cancelarCarga } = useCargaImagen(abrirFoto, setError);
  const [guias, setGuias] = useState(true), [version, setVersion] = useState(0);
  const [avisosPareja, setAvisosPareja] = useState<string[]>([]);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const canvas = useRef<HTMLCanvasElement>(null);
  useImagenesLocales([foto, textura, logo]);
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, formato, texto, fecha, foto?.src, credito, logo?.src, blanco, encuadres, textura?.src, liso, nivel, tema, cargando, emblemaParroquial]));
  const conservarEncuadreFicha = useRef(false);
  const ficha = useFichaTrabajo('evento-externo', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    texto: [texto, setTexto],
    fecha: [fecha, setFecha],
    credito: [credito, setCredito],
    blanco: [blanco, setBlanco],
    encuadres: [encuadres, setEncuadres],
    liso: [liso, setLiso],
    nivel: [nivel, setNivel],
    fondo: [fondoFicha(textura), () => {}],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')]
  }, cambio, {
    recursos: { foto, logo, textura: fondoFicha(textura) ? null : textura },
    cargando,
    restaurarRecursos: r => { setFoto(r.foto?.imagen ?? null); setLogo(r.logo?.imagen ?? null); if (r.textura) setTextura(r.textura.imagen); setVersion(v => v + 1); conservarEncuadreFicha.current = false; },
    recargar: [...(foto ? ['Fotografía del evento externo'] : []), ...(logo ? ['Logotipo colaborador'] : []), ...(textura && !fondoFicha(textura) ? ['Fondo propio'] : [])],
    preparar: async d => { const fondo = await abrirFondoFicha(d.fondo); return () => { conservarEncuadreFicha.current = true; cancelarCarga(); setFoto(null); setLogo(null); setTextura(fondo); }; },
  });
  const pieza: Composition = { template: 'M04', variant: 0, format: formato, text: texto, tema, fondoLiso: liso, nivelVelo: nivel, opacity: .88, credit: credito, ...encuadres[formato], externo: { blanco }, emblemaParroquial };
  const clave = JSON.stringify([pieza, version]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const actual = JSON.parse(clave)[0] as Composition;
        const avisos = renderComposition(canvas.current!, actual, { ...base.assets, photo: foto, colaborador: logo, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
        setResultado({ clave, avisos, cajas: avisos.cajas });
        const otroFormato = actual.format === '4-5' ? '9-16' : '4-5';
        const otra = conLienzo(auxiliar => renderComposition(auxiliar, { ...actual, format: otroFormato, ...encuadres[otroFormato] }, { ...base.assets, photo: foto, colaborador: logo, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts));
        setAvisosPareja(otra.map(item => `${otroFormato}: ${item.message}`));
      } catch { setError('No se puede dibujar el evento externo. Revisa la imagen y vuelve a intentarlo.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, textura, logo, encuadres]);
  async function cargar(fuente: File | string, fondo: boolean | 'logo' = false) {
    await cargarImagen(fuente, imagen => {
      if (fondo === 'logo') setLogo(imagen); else if (fondo) { setTextura(imagen); setLiso(false); } else { setFoto(imagen); if (!conservarEncuadreFicha.current) setEncuadres({ '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }); conservarEncuadreFicha.current = false; }
      setVersion(valor => valor + 1); setEstado('Imagen abierta solo en este navegador. Revisa el encuadre y el crédito.');
    });
  }
  const avisos = [...(!texto.title.trim() ? ['Introduce el título aprobado.'] : []), ...(!fecha ? ['Elige la fecha del acto para nombrar la descarga.'] : []), ...(texto.openingHours.trim() && !/^([01]?\d|2[0-3]):[0-5]\d(?: h)?$/.test(texto.openingHours.trim()) ? ['Escribe la hora con formato 20:00 h.'] : []), ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : [])];
  const bloqueado = !base || cargando || exportando || resultado.clave !== clave || avisos.length > 0;
  async function descargar(todas = false, jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (const formatoSalida of (todas ? ['4-5', '9-16'] as const : [formato])) {
      const destino = document.createElement('canvas');
      try {
        const problemas = renderComposition(destino, { ...pieza, format: formatoSalida, ...encuadres[formatoSalida] }, { ...base.assets, photo: foto, colaborador: logo, texture: textura ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
        if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
        const blob = await prepararPNG(destino, 'No se puede preparar el PNG.', jpg ? 'image/jpeg' : 'image/png');
        archivos.push({ blob, nombre: nombreExterno(fecha, formatoSalida) });
      } finally { liberarLienzo(destino); }
    }
      return { archivos, estado: 'PNG preparado. Comprueba las descargas del navegador.' };
    }, { escala, mensajeError: 'No se puede descargar el PNG.', limpiarPrimero: true });
  }
  return <MarcoEditor incidenciasSecciones={[...(texto.openingHours.trim() && !/^([01]?\d|2[0-3]):[0-5]\d(?: h)?$/.test(texto.openingHours.trim()) ? [{ campo: 'externo-openingHours', mensaje: 'Escribe la hora con formato 20:00 h.' }] : []), ...(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: aviso.field === 'credit' ? 'externo-credito' : 'externo-' + aviso.field, mensaje: aviso.message }))]} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="externo-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="externo">
    <section className={styles.editor} aria-label="Editor de Evento externo">
        <ControlesSecciones />
      <h1>Evento externo</h1><p className={styles.help}>Sagrada Cena · Datos y fotografías en este navegador; guarda el proyecto para conservarlos entre sesiones.</p>

      <SeccionEditor seccion="ExternoEditor-1" titulo={<>Composición</>} className={styles.fieldset}>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" key={valor} id={`externo-tema-${valor}`} className={styles.secondary} aria-pressed={tema === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <nav className={styles.slideSelector} aria-label="Láminas de Evento externo"><button type="button" className={styles.secondary} aria-current={formato === '4-5' ? 'step' : undefined} onClick={() => setFormato('4-5')}>1 · Publicación 4:5</button><button type="button" className={styles.secondary} aria-current={formato === '9-16' ? 'step' : undefined} onClick={() => setFormato('9-16')}>2 · Historia 9:16</button></nav><p className={styles.help}>Las dos láminas comparten datos, imagen y tema. Cada formato conserva su zoom y posición. Puedes guardar ambas imágenes desde el menú de compartir o descargar un ZIP.</p>
        <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
      </SeccionEditor>
      <SeccionEditor seccion="ExternoEditor-2" titulo={<>Textos compartidos</>} contenido className={styles.fieldset}>
        <Etiqueta obligatorio className={styles.field}>Fecha del acto<input type="date" max="9999-12-31" value={fecha} onChange={evento => { const siguiente = evento.target.value; setTexto(actual => ({ ...actual, details: actual.details === fechaConvocatoria(fecha) ? fechaConvocatoria(siguiente) : actual.details })); setEstado(texto.details === fechaConvocatoria(fecha) ? 'Fecha recalculada.' : 'La fecha escrita a mano se conserva; revísala con la nueva fecha del selector.'); setFecha(siguiente); }} /></Etiqueta>
        {Object.entries(camposExterno).map(([claveCampo, etiqueta]) => { const campo = claveCampo as keyof typeof camposExterno, id = 'externo-' + campo; return <div key={campo}><Etiqueta obligatorio={campo === 'title'} className={styles.field}>{etiqueta}{campo === 'body' ? <textarea id={id} value={texto[campo]} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} /> : <input id={id} list={campo === 'reference' ? 'externo-lugares' : undefined} value={texto[campo]} onBlur={() => { if (campo === 'openingHours' && /^([01]?\d|2[0-3]):[0-5]\d(?: h)?$/.test(texto[campo].trim())) setTexto({ ...texto, openingHours: texto[campo].trim().replace(/ h$/, '').padStart(5, '0') + ' h' }); }} onChange={evento => setTexto({ ...texto, [campo]: evento.target.value })} />}</Etiqueta>{texto[campo] !== (campo === 'details' ? fechaConvocatoria(fecha) : '') && <button type="button" className={styles.secondary} aria-label={'Restaurar texto del modelo: ' + etiqueta} onClick={() => { setTexto({ ...texto, [campo]: campo === 'details' ? fechaConvocatoria(fecha) : '' }); document.getElementById(id)?.focus(); }}>Restaurar texto del modelo</button>}</div>; })}
        <datalist id="externo-lugares">{lugaresExterno.map(valor => <option key={valor}>{valor}</option>)}</datalist>
        <p className={styles.help}>Los campos vacíos no se dibujan. Todos los textos admiten restauración.</p>
      </SeccionEditor>
      <SeccionEditor seccion="ExternoEditor-3" titulo={<>Imagen opcional</>} className={styles.fieldset} disabled={cargando}>
        <CampoImagen rotulo="Elegir imagen local" abrir={archivo => void cargar(archivo)} />
        <button type="button" className={styles.secondary} disabled={!foto} onClick={() => { cancelarCarga(); setFoto(null); setVersion(valor => valor + 1); }}>Retirar imagen</button>
        {(['zoom', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'}<input aria-label={campo === 'zoom' ? 'Zoom de imagen' : 'Posición vertical de imagen'} type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadres[formato][campo]} disabled={!foto} onChange={evento => setEncuadres({ ...encuadres, [formato]: { ...encuadres[formato], [campo]: Number(evento.target.value) } })} /></label>)}
        <Etiqueta className={styles.field}>Crédito fotográfico<input id="externo-credito" value={credito} onChange={evento => setCredito(evento.target.value)} /></Etiqueta>{credito && <button type="button" className={styles.secondary} aria-label="Restaurar texto del modelo: crédito fotográfico" onClick={() => { setCredito(''); document.getElementById('externo-credito')?.focus(); }}>Restaurar texto del modelo</button>}
        <p className={styles.help}>La fotografía conserva un encuadre propio por formato. El crédito se conserva al sustituirla: revísalo.</p>
      </SeccionEditor>
      <SeccionEditor seccion="ExternoEditor-4" titulo={<>Entidad colaboradora</>} className={styles.fieldset} disabled={cargando}>
        <CampoImagen rotulo="Elegir logotipo local" abrir={archivo => void cargar(archivo, 'logo')} />
        <button type="button" className={styles.secondary} disabled={!logo} onClick={() => { cancelarCarga(); setLogo(null); setVersion(valor => valor + 1); }}>Retirar logotipo</button>
        {tema === 'oscuro' && <label className={styles.check}><input type="checkbox" checked={blanco} onChange={evento => setBlanco(evento.target.checked)} />Colocar el logotipo sobre fondo blanco</label>}
        <p className={styles.help}>Un solo logotipo, hasta 280 × 84 px, con proporción natural. Comprueba su contraste; en oscuro puedes activar el fondo blanco. No se envía al servidor.</p>
      </SeccionEditor>
      <SelectorFondo disabled={cargando} elegir={fondo => void cargar(fondo.ruta, true)} abrir={archivo => void cargar(archivo, true)} tema={tema} liso={liso} cambiarLiso={setLiso} galeria={galeria} cambiarGaleria={setGaleria} nivel={nivel} cambiarNivel={setNivel} />
<div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={(["4-5", "9-16"] as const).map(format => ({ pieza: { ...pieza, format }, foto: !!foto }))} /><div id="externo-avisos" aria-live="polite">{avisos.length > 0 && <ul className={styles.validation}>{avisos.map(aviso => <li key={aviso}>{aviso}</li>)}</ul>}</div>
        {avisosPareja.length > 0 && <p className={styles.help}>La otra lámina no cabe: {avisosPareja.join(' ')}</p>}{error && <p role="alert" className={styles.notice}>{error}</p>}<p className={styles.help}>{fecha ? nombreExterno(fecha, formato) : 'Fecha pendiente'}</p>
        <button type="button" className={styles.primary} aria-describedby="externo-avisos" disabled={bloqueado} onClick={() => void descargar()}>Descargar PNG</button>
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
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-label="Vista previa de Evento externo" aria-busy={resultado.clave !== clave || cargando}>
      <LienzoFoto foto={!!foto} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(anterior => ({ ...anterior, [formato]: valor }))} className={styles.artboard}><canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${Object.keys(camposExterno).map(campo => texto[campo as keyof typeof camposExterno]).filter(Boolean).join('. ')}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />{guias && <GuiaZonaSegura formato={formato} />}{guias && <GuiaPieHistoria formato={formato} />}</LienzoFoto><p className={styles.previewNote}>Las guías no se exportan. Revisa los datos confirmados antes de publicar.</p>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
