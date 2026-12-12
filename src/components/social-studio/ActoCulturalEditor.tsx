import { useEffect, useRef, useState } from 'react';
import { actoCulturalInicial, logoCulturalInicial, nombreActoCultural, type ActoCulturalDatos } from './acto-cultural';
import type { CajaBloque } from './cajas';
import { useCambioTrabajo } from './CambioTrabajo';
import CampoImagen from './CampoImagen';
import Etiqueta from './Etiqueta';
import { SeleccionLienzo } from './EdicionLienzo';
import { LienzoFoto } from './LienzoFoto';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import { useImagenesLocales, type ImagenTrabajo } from './imagenes-locales';
import { conLienzo, liberarLienzo } from './lienzos';
import { GuiaZonaSegura, MarcoEditor, VistaPreviaEditor } from './MarcoEditor';
import { emptyText, medidasFormato, SEDE_CANONICA, type Format, type Problem } from './model';
import { fechaConvocatoria } from './modelos';
import { PanelDescarga, type OpcionesPanelDescarga } from './PanelDescarga';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { ControlesSecciones, SeccionEditor } from './SeccionEditor';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { useFondoOpcional } from './SelectorFondo';
import TextoPublicacion from './TextoPublicacion';
import { useCargaImagen } from './useCargaImagen';
import { prepararPNG, useExportarPNG } from './useExportarPNG';
import { useFichaTrabajo } from './useFichaTrabajo';
import type { NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

const encuadresIniciales = () => ({ '4-5': { zoom: 1, positionX: 50, positionY: 30 }, '9-16': { zoom: 1, positionX: 50, positionY: 30 } });
export default function ActoCulturalEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: {
  base: { assets: Assets; fonts: Fonts } | null; onBack: () => void; onRestart: (tema?: Tema) => void; temaInicial?: Tema; abrirFoto: (archivo: File) => Promise<ImagenTrabajo>;
}) {
  const [datos, setDatos] = useState(actoCulturalInicial), [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [formato, setFormato] = useState<Format>('4-5'), [pagina, setPagina] = useState(0);
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null), [logos, setLogos] = useState<(ImagenTrabajo | null)[]>([]);
  const [credito, setCredito] = useState(''), [encuadres, setEncuadres] = useState(encuadresIniciales);
  const [emblema, setEmblema] = useState<PosicionEmblemaParroquial>('ninguno');
  const [error, setError] = useState(''), [estado, setEstado] = useState('Completa los datos confirmados del acto.');
  const [guias, setGuias] = useState(true), [versionBorrador, setVersionBorrador] = useState(0);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; activos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [], activos: [] });
  const canvas = useRef<HTMLCanvasElement>(null), conservarEncuadre = useRef(false);
  const fondo = useFondoOpcional(setError, abrirFoto);
  const carga = useCargaImagen(abrirFoto, setError);
  const { exportando, exportar, altaResolucion, cambiarResolucion, progreso } = useExportarPNG(setError, setEstado);
  const cargando = carga.cargando || fondo.cargando;
  useImagenesLocales([foto, ...logos]);
  const actualizar = <K extends keyof ActoCulturalDatos>(campo: K, valor: ActoCulturalDatos[K]) => setDatos(d => ({ ...d, [campo]: valor }));
  const cambio = useCambioTrabajo(JSON.stringify([datos, tema, formato, pagina, credito, encuadres, emblema, foto?.src, logos.map(l => l?.src), fondo.clave, versionBorrador]));
  const ficha = useFichaTrabajo('acto-cultural', {
    datosActoCultural: [datos, setDatos], tema: [tema, setTema], formato: [formato, setFormato], pagina: [pagina, setPagina],
    credito: [credito, setCredito], encuadres: [encuadres, setEncuadres], emblemaParroquial: [emblema, setEmblema],
    liso: [fondo.liso, fondo.setLiso], nivel: [fondo.nivel, (v: NivelVelo) => fondo.setNivel(v ?? 'medio')], fondo: [fondo.fondoId, () => {}],
  }, cambio, {
    recursos: { foto, logo0: logos[0], logo1: logos[1], fondo: fondo.recursoPropio }, cargando,
    recargar: [...(foto ? ['Fotografía del acto'] : []), ...datos.colaboradores.map((_, i) => `Logotipo colaborador ${i + 1}`), ...(fondo.recursoPropio ? ['Fondo propio'] : [])],
    preparar: async d => { const aplicar = await fondo.prepararFicha(d.fondo); return () => { aplicar(); carga.cancelarCarga(); setFoto(null); setLogos([]); conservarEncuadre.current = true; }; },
    restaurarRecursos: r => { setFoto(r.foto?.imagen ?? null); setLogos([r.logo0?.imagen ?? null, r.logo1?.imagen ?? null]); fondo.restaurarRecurso(r.fondo); conservarEncuadre.current = false; },
  });
  const activa = datos.carrusel ? pagina : 0;
  const pieza: Composition = { template: 'M04', variant: 0, format: formato, text: emptyText, tema, fondoLiso: fondo.liso, nivelVelo: fondo.nivel, opacity: .88, credit: activa ? '' : credito, ...encuadres[formato], actoCultural: { datos, pagina: activa }, emblemaParroquial: emblema };
  const clave = JSON.stringify([pieza, foto?.src, logos.map(l => l?.src), fondo.clave]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const actual = JSON.parse(clave)[0] as Composition;
        const recursos = { ...base.assets, photo: foto, colaboradores: logos, texture: fondo.imagen ?? base.assets.texture };
        const paleta = readPalette(canvas.current!);
        const activos = renderComposition(canvas.current!, actual, recursos, paleta, base.fonts);
        const avisos = [...activos];
        if (actual.actoCultural!.datos.carrusel) avisos.push(...conLienzo(aux => renderComposition(aux, { ...actual, actoCultural: { datos: actual.actoCultural!.datos, pagina: 1 - actual.actoCultural!.pagina }, credit: activa ? credito : '' }, recursos, paleta, base.fonts)));
        setResultado({ clave, avisos, activos, cajas: activos.cajas });
      } catch { setError('No se puede dibujar el acto cultural. Revisa los recursos locales.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto, logos, fondo.imagen, activa, credito]);
  const faltanLogos = datos.colaboradores.some((_, i) => !logos[i]);
  const requeridos = !datos.titulo.trim() || !datos.fecha || faltanLogos;
  const ocupado = !base || cargando || exportando || resultado.clave !== clave || requeridos;
  async function descargar(todas: boolean, escala = 1, jpg = false) {
    if (ocupado || !base || !canvas.current || (todas ? resultado.avisos : resultado.activos).length) return;
    await exportar(async informar => {
      const archivos: { nombre: string; blob: Blob }[] = [];
      for (const i of todas && datos.carrusel ? [0, 1] : [activa]) {
        const destino = document.createElement('canvas');
        try {
          const avisos = renderComposition(destino, { ...pieza, credit: i ? '' : credito, actoCultural: { datos, pagina: i } }, { ...base.assets, photo: foto, colaboradores: logos, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
          if (avisos.length) throw new Error(avisos.map(a => a.message).join(' '));
          const nombre = nombreActoCultural(datos.fecha, formato, i, datos.carrusel);
          archivos.push({ nombre: jpg ? nombre.replace(/\.png$/, '.jpg') : nombre, blob: await prepararPNG(destino, 'No se puede preparar la imagen.', jpg ? 'image/jpeg' : 'image/png') });
          informar(archivos.length, todas && datos.carrusel ? 2 : 1);
        } finally { liberarLienzo(destino); }
      }
      return { archivos, estado: 'Listo. Imágenes preparadas en este navegador.' };
    }, { escala, mensajeError: 'No se puede descargar el acto cultural.' });
  }
  const panel: OpcionesPanelDescarga = { total: datos.carrusel ? 2 : 1, bloqueado: !!ocupado || !!resultado.activos.length, bloqueadoTodas: !!ocupado || !!resultado.avisos.length, ocupado: exportando, progreso, estado, error, altaResolucion, cambiarResolucion, descargar, resolucion: resultado.clave === clave ? resultado.activos : undefined };
  function campo(k: keyof ActoCulturalDatos, rotulo: string, multilinea = false) {
    return <Etiqueta key={k} className={styles.field} obligatorio={k === 'titulo'}>{rotulo}{multilinea ? <textarea id={`acto-cultural-${k}`} value={String(datos[k])} onChange={e => actualizar(k, e.target.value)} /> : <input id={`acto-cultural-${k}`} value={String(datos[k])} onChange={e => actualizar(k, e.target.value)} />}</Etiqueta>;
  }
  return <MarcoEditor tipo="acto-cultural" ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} descarga={<PanelDescarga {...panel} compacto />} incidenciasSecciones={resultado.avisos.map(a => ({ campo: a.field === 'credit' ? 'acto-cultural-credito' : a.field === 'title' ? 'acto-cultural-titulo' : datos.puntosVenta.length ? 'acto-cultural-venta-0-detalle' : 'acto-cultural-programa', mensaje: a.message }))}>
    <section className={styles.editor} aria-label="Editor de Concierto y acto cultural">
      <ControlesSecciones /><h1>Concierto y acto cultural</h1><p className={styles.help}>Fotografías, logotipos y trabajos permanecen en este navegador.</p>
      <SeccionEditor seccion="ActoCultural-1" titulo={<>Composición</>} resumen={`${datos.composicion} · ${formato}`} className={styles.fieldset} disabled={exportando}>
        <Etiqueta className={styles.field}>Composición<select id="acto-cultural-composicion" value={datos.composicion} onChange={e => actualizar('composicion', e.target.value as ActoCulturalDatos['composicion'])}><option value="velo">A · Velo continuo</option><option value="marco">B · Marco limpio</option><option value="cartel">C · Editorial asimétrica</option></select></Etiqueta>
        <Etiqueta className={styles.field}>Formato<select aria-label="Formato" value={formato} onChange={e => setFormato(e.target.value as Format)}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option></select></Etiqueta>
        <div className={styles.buttonRow}>{(['claro', 'oscuro'] as const).map(t => <button key={t} type="button" className={styles.secondary} aria-pressed={tema === t} onClick={() => setTema(t)}>{t === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <label className={styles.check}><input id="acto-cultural-carrusel" type="checkbox" checked={datos.carrusel} onChange={e => { actualizar('carrusel', e.target.checked); setPagina(0); }} />Carrusel de dos láminas (01 | 02)</label>
        {datos.carrusel && <nav className={styles.slideSelector} aria-label="Láminas del acto cultural">{['Portada', 'Entradas y programa'].map((t, i) => <button key={t} type="button" className={styles.secondary} aria-current={activa === i ? 'step' : undefined} onClick={() => setPagina(i)}>0{i + 1} · {t}</button>)}</nav>}
        <SelectorEmblemaParroquial valor={emblema} onChange={setEmblema} />
        <label className={styles.check}><input type="checkbox" checked={datos.vincularEmblema} onChange={e => actualizar('vincularEmblema', e.target.checked)} />Mostrar emblema junto al fin benéfico</label>
      </SeccionEditor>
      <SeccionEditor seccion="ActoCultural-2" titulo={<>Acto y cita</>} resumen={datos.titulo || 'Sin titular'} contenido className={styles.fieldset} disabled={exportando}>
        {campo('ciclo', 'Ciclo')}{campo('titulo', 'Título del acto')}{campo('interpretes', 'Intérpretes')}{campo('director', 'Director, presentador o moderador')}
        <Etiqueta obligatorio className={styles.field}>Fecha<input id="acto-cultural-fecha" type="date" max="9999-12-31" value={datos.fecha} onChange={e => setDatos(d => ({ ...d, fecha: e.target.value, fechaTexto: !d.fechaTexto || d.fechaTexto === fechaConvocatoria(d.fecha) ? fechaConvocatoria(e.target.value) : d.fechaTexto }))} /></Etiqueta>
        {campo('fechaTexto', 'Fecha (texto)')}{campo('hora', 'Hora o pases')}{campo('lugar', 'Lugar')}
        <button type="button" className={styles.secondary} onClick={() => actualizar('lugar', SEDE_CANONICA)}>Usar sede canónica</button>
        <label className={styles.check}><input type="checkbox" checked={datos.omitirSede} onChange={e => actualizar('omitirSede', e.target.checked)} />Omitir Los Terceros en el cuerpo si ya figura en la firma</label>
        {campo('programa', 'Programa o repertorio (lámina 2 y publicación)', true)}
      </SeccionEditor>
      <SeccionEditor seccion="ActoCultural-3" titulo={<>Entradas y colaboración</>} resumen={`${datos.puntosVenta.length} puntos de venta`} contenido className={styles.fieldset} disabled={exportando}>
        {campo('donativoEtiqueta', 'Etiqueta del donativo o entrada')}{campo('donativo', 'Donativo o importe')}{campo('beneficio', 'A beneficio de')}
        {datos.puntosVenta.map((p, i) => <div key={p.id}>
          <Etiqueta className={styles.field}>Etiqueta del punto {i + 1}<input id={`acto-cultural-venta-${i}-titulo`} value={p.titulo} onChange={e => actualizar('puntosVenta', datos.puntosVenta.map(v => v.id === p.id ? { ...v, titulo: e.target.value } : v))} /></Etiqueta>
          <Etiqueta className={styles.field}>Detalle del punto {i + 1}<textarea id={`acto-cultural-venta-${i}-detalle`} value={p.detalle} onChange={e => actualizar('puntosVenta', datos.puntosVenta.map(v => v.id === p.id ? { ...v, detalle: e.target.value } : v))} /></Etiqueta>
          <div className={styles.buttonRow}><button type="button" className={styles.secondary} disabled={!i} onClick={() => { const lista = [...datos.puntosVenta]; [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]]; actualizar('puntosVenta', lista); }}>Subir punto {i + 1}</button><button type="button" className={styles.secondary} disabled={i === datos.puntosVenta.length - 1} onClick={() => { const lista = [...datos.puntosVenta]; [lista[i + 1], lista[i]] = [lista[i], lista[i + 1]]; actualizar('puntosVenta', lista); }}>Bajar punto {i + 1}</button><button type="button" className={styles.secondary} onClick={() => actualizar('puntosVenta', datos.puntosVenta.filter(v => v.id !== p.id))}>Quitar punto {i + 1}</button></div>
        </div>)}
        <button type="button" className={styles.secondary} disabled={datos.puntosVenta.length >= 4} onClick={() => actualizar('puntosVenta', [...datos.puntosVenta, { id: crypto.randomUUID(), titulo: '', detalle: '' }])}>Añadir punto de venta</button>
        {campo('filaCeroEtiqueta', 'Etiqueta de Fila cero')}{campo('filaCero', 'Fila cero / Bizum')}
      </SeccionEditor>
      <SeccionEditor seccion="ActoCultural-4" titulo={<>Fotografía</>} resumen={foto ? 'Foto local' : 'Sin fotografía'} className={styles.fieldset} disabled={cargando || exportando}>
        <CampoImagen rotulo="Elegir fotografía local" abrir={archivo => void carga.cargarImagen(archivo, img => { setFoto(img); if (!conservarEncuadre.current) setEncuadres(encuadresIniciales()); conservarEncuadre.current = false; })} />
        <button type="button" className={styles.secondary} onClick={() => { carga.cancelarCarga(); setFoto(null); }}>Retirar fotografía</button>
        <Etiqueta className={styles.field}>Modo de fotografía<select id="acto-cultural-modoFoto" value={datos.modoFoto} onChange={e => actualizar('modoFoto', e.target.value as 'entera' | 'cubrir')}><option value="entera">Entera · proporción natural, sin recortar caras</option><option value="cubrir">Cubrir · encuadre manual</option></select></Etiqueta>
        {(['zoom', 'positionX', 'positionY'] as const).map(k => <Etiqueta key={k} className={styles.field}>{k === 'zoom' ? 'Zoom' : k === 'positionX' ? 'Posición horizontal' : 'Posición vertical'}<input type="range" min={k === 'zoom' ? 1 : 0} max={k === 'zoom' ? 3 : 100} step={k === 'zoom' ? .01 : 1} value={encuadres[formato][k]} disabled={datos.modoFoto === 'entera'} onChange={e => setEncuadres(v => ({ ...v, [formato]: { ...v[formato], [k]: Number(e.target.value) } }))} /></Etiqueta>)}
        {foto && foto.naturalWidth < 900 && <p className={styles.help}>Foto de resolución media ({foto.naturalWidth} px): la composición C o el modo Entera evitan pérdida de nitidez.</p>}
        <Etiqueta className={styles.field}>Crédito fotográfico<input id="acto-cultural-credito" value={credito} onChange={e => setCredito(e.target.value)} /></Etiqueta><p className={styles.help}>Dejar vacío si es foto cedida sin autor.</p>
      </SeccionEditor>
      <SeccionEditor seccion="ActoCultural-5" titulo={<>Logotipos colaboradores</>} resumen={`${datos.colaboradores.length} de 2`} className={styles.fieldset} disabled={cargando || exportando}>
        <p className={styles.help}>Solicita PNG transparente. Si tiene fondo blanco, elige Placa blanca en oscuro para integrar el archivo en una superficie uniforme.</p>
        {datos.colaboradores.map((logo, i) => <div key={i}>
          <CampoImagen rotulo={`Elegir logotipo ${i + 1}`} abrir={archivo => void carga.cargarImagen(archivo, img => setLogos(prev => { const copia = [...prev]; copia[i] = img; return copia; }))} />
          <Etiqueta className={styles.field}>Entidad o mención {i + 1}<input id={`acto-cultural-colaborador-${i}-etiqueta`} value={logo.etiqueta} onChange={e => actualizar('colaboradores', datos.colaboradores.map((l, n) => n === i ? { ...l, etiqueta: e.target.value } : l))} /></Etiqueta>
          <Etiqueta className={styles.field}>Tratamiento en oscuro<select aria-label={`Placa del logotipo ${i + 1}`} value={logo.placaOscuro} onChange={e => actualizar('colaboradores', datos.colaboradores.map((l, n) => n === i ? { ...l, placaOscuro: e.target.value as typeof l.placaOscuro } : l))}><option value="ninguna">Transparente / claro · sin placa</option><option value="blanca">Placa blanca · archivo con fondo blanco</option><option value="papel">Placa papel · transparente oscuro</option></select></Etiqueta>
          <label className={styles.check}><input type="checkbox" checked={logo.multiplicarClaro} onChange={e => actualizar('colaboradores', datos.colaboradores.map((l, n) => n === i ? { ...l, multiplicarClaro: e.target.checked } : l))} />Integrar sobre papel (multiply)</label>
          <button type="button" className={styles.secondary} onClick={() => { actualizar('colaboradores', datos.colaboradores.filter((_, n) => n !== i)); setLogos(prev => prev.filter((_, n) => n !== i)); }}>Retirar colaborador {i + 1}</button>
        </div>)}
        <button type="button" className={styles.secondary} disabled={datos.colaboradores.length >= 2} onClick={() => actualizar('colaboradores', [...datos.colaboradores, logoCulturalInicial()])}>Añadir colaborador</button>
      </SeccionEditor>
      {fondo.control(tema, exportando)}
      <TextoPublicacion onEditar={() => setVersionBorrador(v => v + 1)} laminas={(datos.carrusel ? [0, 1] : [0]).map(i => ({ pieza: { ...pieza, actoCultural: { datos, pagina: i }, credit: i ? '' : credito }, fecha: datos.fecha, foto: !i && !!foto }))} />
      <div id="acto-cultural-avisos" aria-live="polite">{requeridos && <p className={styles.notice}>Completa el título y la fecha; carga cada logotipo añadido o retira su colaborador.</p>}{resultado.clave === clave && resultado.avisos.length > 0 && <><ul className={styles.validation}>{[...new Set(resultado.avisos.map(a => a.message))].map(m => <li key={m}>{m}</li>)}</ul>{!datos.carrusel && <button type="button" className={styles.secondary} onClick={() => actualizar('carrusel', true)}>Pasar a carrusel (01 | 02)</button>}</>}</div>
      <PanelDescarga {...panel} /><button type="button" className={styles.secondary} disabled={panel.bloqueado} onClick={() => void descargar(false, 1, true)}>Descargar esta lámina en JPG</button>{error && <p role="alert">{error}</p>}
    </section>
    <VistaPreviaEditor formato={formato} guias={guias} alternarGuias={() => setGuias(!guias)} aria-label="Vista previa de acto cultural" aria-busy={resultado.clave !== clave || cargando}>
      <LienzoFoto foto={!!foto && !activa && datos.modoFoto === 'cubrir'} encuadre={encuadres[formato]} cambiar={valor => setEncuadres(v => ({ ...v, [formato]: valor }))} className={styles.artboard}>
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label={`${datos.titulo}. ${datos.interpretes}. Sagrada Cena.`} /><SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />{guias && <><GuiaZonaSegura formato={formato} /><GuiaPieHistoria formato={formato} /></>}
      </LienzoFoto>
    </VistaPreviaEditor>
  </MarcoEditor>;
}
