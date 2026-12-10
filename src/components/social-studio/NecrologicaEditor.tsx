import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { useEffect, useRef, useState } from 'react';
import { AvisoResolucion } from './AvisoResolucion';
import type { CajaBloque } from './cajas';
import { useCambioTrabajo } from './CambioTrabajo';
import { SeleccionLienzo } from './EdicionLienzo';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import Etiqueta from './Etiqueta';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { GuiaZonaSegura, MarcoEditor, VistaPreviaEditor } from './MarcoEditor';
import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { fechaLocal } from './modelos';
import {
  antetitulosNecrologica,
  jaculatoriaSugeridaNecrologica,
  necrologicaInicial,
  nombreNecrologica,
  textoSugeridoNecrologica,
  type NecrologicaDatos,
} from './necrologica';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import { useFondoOpcional } from './SelectorFondo';
import type { NivelVelo } from './velos';
import styles from './SocialStudio.module.css';
import TextoPublicacion from './TextoPublicacion';
import { prepararPNG, useExportarPNG } from './useExportarPNG';
import { useFichaTrabajo } from './useFichaTrabajo';

export default function NecrologicaEditor({
  base,
  onBack,
  onRestart,
  temaInicial,
}: {
  base: { assets: Assets; fonts: Fonts } | null;
  onBack: () => void;
  onRestart: (tema?: 'claro' | 'oscuro') => void;
  temaInicial?: 'claro' | 'oscuro';
  abrirFoto: (archivo: File) => Promise<ImagenTrabajo>;
}) {
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'oscuro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [fecha, setFecha] = useState('');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [datos, setDatos] = useState<NecrologicaDatos>(() => necrologicaInicial());
  const [guias, setGuias] = useState(true);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Introduce el nombre completo, la fecha y el texto de recuerdo aprobado.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const [versionBorrador, setVersionBorrador] = useState(0);
  const fondo = useFondoOpcional(setError);
  const canvas = useRef<HTMLCanvasElement>(null);

  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, tema, formato, fecha, emblemaParroquial, datos, fondo.clave]));
  const ficha = useFichaTrabajo('necrologica', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    fecha: [fecha, setFecha],
    antetitulo: [datos.antetitulo, (valor: string) => setDatos(prev => ({ ...prev, antetitulo: valor }))],
    nombre: [datos.nombre, (valor: string) => setDatos(prev => ({ ...prev, nombre: valor }))],
    texto: [datos.texto, (valor: string) => setDatos(prev => ({ ...prev, texto: valor }))],
    misa: [datos.misa, (valor: string) => setDatos(prev => ({ ...prev, misa: valor }))],
    jaculatoria: [datos.jaculatoria, (valor: string) => setDatos(prev => ({ ...prev, jaculatoria: valor }))],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
    liso: [fondo.liso, (valor: boolean) => fondo.setLiso(valor ?? true)],
    nivel: [fondo.nivel, (valor: NivelVelo) => fondo.setNivel(valor ?? 'medio')],
    fondo: [fondo.fondoId, () => {}],
  }, cambio, {
    recursos: { fondo: fondo.recursoPropio },
    cargando: fondo.cargando,
    recargar: fondo.recursoPropio ? ['Fondo propio local'] : [],
    preparar: async d => fondo.prepararFicha(d.fondo),
    restaurarRecursos: r => fondo.restaurarRecurso(r.fondo),
  });

  const pieza: Composition = {
    template: 'M05',
    variant: tema === 'claro' ? 1 : 0,
    format: formato,
    text: emptyText,
    tema,
    fondoLiso: fondo.liso,
    nivelVelo: fondo.nivel,
    zoom: 1,
    positionY: 50,
    opacity: 0.88,
    credit: '',
    necrologica: datos,
    emblemaParroquial,
  };
  const clave = JSON.stringify([pieza, fondo.imagen?.src ?? '']);

  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const actual = JSON.parse(clave)[0] as Composition;
      const avisos = renderComposition(canvas.current!, actual, { ...base.assets, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts);
      setResultado({ clave, avisos, cajas: avisos.cajas });
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, fondo.imagen]);

  const avisos = [
    ...(!datos.nombre.trim() ? ['Escribe el nombre completo.'] : []),
    ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []),
    ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : []),
  ];
  const bloqueado = !base || exportando || resultado.clave !== clave || avisos.length > 0;

  async function descargar(jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const destino = document.createElement('canvas');
      try {
        const problemas = renderComposition(destino, pieza, { ...base.assets, texture: fondo.imagen ?? base.assets.texture }, readPalette(canvas.current!), base.fonts, escala);
        if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
        const blob = await prepararPNG(destino, 'No se ha podido preparar la imagen.', jpg ? 'image/jpeg' : 'image/png');
        const nombreBase = nombreNecrologica(fecha, formato);
        return {
          archivos: [{ blob, nombre: jpg ? nombreBase.replace(/\.png$/i, '.jpg') : nombreBase }],
          estado: '1 PNG preparado. Comprueba las descargas del navegador.',
        };
      } finally { liberarLienzo(destino); }
    }, { escala, mensajeError: 'No se ha podido descargar la necrológica.' });
  }

  return (
    <MarcoEditor incidenciasSecciones={(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: ({ title: 'necrologica-nombre', body: 'necrologica-texto', details: 'necrologica-misa', reference: 'necrologica-jaculatoria', eyebrow: 'necrologica-antetitulo' } as Record<string, string>)[aviso.field] ?? 'necrologica-nombre', mensaje: aviso.message }))} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="necrologica-avisos" disabled={bloqueado} onClick={() => void descargar(false)}>
            Descargar PNG
          </button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="necrologica">
      <section className={styles.editor} aria-label="Editor de Necrológica sobria">
        <ControlesSecciones />
        <h1>Necrológica sobria</h1>
        <p className={styles.help}>Sagrada Cena · Composición solemne sin fotografía con cruz lineal oro en cabecera.</p>

        <SeccionEditor seccion="NecrologicaEditor-1" titulo={<>Composición</>} className={styles.fieldset} disabled={exportando}>
          <div className={styles.buttonRow} role="group" aria-label="Aspecto">
            {(['oscuro', 'claro'] as const).map(valor => (
              <button
                type="button"
                key={valor}
                id={`necrologica-tema-${valor}`}
                className={styles.secondary}
                aria-pressed={tema === valor}
                onClick={() => setTema(valor)}
              >
                {valor === 'claro' ? 'Claro' : 'Oscuro'}
              </button>
            ))}
          </div>
          <Etiqueta className={styles.field}>
            Formato
            <select aria-label="Formato" value={formato} onChange={evento => setFormato(evento.target.value as Format)}>
              <option value="4-5">Publicación 4:5 · 1080 × 1350</option>
              <option value="9-16">Historia 9:16 · 1080 × 1920</option>
            </select>
          </Etiqueta>
          <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
        </SeccionEditor>

        <SeccionEditor seccion="NecrologicaEditor-2" titulo={<>Textos</>} contenido className={styles.fieldset} disabled={exportando}>
          <Etiqueta obligatorio className={styles.field}>
            Fecha de la pieza
            <input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} />
          </Etiqueta>
          <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>
            Usar la fecha de hoy
          </button>

          <div className={styles.buttonRow} role="group" aria-label="Sugerencias de antetítulo">
            {antetitulosNecrologica.map(sugerencia => (
              <button
                type="button"
                key={sugerencia}
                className={styles.secondary}
                aria-pressed={datos.antetitulo === sugerencia}
                onClick={() => setDatos(prev => ({ ...prev, antetitulo: sugerencia }))}
              >
                {sugerencia}
              </button>
            ))}
          </div>

          <Etiqueta className={styles.field}>
            Antetítulo
            <input
              id="necrologica-antetitulo"
              type="text"
              value={datos.antetitulo}
              onChange={evento => setDatos(prev => ({ ...prev, antetitulo: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta obligatorio className={styles.field}>
            Nombre completo
            <input
              id="necrologica-nombre"
              type="text"
              value={datos.nombre}
              onChange={evento => setDatos(prev => ({ ...prev, nombre: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta className={styles.field}>
            Texto de recuerdo u oración breve
            <textarea
              id="necrologica-texto"
              rows={3}
              value={datos.texto}
              onChange={evento => setDatos(prev => ({ ...prev, texto: evento.target.value }))}
            />
          </Etiqueta>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => setDatos(prev => ({ ...prev, texto: textoSugeridoNecrologica }))}
          >
            Usar oración sugerida
          </button>

          <Etiqueta className={styles.field}>
            Misa funeral (fecha, hora y templo)
            <textarea
              id="necrologica-misa"
              rows={2}
              value={datos.misa}
              onChange={evento => setDatos(prev => ({ ...prev, misa: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta className={styles.field}>
            Jaculatoria final
            <input
              id="necrologica-jaculatoria"
              type="text"
              value={datos.jaculatoria}
              onChange={evento => setDatos(prev => ({ ...prev, jaculatoria: evento.target.value }))}
            />
          </Etiqueta>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => setDatos(prev => ({ ...prev, jaculatoria: jaculatoriaSugeridaNecrologica }))}
          >
            Usar «{jaculatoriaSugeridaNecrologica}»
          </button>
        </SeccionEditor>

        {fondo.control(tema, exportando)}

        <div className={styles.export}>
          <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} laminas={[{ pieza, fecha }]} />
          <div id="necrologica-avisos" aria-live="polite">
            {avisos.length > 0 && (
              <ul className={styles.validation}>
                {[...new Set(avisos)].map(aviso => <li key={aviso}>{aviso}</li>)}
              </ul>
            )}
          </div>
          {error && <p role="alert" className={styles.notice}>{error}</p>}
          <p className={styles.help}>{fecha ? nombreNecrologica(fecha, formato) : 'Fecha pendiente'}</p>
          <button type="button" className={styles.primary} aria-describedby="necrologica-avisos" disabled={bloqueado} onClick={() => void descargar(false)}>
            Descargar PNG
          </button>
          <AvisoResolucion resultado={resultado.clave === clave ? resultado.avisos : undefined} />
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true)}>
            Descargar JPG (calidad máxima, con compresión)
          </button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, 2)}>
            Descargar en alta resolución (2×)
          </button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado.avisos : undefined} />
          <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
          <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
          <p role="status" className={styles.status}>{estado}</p>
        </div>
      </section>

      <VistaPreviaEditor
        formato={formato}
        guias={guias}
        alternarGuias={() => setGuias(!guias)}
        aria-label="Vista previa de Necrológica sobria"
        aria-busy={resultado.clave !== clave}
      >
        <div className={styles.artboard}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label={`${datos.antetitulo}. ${datos.nombre}. ${datos.texto}. ${datos.misa}. ${datos.jaculatoria}. Sagrada Cena.`}
          />
          <SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
          {guias && <GuiaZonaSegura formato={formato} />}
          {guias && <GuiaPieHistoria formato={formato} />}
        </div>
        <p className={styles.previewNote}>Las guías no se exportan. Revisa los datos confirmados antes de publicar.</p>
      </VistaPreviaEditor>
    </MarcoEditor>
  );
}
