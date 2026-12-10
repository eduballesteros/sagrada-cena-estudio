import { SeccionEditor, ControlesSecciones } from './SeccionEditor';
import { PanelDescargaLote } from './PanelDescargaLote';
import { liberarLienzo } from './lienzos';
import { conLienzo } from './lienzos';
import { useEffect, useRef, useState } from 'react';
import { AvisoResolucion } from './AvisoResolucion';
import type { CajaBloque } from './cajas';
import { useCambioTrabajo } from './CambioTrabajo';
import {
  antetitulosComunicado,
  comunicadoInicial,
  nombreComunicado,
  type ComunicadoDatos,
} from './comunicado';
import { SeleccionLienzo } from './EdicionLienzo';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import Etiqueta from './Etiqueta';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';
import { GuiaZonaSegura, MarcoEditor, VistaPreviaEditor } from './MarcoEditor';
import { emptyText, medidasFormato, type Format, type Problem } from './model';
import { fechaLocal } from './modelos';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts, type Tema } from './render';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import { useFondoOpcional } from './SelectorFondo';
import type { NivelVelo } from './velos';
import styles from './SocialStudio.module.css';
import TextoPublicacion from './TextoPublicacion';
import { prepararPNG, useExportarPNG } from './useExportarPNG';
import { useFichaTrabajo } from './useFichaTrabajo';

