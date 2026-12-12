import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import type { NivelVelo } from './velos';
import { useEffect, useRef, useState } from 'react';
import CampoImagen from './CampoImagen';
import { useCambioTrabajo } from './CambioTrabajo';
import type { EncuadreFoto } from './encuadre';
import Etiqueta from './Etiqueta';
import { useImagenesLocales, type ImagenTrabajo } from './imagenes-locales';
import { liberarLienzo } from './lienzos';
import { LienzoFoto } from './LienzoFoto';
import { MarcoEditor } from './MarcoEditor';
import { composicionesMiniatura, type dibujarMiniaturaYoutube, type ComposicionMiniatura, type DistintivoMiniatura } from './miniatura-youtube';
import { emptyText } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { ControlesSecciones, SeccionEditor } from './SeccionEditor';
import { useCargaImagen } from './useCargaImagen';
import { useExportarPNG } from './useExportarPNG';
import { useFichaTrabajo } from './useFichaTrabajo';
import { ControlVeloYoutube, DescargaYoutube, GuiasYoutube, medidasYoutube, prepararImagenYoutube, superaLimiteYoutube } from './youtube';
import styles from './SocialStudio.module.css';
import RevisionIdentidad from './RevisionIdentidad';

export default function MiniaturaYoutubeEditor({ base, onBack, onRestart, temaInicial, abrirFoto }: {
  base: { assets: Assets; fonts: Fonts } | null; onBack: () => void;
  onRestart: (tema?: Tema) => void; temaInicial?: Tema; abrirFoto: (archivo: File) => Promise<ImagenTrabajo>;
}) {
  const [veloBurdeosYoutube, setVeloBurdeosYoutube] = useState(false);
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [nivelVelo, setNivelVelo] = useState<NivelVelo>('medio');
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [composicionMiniatura, setComposicion] = useState<ComposicionMiniatura>('sangre');
  const [antetitulo, setAntetitulo] = useState('');
  const [titulo, setTitulo] = useState('');
  const [subtitulo, setSubtitulo] = useState('');
  const [distintivo, setDistintivo] = useState<DistintivoMiniatura>('');
  const [credito, setCredito] = useState('');
  const [encuadreYoutube, setEncuadre] = useState<EncuadreFoto>({ zoom: 1, positionX: 50, positionY: 50 });
  const [foto, setFoto] = useState<ImagenTrabajo | null>(null);
  const [guias, setGuias] = useState(true);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Revisa el título y el encuadre antes de descargar.');
  const [grande, setGrande] = useState('');
  const [resultado, setResultado] = useState<{ clave: string; dibujo?: ReturnType<typeof dibujarMiniaturaYoutube> }>({ clave: '' });
  const canvas = useRef<HTMLCanvasElement>(null);
  const miniatura = useRef<HTMLCanvasElement>(null);
  const { cargando, cargarImagen } = useCargaImagen(abrirFoto, setError);
  useImagenesLocales([foto]);
  const { exportar, exportando, progreso } = useExportarPNG(setError, setEstado);
  const cambio = useCambioTrabajo(JSON.stringify([veloBurdeosYoutube, nivelVelo, emblemaParroquial, tema, composicionMiniatura, antetitulo, titulo, subtitulo, distintivo, credito, encuadreYoutube, foto?.src, cargando]));
  const ficha = useFichaTrabajo('miniatura-youtube', {
    tema: [tema, setTema], composicionMiniatura: [composicionMiniatura, setComposicion],
    antetitulo: [antetitulo, setAntetitulo], titulo: [titulo, setTitulo], subtitulo: [subtitulo, setSubtitulo],
    distintivo: [distintivo, setDistintivo], credito: [credito, setCredito], encuadreYoutube: [encuadreYoutube, setEncuadre],
    veloBurdeosYoutube: [veloBurdeosYoutube, valor => setVeloBurdeosYoutube(valor ?? false)],
    nivelVelo: [nivelVelo, valor => setNivelVelo(valor ?? 'medio')],
    emblemaParroquial: [emblemaParroquial, valor => setEmblemaParroquial(valor ?? 'ninguno')],
  }, cambio, {
    recursos: { foto }, cargando, recargar: foto ? ['Fotografía local'] : [],
    restaurarRecursos: recursos => setFoto(recursos.foto?.imagen ?? null),
  });
  const pieza: Composition = {
    template: 'M01', variant: 0, format: '4-5', tema, veloBurdeosYoutube, nivelVelo, emblemaParroquial,
    text: { ...emptyText, eyebrow: antetitulo, title: titulo, reference: subtitulo },
    ...encuadreYoutube, opacity: .88, credit: credito,
    miniaturaYoutube: { composicion: composicionMiniatura, distintivo, fotoCompleta: encuadreYoutube.fotoCompleta },
  };
  const clave = JSON.stringify([pieza, foto?.src]);
  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const actual = JSON.parse(clave)[0] as Composition;
      const dibujo = renderComposition(canvas.current!, actual, { ...base.assets, photo: foto }, readPalette(canvas.current!), base.fonts) as ReturnType<typeof dibujarMiniaturaYoutube>;
      if (miniatura.current) {
        const ctx = miniatura.current.getContext('2d');
        if (ctx) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(canvas.current!, 0, 0, 168, 94); }
      }
      setResultado({ clave, dibujo });
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, foto]);
  const listo = resultado.clave === clave;
  const avisos = [
    ...(!titulo.trim() ? ['Escribe el título corto.'] : []),
    ...(composicionMiniatura !== 'heraldica' && !foto ? ['Elige una fotografía local.'] : []),
    ...(listo ? resultado.dibujo?.map(a => a.message) ?? [] : []),
  ];
  const lineasTitulo = listo ? resultado.dibujo?.lineasTitulo ?? 0 : 0;
  const consejo = titulo.trim().split(/\s+/).filter(Boolean).length > 8 || titulo.split('\n').length > 3 || lineasTitulo > 3;
  const bloqueado = !base || !listo || cargando || exportando || avisos.length > 0;
  async function descargar(jpg: boolean) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async informar => {
      const destino = document.createElement('canvas');
      try {
        const problemas = renderComposition(destino, pieza, { ...base.assets, photo: foto }, readPalette(canvas.current!), base.fonts);
        if (problemas.length) throw new Error(problemas.map(a => a.message).join(' '));
        const blob = await prepararImagenYoutube(destino, jpg);
        if (superaLimiteYoutube(blob)) setGrande(clave);
        informar(1, 1);
        return { archivos: [{ blob, nombre: `miniatura-youtube-${composicionMiniatura}-${tema}-16-9.${jpg ? 'jpg' : 'png'}` }], estado: 'Imagen de 1280 × 720 px preparada. Las guías no se exportan.' };
      } finally { liberarLienzo(destino); }
    }, { escala: 1, mensajeError: 'No se ha podido descargar la miniatura de YouTube.', detalleError: true });
  }
  const descarga = <DescargaYoutube bloqueado={bloqueado} ocupado={exportando} progreso={progreso} grande={grande === clave} descargar={jpg => void descargar(jpg)} />;
  return <MarcoEditor tipo="miniatura-youtube" ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} descarga={descarga}>
    <section className={styles.editor} aria-label="Editor de Miniatura de YouTube">
      <ControlesSecciones />
      <h1>Miniatura de YouTube</h1>
      <p className={styles.help}>Vídeos de procesiones, patrimonio y actos de la Sagrada Cena. Solo 16:9 · 1280 × 720 px.</p>
      <SeccionEditor seccion="miniatura-composicion" contenido titulo="Composición" resumen={`${tema} · 16:9`} className={styles.fieldset} disabled={exportando}>
        <Etiqueta className={styles.field}>Composición<select aria-label="Composición" value={composicionMiniatura} onChange={e => setComposicion(e.target.value as ComposicionMiniatura)}>{composicionesMiniatura.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Etiqueta>
        <div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(t => <button key={t} type="button" className={styles.secondary} aria-pressed={tema === t} onClick={() => setTema(t)}>{t === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>
        <SelectorEmblemaParroquial youtube valor={emblemaParroquial} onChange={setEmblemaParroquial} />
        {composicionMiniatura !== 'heraldica' && <ControlVeloYoutube soloNivel={composicionMiniatura === 'sangre'} activo={veloBurdeosYoutube} cambiar={setVeloBurdeosYoutube} nivel={nivelVelo} cambiarNivel={setNivelVelo} />}
      </SeccionEditor>
      <SeccionEditor seccion="miniatura-textos" titulo="Textos" resumen={titulo || 'Sin título'} contenido className={styles.fieldset} disabled={exportando}>
        <Etiqueta className={styles.field}>Antetítulo breve (opcional)<input id="miniatura-youtube-eyebrow" value={antetitulo} maxLength={65} onChange={e => setAntetitulo(e.target.value)} /></Etiqueta>
        <Etiqueta obligatorio className={styles.field}>Título corto<textarea id="miniatura-youtube-title" rows={3} value={titulo} maxLength={160} onChange={e => setTitulo(e.target.value)} aria-describedby="miniatura-consejo" /></Etiqueta>
        <p id="miniatura-consejo" className={styles.help}>Se recomiendan entre 3 y 6 palabras.</p>
        {consejo && <p role="status" className={styles.notice}>El título supera 8 palabras o 3 líneas. Considera acortarlo para que se lea mejor en el móvil.</p>}
        <Etiqueta className={styles.field}>Subtítulo de una línea (opcional)<input id="miniatura-youtube-reference" value={subtitulo} maxLength={180} onChange={e => setSubtitulo(e.target.value)} /></Etiqueta>
        <Etiqueta className={styles.field}>Distintivo<select value={distintivo} onChange={e => setDistintivo(e.target.value as DistintivoMiniatura)}><option value="">Ninguno</option>{(['4K', 'Estreno', 'Resumen'] as const).map(d => <option key={d}>{d}</option>)}</select></Etiqueta>
      </SeccionEditor>
      <SeccionEditor seccion="miniatura-foto" titulo="Fotografía y encuadre" resumen={foto ? 'Foto local' : 'Sin fotografía'} contenido className={styles.fieldset} disabled={exportando}>
        {composicionMiniatura === 'heraldica' ? <p className={styles.help}>Esta composición utiliza el escudo oficial. La fotografía y su encuadre se conservan para las otras composiciones.</p> : <>
          {composicionMiniatura === 'banda' && <><label className={styles.check}><input type="checkbox" checked={!!encuadreYoutube.fotoCompleta} onChange={e => setEncuadre(v => ({ ...v, fotoCompleta: e.target.checked }))} />Foto completa</label>{encuadreYoutube.fotoCompleta && <p className={styles.help}>La foto se centra entera. Zoom y posición quedan desactivados; se conserva el encuadre anterior.</p>}</>}
          <CampoImagen rotulo="Elegir fotografía" abrir={archivo => void cargarImagen(archivo, setFoto)} disabled={cargando} />
          <Etiqueta className={styles.field}>Crédito fotográfico (opcional)<input value={credito} onChange={e => setCredito(e.target.value)} /></Etiqueta>
        </>}
      </SeccionEditor>
      <div className={styles.export}>
        <RevisionIdentidad />
        {avisos.length > 0 && <ul className={styles.validation}>{avisos.map(a => <li key={a}>{a}</li>)}</ul>}
        {error && <p role="alert" className={styles.notice}>{error}</p>}
        {descarga}<p role="status" className={styles.status}>{estado}</p>
      </div>
    </section>
    <section id="lienzo" className={styles.preview} aria-label="Vista previa de Miniatura de YouTube" aria-busy={!listo}>
      <h2>Vista previa</h2><p className={styles.dimensions}>1280 × 720 PX · 16:9</p>
      <button type="button" className={styles.secondary} aria-pressed={guias} onClick={() => setGuias(!guias)}>{guias ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>
      <LienzoFoto className={styles.artboard} style={{ aspectRatio: '1280 / 720' }} foto={!!foto && composicionMiniatura !== 'heraldica' && !(composicionMiniatura === 'banda' && encuadreYoutube.fotoCompleta)} encuadre={encuadreYoutube} cambiar={v => setEncuadre(anterior => ({ ...anterior, ...v }))}>
        <canvas ref={canvas} width={medidasYoutube.ancho} height={medidasYoutube.alto} className={styles.canvas} role="img" aria-label={`${antetitulo}. ${titulo}. ${subtitulo}. Sagrada Cena · Sevilla`} />
        {guias && <GuiasYoutube />}
      </LienzoFoto>
      <p className={styles.previewNote}>Las guías no se exportan.</p>
      <figure className={styles.miniaturaYoutube}><figcaption>Lectura en móvil · 168 × 94 px</figcaption><canvas ref={miniatura} width={168} height={94} role="img" aria-label="Miniatura a tamaño móvil" /></figure>
    </section>
  </MarcoEditor>;
}