export default function ComunicadoEditor({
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
  const [tema, setTema] = useState<Tema>(temaInicial ?? 'claro');
  const [formato, setFormato] = useState<Format>('4-5');
  const [fecha, setFecha] = useState('');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [datos, setDatos] = useState<ComunicadoDatos>(() => comunicadoInicial());
  const [pagina, setPagina] = useState(0);
  const [guias, setGuias] = useState(true);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('Redacta el comunicado oficial aprobado y selecciona la fecha.');
  const { exportando, exportar, lote, guardarLote } = useExportarPNG(setError, setEstado);
  const [resultado, setResultado] = useState<{ clave: string; avisos: Problem[]; cajas?: CajaBloque[] }>({ clave: '', avisos: [] });
  const [versionBorrador, setVersionBorrador] = useState(0);
  const fondo = useFondoOpcional(setError);
  const canvas = useRef<HTMLCanvasElement>(null);

  const cambio = useCambioTrabajo(JSON.stringify([versionBorrador, tema, formato, fecha, emblemaParroquial, datos, fondo.clave]));
  const ficha = useFichaTrabajo('comunicado', {
    tema: [tema, setTema],
    formato: [formato, setFormato],
    fecha: [fecha, setFecha],
    antetitulo: [datos.antetitulo, (valor: string) => setDatos(prev => ({ ...prev, antetitulo: valor }))],
    titulo: [datos.titulo, (valor: string) => setDatos(prev => ({ ...prev, titulo: valor }))],
    cuerpo1: [datos.cuerpo1, (valor: string) => setDatos(prev => ({ ...prev, cuerpo1: valor }))],
    doble: [datos.doble, (valor: boolean) => setDatos(prev => ({ ...prev, doble: valor }))],
    cuerpo2: [datos.cuerpo2, (valor: string) => setDatos(prev => ({ ...prev, cuerpo2: valor }))],
    cierre: [datos.cierre, (valor: string) => setDatos(prev => ({ ...prev, cierre: valor }))],
    pagina: [pagina, setPagina],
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

  const paginaSegura = datos.doble ? pagina : 0;
  const pieza: Composition = {
    template: 'M02B',
    variant: 0,
    format: formato,
    text: emptyText,
    tema,
    fondoLiso: fondo.liso,
    nivelVelo: fondo.nivel,
    zoom: 1,
    positionY: 50,
    opacity: 0.88,
    credit: '',
    comunicado: { datos, pagina: paginaSegura },
    emblemaParroquial,
  };
  const clave = JSON.stringify([pieza, fondo.imagen?.src ?? '']);

  useEffect(() => {
    if (!base || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const actual = JSON.parse(clave)[0] as Composition;
      const paleta = readPalette(canvas.current!);
      const recursos = { ...base.assets, texture: fondo.imagen ?? base.assets.texture };
      const avisos = renderComposition(canvas.current!, actual, recursos, paleta, base.fonts);
      if (actual.comunicado!.datos.doble) {
        avisos.push(
          ...conLienzo(auxiliar => renderComposition(
            auxiliar,
            { ...actual, comunicado: { datos: actual.comunicado!.datos, pagina: 1 - actual.comunicado!.pagina } },
            recursos,
            paleta,
            base.fonts,
          )),
        );
      }
      setResultado({ clave, avisos, cajas: avisos.cajas });
    });
    return () => cancelAnimationFrame(frame);
  }, [clave, base, fondo.imagen]);

  const avisos = [
    ...(!datos.titulo.trim() ? ['Escribe el titular del comunicado.'] : []),
    ...(!datos.cuerpo1.trim() ? ['Escribe el texto de la primera lámina.'] : []),
    ...(datos.doble && !datos.cuerpo2.trim() ? ['Escribe el texto de la segunda lámina o desactiva la segunda lámina.'] : []),
    ...(!fecha ? ['Elige la fecha de la pieza para nombrar la descarga.'] : []),
    ...(resultado.clave === clave ? resultado.avisos.map(item => item.message) : []),
  ];
  const bloqueado = !base || exportando || resultado.clave !== clave || avisos.length > 0;

  async function descargar(todas = false, jpg = false, escala = 1) {
    if (bloqueado || !base || !canvas.current) return;
    await exportar(async () => {
      const archivos: { nombre: string; blob: Blob }[] = [];
      const total = datos.doble ? 2 : 1;
      const paleta = readPalette(canvas.current!);
      for (let indice = 0; indice < total; indice++) {
        if (!todas && indice !== paginaSegura) continue;
        const destino = document.createElement('canvas');
        try {
          const problemas = renderComposition(
            destino,
            { ...pieza, comunicado: { datos, pagina: indice } },
            { ...base.assets, texture: fondo.imagen ?? base.assets.texture },
            paleta,
            base.fonts, escala,
          );
          if (problemas.length) throw new Error(problemas.map(item => item.message).join(' '));
          const blob = await prepararPNG(destino, 'No se ha podido preparar la imagen.', jpg ? 'image/jpeg' : 'image/png');
          const nombreBase = nombreComunicado(fecha, formato, indice, datos.doble);
          archivos.push({ blob, nombre: jpg ? nombreBase.replace(/\.png$/i, '.jpg') : nombreBase });
        } finally { liberarLienzo(destino); }
      }
      return {
        archivos,
        estado: `${archivos.length} PNG preparados. Comprueba las descargas del navegador.`,
      };
    }, { escala, mensajeError: 'No se ha podido descargar el comunicado.' });
  }

  return (
    <MarcoEditor incidenciasSecciones={(resultado.clave === clave ? resultado.avisos : []).map(aviso => ({ campo: ({ title: 'comunicado-titulo', body: 'comunicado-cuerpo1', rows: 'comunicado-cuerpo2', reference: 'comunicado-cierre', eyebrow: 'comunicado-antetitulo' } as Record<string, string>)[aviso.field] ?? 'comunicado-titulo', mensaje: aviso.message }))} descargaLote={lote && <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />} descarga={<button type="button" className={styles.primary} aria-describedby="comunicado-avisos" disabled={bloqueado} onClick={() => void descargar(false, false)}>
            Descargar PNG
          </button>} ficha={ficha} navegacion={{ cambio, volver: onBack, reiniciar: () => onRestart() }} tipo="comunicado">
      <section className={styles.editor} aria-label="Editor de Comunicado oficial">
        <ControlesSecciones />
        <h1>Comunicado oficial</h1>
        <p className={styles.help}>Sagrada Cena · Comunicado institucional de una o dos láminas (01 | 02) con paginación automática.</p>

        <SeccionEditor seccion="ComunicadoEditor-1" titulo={<>Composición</>} className={styles.fieldset} disabled={exportando}>
          <div className={styles.buttonRow} role="group" aria-label="Aspecto">
            {(['claro', 'oscuro'] as const).map(valor => (
              <button
                type="button"
                key={valor}
                id={`comunicado-tema-${valor}`}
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
          <label className={styles.check}>
            <span>
              <input
                id="comunicado-doble"
                type="checkbox"
                checked={datos.doble}
                onChange={evento => {
                  const activo = evento.target.checked;
                  setDatos(prev => ({ ...prev, doble: activo }));
                  if (!activo) setPagina(0);
                }}
              />{' '}
              Añadir segunda lámina (01 | 02)
            </span>
          </label>
          {datos.doble && (
            <nav className={styles.slideSelector} aria-label="Láminas del comunicado">
              {['Lámina 1', 'Lámina 2'].map((nombre, i) => (
                <button
                  type="button"
                  key={nombre}
                  className={styles.secondary}
                  aria-current={paginaSegura === i ? 'step' : undefined}
                  onClick={() => setPagina(i)}
                >
                  0{i + 1} · {nombre}
                </button>
              ))}
            </nav>
          )}
          <SelectorEmblemaParroquial valor={emblemaParroquial} onChange={setEmblemaParroquial} />
        </SeccionEditor>

        <SeccionEditor seccion="ComunicadoEditor-2" titulo={<>Textos del comunicado</>} contenido className={styles.fieldset} disabled={exportando}>
          <Etiqueta obligatorio className={styles.field}>
            Fecha de la pieza
            <input type="date" max="9999-12-31" value={fecha} onChange={evento => setFecha(evento.target.value)} />
          </Etiqueta>
          <button type="button" className={styles.secondary} onClick={() => setFecha(fechaLocal(new Date()))}>
            Usar la fecha de hoy
          </button>

          <div className={styles.buttonRow} role="group" aria-label="Sugerencias de antetítulo">
            {antetitulosComunicado.map(sugerencia => (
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
              id="comunicado-antetitulo"
              type="text"
              value={datos.antetitulo}
              onChange={evento => setDatos(prev => ({ ...prev, antetitulo: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta obligatorio className={styles.field}>
            Titular
            <input
              id="comunicado-titulo"
              type="text"
              value={datos.titulo}
              onChange={evento => setDatos(prev => ({ ...prev, titulo: evento.target.value }))}
            />
          </Etiqueta>

          <Etiqueta obligatorio className={styles.field}>
            Cuerpo de la lámina 1
            <textarea
              id="comunicado-cuerpo1"
              rows={6}
              value={datos.cuerpo1}
              onChange={evento => setDatos(prev => ({ ...prev, cuerpo1: evento.target.value }))}
            />
          </Etiqueta>

          {datos.doble && (
            <Etiqueta obligatorio className={styles.field}>
              Cuerpo de la lámina 2
              <textarea
                id="comunicado-cuerpo2"
                rows={6}
                value={datos.cuerpo2}
                onChange={evento => setDatos(prev => ({ ...prev, cuerpo2: evento.target.value }))}
              />
            </Etiqueta>
          )}

          <Etiqueta className={styles.field}>
            Cierre o firma
            <input
              id="comunicado-cierre"
              type="text"
              value={datos.cierre}
              onChange={evento => setDatos(prev => ({ ...prev, cierre: evento.target.value }))}
            />
            <span className={styles.help}>Por ejemplo: La Junta de Gobierno. En dos láminas se sitúa al final de la lámina 2.</span>
          </Etiqueta>
        </SeccionEditor>

        {fondo.control(tema, exportando)}

        <div className={styles.export}>
          <TextoPublicacion
            onEditar={() => setVersionBorrador(valor => valor + 1)}
            laminas={(datos.doble ? [0, 1] : [0]).map(indice => ({
              pieza: { ...pieza, comunicado: { datos, pagina: indice } },
              fecha,
            }))}
          />
          <div id="comunicado-avisos" aria-live="polite">
            {avisos.length > 0 && (
              <ul className={styles.validation}>
                {[...new Set(avisos)].map(aviso => <li key={aviso}>{aviso}</li>)}
              </ul>
            )}
          </div>
          {error && <p role="alert" className={styles.notice}>{error}</p>}
          <p className={styles.help}>{fecha ? nombreComunicado(fecha, formato, paginaSegura, datos.doble) : 'Fecha pendiente'}</p>
          <button type="button" className={styles.primary} aria-describedby="comunicado-avisos" disabled={bloqueado} onClick={() => void descargar(false, false)}>
            Descargar PNG
          </button>
          <AvisoResolucion resultado={resultado.clave === clave ? resultado.avisos : undefined} />
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, true)}>
            Descargar JPG (calidad máxima, con compresión)
          </button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(false, false, 2)}>
            Descargar en alta resolución (2×)
          </button>
          <p className={styles.help}>Para Instagram: PNG 1080 (Instagram reduce todo a 1080 px de ancho). Alta resolución (2×): para archivo, impresión o pantallas grandes.</p>
          <AvisoResolucion escala={2} resultado={resultado.clave === clave ? resultado.avisos : undefined} />
          <p className={styles.help}>Si compartes la imagen por mensajería, envíala como archivo o documento.</p>
          {datos.doble && (
            <><button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false)}>
              Descargar las 2 láminas
            </button>
          <button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => void descargar(true, false, 2)}>Carrusel completo en alta resolución</button></>
          )}
          <PanelDescargaLote lote={lote} guardar={guardarLote} ocupado={exportando} />
          <p role="status" className={styles.status}>{estado}</p>
        </div>
      </section>

      <VistaPreviaEditor
        formato={formato}
        guias={guias}
        alternarGuias={() => setGuias(!guias)}
        aria-label="Vista previa de Comunicado oficial"
        aria-busy={resultado.clave !== clave}
      >
        <div className={styles.artboard}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label={`${datos.antetitulo}. ${datos.titulo}. ${paginaSegura ? datos.cuerpo2 : datos.cuerpo1}. ${datos.cierre}. Sagrada Cena.`}
          />
          <SeleccionLienzo cajas={resultado.clave === clave ? resultado.cajas : undefined} alto={medidasFormato(formato).alto} />
          {guias && <GuiaZonaSegura formato={formato} />}
          {guias && <GuiaPieHistoria formato={formato} />}
        </div>
        <p className={styles.previewNote}>Las guías no se exportan. Revisa el texto aprobado antes de publicar.</p>
      </VistaPreviaEditor>
    </MarcoEditor>
  );
}
