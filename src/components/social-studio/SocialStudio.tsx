'use client';
import ActoCulturalEditor from './ActoCulturalEditor';
import { muestraActoCultural } from './acto-cultural';
import { SeccionEditor, ControlesSecciones, enfocarCampo } from './SeccionEditor';

import { FotosVisuales } from './FotosVisuales';
import type { EncuadreFoto } from './encuadre';

import { PanelDescarga, type OpcionesPanelDescarga } from './PanelDescarga';
import { liberarLienzo } from './lienzos';
import { ContextoProyectos, ProveedorProyectos } from './ContextoProyectos';
import TrabajosGuardados from './TrabajosGuardados';
import PlantillaActo, { estructuraActo } from './PlantillaActo';
import { useFichaTrabajo } from './useFichaTrabajo';
import { eliminarBorrador, errorProyecto } from './proyectos-locales';
import { abrirFondoFicha } from './ficha-trabajo';
import { useLaminasLibres } from './useLaminasLibres';
import { SelectorLaminasLibres } from './SelectorLaminasLibres';
import { abrirLaminasLibres, recursosLaminasLibres, admiteFormatoLibre, avisosLaminaLibre, composicionLibre, nombreLaminaLibre, type DatosLaminaLibre, type LaminaLibre } from './laminas-libres';

import CampoImagen from './CampoImagen';

import { GaleriaFondos } from './SelectorFondo';
import { MarcoEditor, GuiaZonaSegura } from './MarcoEditor';
import { useExportarPNG, prepararPNG } from './useExportarPNG';
import TextoPublicacion from './TextoPublicacion';
import { sustituirTextoRevision } from './revision-campos';
import { GuiaPieHistoria } from './GuiaPieHistoria';
import type { ImagenTrabajo } from './imagenes-locales';

import { localImage, imageError, cargaCancelada, liberarImagen, cancelarImagenesLocales, esperarImagenesLocales, useImagenesLocales } from './imagenes-locales';
import { useCambioTrabajo } from './CambioTrabajo';
import { LienzoFoto } from './LienzoFoto';
import { SeleccionLienzo } from './EdicionLienzo';
import type { CajaBloque } from './cajas';
import ExternoEditor from './ExternoEditor';
import AgendaCultoEditor from './AgendaCultoEditor';
import CarruselEditorialEditor from './CarruselEditorialEditor';
import ComunicadoEditor from './ComunicadoEditor';
import ItinerarioEditor from './ItinerarioEditor';
import MiniaturaYoutubeEditor from './MiniaturaYoutubeEditor';
import { ControlVeloYoutube, DescargaYoutube, GuiasYoutube, medidasYoutube, prepararImagenYoutube, superaLimiteYoutube } from './youtube';
import NecrologicaEditor from './NecrologicaEditor';
import { muestraComunicado } from './comunicado';
import { muestraItinerario } from './itinerario';
import { muestraNecrologica } from './necrologica';
import { muestraCarruselEditorial } from './carrusel-editorial';
import { muestraAgendaCulto, tramosMuestraAgenda } from './agenda-culto';
import CampanaEditor from './CampanaEditor';
import DomingoEditor from './DomingoEditor';

import { useContext, useEffect, useEffectEvent, useRef, useState, type DragEvent } from 'react';
import { esPlantillaVisual, cantidadFotos, gruposPlantillas, medidasFormato, destinoPlantilla, etiquetaDestino, formatosPermitidos, type Destino, type PerfilDestino, variantResources, type Problem, contentWarnings, downloadName, emptyText, fields, templates, visibleFields, type FieldId, type Format, type StudioText, type TemplateId } from './model';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts } from './render';
import { useFiligrana } from './SelectorFiligrana';
import { SelectorEmblemaParroquial } from './SelectorEmblemaParroquial';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import { DetalleIlustradoControl } from './DetalleIlustradoControl';
import { DETALLE_INICIAL, type ConfigDetalle } from './detalle-ilustrado';
import { programaInicial, type ProgramaCulto } from './culto-programa';
import { proximoLunes, textosMuestra, etiquetasConvocatoria, lugaresConvocatoria, fechaConvocatoria, horarioDia, actualizarSemana, cabecerasSemana, filasSemana, lineasSemana, temporadas, temporadaInicial, type Temporada, fechaLocal, leerFecha, lunesDeSemana, modelos, nombreSerie, textosLamina } from './modelos';
import { titularesCulto, actosCulto, lugaresCulto, etiquetasCulto } from './modelos';
import { temaPlantilla } from './identidad';
import AgendaEditor from './AgendaEditor';
import { etiquetaCampo, ayudaCampo, muestra, usos } from './contenido';
import ModelThumbnail from './ModelThumbnail';
import EventEditor from './EventEditor';
import CronicaEditor from './CronicaEditor';
import { eventoInicial } from './evento-inscripcion';
import SectionEditor from './SectionEditor';
import { lineaSeccion, seccionesDeLineas, type Seccion } from './secciones';
import { diasDeSemana, modeloDiarias, nombreDiaria, etiquetasDiarias, textosAgendaDiaria, type SemanaEnSesion } from './modelos';
import { tipoFondo, fondoPredeterminado, type Fondo } from './fondos';
import { velos, parametrosVelo, type NivelVelo } from './velos';
import styles from './SocialStudio.module.css';

const editoresGuiados = {
  'acto-cultural': ActoCulturalEditor,
  comunicado: ComunicadoEditor,
  itinerario: ItinerarioEditor,
  necrologica: NecrologicaEditor,
  'miniatura-youtube': MiniaturaYoutubeEditor,
  'carrusel-editorial': CarruselEditorialEditor,
  'agenda-culto': AgendaCultoEditor,
  'evento-externo': ExternoEditor,
  campana: CampanaEditor,
  'domingo-oracion': DomingoEditor,
  cronica: CronicaEditor,
  'evento-inscripcion': EventEditor,
};
type EditorGuiado = keyof typeof editoresGuiados;
const esEditorGuiado = (id: string): id is EditorGuiado => Object.hasOwn(editoresGuiados, id);

const defaultTexture = fondoPredeterminado.ruta;
const defaultPhoto = '/images/titulares/encarnacion/imagen-2026.webp';
const officialCredit = 'Hermandad de la Sagrada Cena';

async function loadImage(src: string) {
  const image = new Image(); image.src = src;
  await image.decode();
  return image;
}

export default function SocialStudio() {
  return <ProveedorProyectos><Estudio /></ProveedorProyectos>;
}

function Estudio() {
  const proyectos = useContext(ContextoProyectos);
  const [filtroDestino, setFiltroDestino] = useState<Destino | 'todas'>('todas');
  const [avisoFormato, setAvisoFormato] = useState('');
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const guardado = sessionStorage.getItem('estudio-destino');
        if (guardado === 'publicacion' || guardado === 'historia') setFiltroDestino(guardado);
      } catch { /* El filtro sigue funcionando si el navegador impide guardar preferencias. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function cambiarFiltro(valor: Destino | 'todas') {
    setFiltroDestino(valor);
    try { sessionStorage.setItem('estudio-destino', valor); } catch { /* Preferencia solo en memoria. */ }
  }
  const coincideDestino = (perfil: PerfilDestino) => filtroDestino === 'todas' || perfil.destinos.includes(filtroDestino);
  const [editorGuiado, setEditorGuiado] = useState<EditorGuiado | null>(null);
  const [vistaActual, setVistaActual] = useState<'inicio' | 'editor'>('inicio');
  const ultimoOrigen = useRef<string>('composicion-libre');
  const [modelId, setModelId] = useState<string | null>(null);
  const [day, setDay] = useState('');
  const [weeklySession, setWeeklySession] = useState<SemanaEnSesion | null>(null);
  const [seriesView, setSeriesView] = useState(false);
  const [seriesTexts, setSeriesTexts] = useState<StudioText[]>([]);
  const [seriesDates, setSeriesDates] = useState<string[]>([]);
  const [seriesSource, setSeriesSource] = useState('');
  const [confirmSeries, setConfirmSeries] = useState(false);
  const [seriesSlide, setSeriesSlide] = useState(0);
  const [tema, setTema] = useState<'claro' | 'oscuro' | undefined>(undefined);
  const culto = modelId === 'culto-titular';
  const [pngYoutubeGrande, setPngYoutubeGrande] = useState('');
  const [veloBurdeosYoutube, setVeloBurdeosYoutube] = useState(false);
  const [youtube, setYoutube] = useState(false);
  const [directoYoutube, setDirectoYoutube] = useState(false);
  const [encuadreYoutube, setEncuadreYoutube] = useState<EncuadreFoto>({ zoom: 1, positionX: 50, positionY: 18 });
  const esYoutube = culto && youtube;
  const convocatoria = modelId === 'convocatoria';
  const [fondoLiso, setFondoLiso] = useState(true);
  const daily = modelId === 'agenda-diaria' || seriesView;
  const [horarioConfirmado, setHorarioConfirmado] = useState(false);
  const [season, setSeason] = useState<Temporada>('Invierno');
  const [dayDrafts, setDayDrafts] = useState<string[]>(Array(7).fill(''));
  const [dayHeaders, setDayHeaders] = useState<string[]>([]);
  const [week, setWeek] = useState('');
  const [weeklySlide, setWeeklySlide] = useState(0);
  const slide = seriesView ? seriesSlide : weeklySlide;
  const setSlide = seriesView ? setSeriesSlide : setWeeklySlide;
  const [weeklyTexts, setWeeklyTexts] = useState<StudioText[]>([]);
  const slideTexts = seriesView ? seriesTexts : weeklyTexts;
  const setSlideTexts = seriesView ? setSeriesTexts : setWeeklyTexts;
  const [reviewed, setReviewed] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const [temaInicialEditor, setTemaInicialEditor] = useState<'claro' | 'oscuro' | undefined>();
  async function reiniciarEditor(tema?: 'claro' | 'oscuro') {
    const destino = (document.activeElement as HTMLElement | null)?.id || 'empezar-nuevo';
    try { if (editorGuiado) await eliminarBorrador(editorGuiado); }
    catch (e) { setError(errorProyecto(e)); return; }
    setError('');
    setTemaInicialEditor(tema); setEditorVersion(valor => valor + 1);
    requestAnimationFrame(() => document.getElementById(destino)?.focus());
  }
  const galleryTrigger = useRef<HTMLButtonElement | null>(null);
  const model = seriesView ? modeloDiarias : modelos.find(item => item.id === modelId);
  const activeSlide = model?.laminas[slide];
  const [template, setTemplate] = useState<TemplateId>('M01');
  const [variant, setVariant] = useState(0);
  const [format, setFormat] = useState<Format>('4-5');
  const [emblemaParroquial, setEmblemaParroquial] = useState<PosicionEmblemaParroquial>('ninguno');
  const [detalle, setDetalle] = useState<ConfigDetalle>(DETALLE_INICIAL);
  const [detalleImagen, setDetalleImagen] = useState<ImagenTrabajo | null>(null);
  const [text, setText] = useState<StudioText>({ ...emptyText });
  const [photo, setPhoto] = useState<ImagenTrabajo | null>(null);
  const [fotosAdicionales, setFotosAdicionales] = useState<(ImagenTrabajo | null)[]>([]);
  const [nombresAdicionales, setNombresAdicionales] = useState<string[]>([]);
  const [encuadresFotos, setEncuadresFotos] = useState<Record<Format, EncuadreFoto>[]>([]);
  const [fotoActiva, setFotoActiva] = useState(0);
  const visual = esPlantillaVisual(template);
  const posicionVisual = fotoActiva < cantidadFotos(template) ? fotoActiva : 0;
  const encuadreVisual = encuadresFotos[posicionVisual]?.[format] ?? { zoom: 1, positionX: 50, positionY: 50 };
  const fotoVisual = posicionVisual ? fotosAdicionales[posicionVisual - 1] : photo;
  function cambiarEncuadreVisual(valor: EncuadreFoto) {
    setEncuadresFotos(anterior => Array.from({ length: Math.max(cantidadFotos(template), anterior.length) }, (_, pos) => ({ ...(anterior[pos] ?? { '4-5': { zoom: 1, positionX: 50, positionY: 50 }, '9-16': { zoom: 1, positionX: 50, positionY: 50 } }), ...(pos === posicionVisual ? { [format]: valor } : {}) })));
  }
  const [photoName, setPhotoName] = useState('Ninguna fotografía seleccionada');
  const [customTexture, setCustomTexture] = useState<ImagenTrabajo | null>(null);
  const [textureName, setTextureName] = useState<string>(fondoPredeterminado.nombre);
  const [fondoId, setFondoId] = useState<string>(fondoPredeterminado.id);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const textureCache = useRef(new Map<string, ImagenTrabajo>());
  const [credit, setCredit] = useState('');
  const [encuadresCulto, setEncuadresCulto] = useState<Record<Format, { zoom: number; positionX: number; positionY: number }>>({ '4-5': { zoom: 1, positionX: 50, positionY: 18 }, '9-16': { zoom: 1, positionX: 50, positionY: 18 } });
  const [composicionCulto, setComposicionCulto] = useState<'sangre' | 'banda'>('sangre');
  const [programaCulto, setProgramaCulto] = useState<ProgramaCulto | null>(null);
  const [laminaCulto, setLaminaCulto] = useState(0);
  const diaPrograma = useRef(1);
  function cambiarDia(id: string, campo: 'dia' | 'actos', valor: string) {
    setProgramaCulto(anterior => anterior && { ...anterior, dias: anterior.dias.map(item => item.id === id ? { ...item, [campo]: valor } : item) });
  }
  const [zoom, setZoom] = useState(1);
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);
  const [posicionXM04, setPosicionXM04] = useState(50);
  const [posicionM04, setPosicionM04] = useState(35);
  const [nivelVelo, setNivelVelo] = useState<NivelVelo>('medio');
  const opacity = parametrosVelo(nivelVelo).foto;
  const [guides, setGuides] = useState(true);
  const [crop, setCrop] = useState(true);
  const [isTitular, setIsTitular] = useState(false);
  const [base, setBase] = useState<{ assets: Assets; fonts: Fonts } | null>(null);
  const filigrana = useFiligrana(base?.assets.crest, localImage, convocatoria && !fondoLiso && ((tema ?? model?.tema ?? temaPlantilla(template, variant)) === 'oscuro' || tipoFondo((customTexture ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura'));
  const [rendered, setRendered] = useState<{ key: string; warnings: Problem[]; cajas?: CajaBloque[]; scope: string }>({ key: '', warnings: [], scope: '' });
  const [error, setError] = useState('');
  const [status, setStatus] = useState('Cargando las fuentes y el escudo…');
  const { exportando: exporting, exportar, altaResolucion, cambiarResolucion, progreso } = useExportarPNG(setError, setStatus);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [loadingTexture, setLoadingTexture] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const photoRequest = useRef(0);
  const textureRequest = useRef(0);
  const [assetVersion, setAssetVersion] = useState(0);

  const solicitudDetalleLibre = useRef(0);
  const [turnoDetalleLibre, setTurnoDetalleLibre] = useState(0);
  function aplicarLibre(lamina: LaminaLibre) {
    setTurnoDetalleLibre(++solicitudDetalleLibre.current);
    cancelarImagenesLocales(); ++photoRequest.current; ++textureRequest.current;
    setLoadingPhoto(false); setLoadingTexture(false); setError('');
    const d = lamina.datos;
    setFotosAdicionales(lamina.fotosAdicionales ?? []); setNombresAdicionales(lamina.nombresAdicionales ?? []); setEncuadresFotos(d.encuadresFotos ?? []); setFotoActiva(0);
    setTemplate(d.template); setVariant(d.variant); setText(d.text); setTema(d.tema);
    setCredit(d.credit); setZoom(d.zoom); setPositionX(d.positionX); setPositionY(d.positionY);
    setPosicionXM04(d.posicionXM04); setPosicionM04(d.posicionM04); setNivelVelo(d.nivelVelo);
    setFondoId(d.fondo || 'propio'); setFondoLiso(d.fondoLiso); setIsTitular(d.isTitular); setCrop(d.crop);
    setEmblemaParroquial(d.emblemaParroquial); setDetalle(d.detalle);
    setPhoto(lamina.foto); setPhotoName(lamina.fotoNombre); setCustomTexture(lamina.fondo); setTextureName(lamina.fondoNombre); setDetalleImagen(lamina.detalle);
    setAssetVersion(v => v + 1);
  }
  const libreActual: LaminaLibre = {
    datos: { encuadresFotos, template, variant, text, tema: tema ?? temaPlantilla(template, variant), credit, zoom, positionX, positionY, posicionXM04, posicionM04, nivelVelo, fondo: fondoId === 'propio' ? '' : fondoId, fondoLiso, isTitular, crop, emblemaParroquial, detalle },
    fotosAdicionales, nombresAdicionales, foto: photo, fondo: customTexture, detalle: detalleImagen, fotoNombre: photoName, fondoNombre: textureName,
  };
  const libres = useLaminasLibres(libreActual, aplicarLibre, reordenarPublicacionLibre);
  useImagenesLocales([photo, ...fotosAdicionales, customTexture, detalleImagen, ...(!modelId ? libres.laminas.flatMap(l => [l.foto, ...(l.fotosAdicionales ?? []), l.fondo, l.detalle]) : [])]);
  const fondosFichaLibre = useRef<(ImagenTrabajo | null)[]>([]);
  function restaurarLaminasLibres(datos: DatosLaminaLibre[], activa: number, recursos: Record<string, { imagen: ImagenTrabajo; nombre: string }> = {}) {
    if (!datos.length) { libres.reiniciar(); return; }
    libres.sustituir(abrirLaminasLibres(datos, fondosFichaLibre.current, recursos), activa);
  }

  const encuadreM04 = template === 'M04' && format === '4-5';
  const zoomFoto = esYoutube ? encuadreYoutube.zoom : culto ? encuadresCulto[format].zoom : zoom;
  const posicionFoto = esYoutube ? encuadreYoutube.positionY : culto ? encuadresCulto[format].positionY : encuadreM04 ? posicionM04 : positionY;
  const posicionHorizontal = esYoutube ? encuadreYoutube.positionX : culto ? encuadresCulto[format].positionX : encuadreM04 ? posicionXM04 : positionX;
  const temaActual = tema ?? model?.tema ?? temaPlantilla(template, variant);
  function cambiarEncuadre(valor: { zoom: number; positionX: number; positionY: number }) {
    if (esYoutube) setEncuadreYoutube(anterior => ({ ...anterior, ...valor }));
    else if (culto) setEncuadresCulto(anterior => ({ ...anterior, [format]: valor }));
    else { setZoom(valor.zoom); (encuadreM04 ? setPosicionXM04 : setPositionX)(valor.positionX); (encuadreM04 ? setPosicionM04 : setPositionY)(valor.positionY); }
  }
  const composition: Composition = { ...(esYoutube ? { veloBurdeosYoutube, cultoYoutube: { formato: '16-9', directo: directoYoutube, fotoCompleta: encuadreYoutube.fotoCompleta } } : {}), ...(visual ? { encuadresFotos, fotoActiva: posicionVisual } : {}), tema: temaActual, ...(culto ? { cultoTitular: true, cultoComposicion: composicionCulto, ...(!esYoutube && programaCulto ? { cultoCarrusel: { pagina: laminaCulto }, programaCulto } : {}) } : {}), ...((convocatoria || (culto && programaCulto && laminaCulto === 1)) && filigrana.activa ? { filigrana: true } : {}), template, variant, format, text, zoom: zoomFoto, positionX: posicionHorizontal, positionY: posicionFoto, opacity, credit: culto && programaCulto && laminaCulto === 1 ? '' : credit, nivelVelo, ...(template === 'M08' || culto ? { fondoLiso } : {}), emblemaParroquial, detalle };
  const renderKey = JSON.stringify([composition, assetVersion]);
  const sourceKey = JSON.stringify([week, season, dayDrafts, dayHeaders, weeklyTexts]);
  const seriesStale = seriesTexts.length > 0 && seriesSource !== sourceKey;
  const weeklySections = weeklyTexts[1]?.seccionesDias ?? dayDrafts.map((valor, indice) => seccionesDeLineas(valor.split('\n'), `dia-${indice}`));
  const seriesOriginals = (week ? diasDeSemana(week) : []).map(date => textosAgendaDiaria(date, season, { horarioConfirmado, semana: week, actos: dayDrafts, secciones: weeklySections }));
  const nombreBase = (convocatoria || culto) && model && activeSlide ? nombreSerie(model, { ...activeSlide, formato: format, sufijo: culto && programaCulto && laminaCulto === 1 ? '02-programa' : activeSlide.sufijo }, day) : seriesView ? nombreDiaria(seriesDates[slide]) : model && activeSlide ? nombreSerie(model, activeSlide, daily || culto ? day : week) : downloadName(template, format, variant, text.number);
  const filename = esYoutube ? nombreBase.replace(/-(publicacion|historia)-/, '-youtube-').replace(/-(4-5|9-16)\.png$/, '-16-9.png') : model ? nombreBase : nombreLaminaLibre(libreActual.datos, format, libres.activa);
  const [versionBorrador, setVersionBorrador] = useState(0);
  const cambio = useCambioTrabajo(JSON.stringify([!modelId ? libres.laminas.map(l => [l.datos, l.foto?.src, l.fotosAdicionales?.map(f => f?.src), l.fondo?.src, l.detalle?.src]) : null, versionBorrador, modelId, youtube, veloBurdeosYoutube, directoYoutube, encuadreYoutube, composicionCulto, programaCulto, laminaCulto, model ? weeklyTexts : text, seriesTexts, seriesDates, day, week, season, dayDrafts, dayHeaders, photo?.src, fondoId === 'propio' ? customTexture?.src : null, fondoId, credit, encuadresCulto, zoom, positionX, posicionXM04, positionY, posicionM04, nivelVelo, temaActual, fondoLiso, format, isTitular, loadingPhoto, loadingTexture, filigrana.clave, emblemaParroquial, detalle, detalleImagen?.src]));
  const conservarEncuadreFicha = useRef(false);
  const ficha = useFichaTrabajo(modelId ?? 'libre', {
    modelId: [modelId, setModelId],
    day: [day, setDay],
    weeklySession: [weeklySession, setWeeklySession],
    seriesView: [seriesView, setSeriesView],
    seriesTexts: [seriesTexts, setSeriesTexts],
    seriesDates: [seriesDates, setSeriesDates],
    seriesSource: [seriesSource, setSeriesSource],
    seriesSlide: [seriesSlide, setSeriesSlide],
    fondoLiso: [fondoLiso, setFondoLiso],
    horarioConfirmado: [horarioConfirmado, setHorarioConfirmado],
    season: [season, setSeason],
    dayDrafts: [dayDrafts, setDayDrafts],
    dayHeaders: [dayHeaders, setDayHeaders],
    week: [week, setWeek],
    weeklySlide: [weeklySlide, setWeeklySlide],
    weeklyTexts: [weeklyTexts, setWeeklyTexts],
    reviewed: [reviewed, setReviewed],
    template: [template, setTemplate],
    variant: [variant, setVariant],
    format: [format, setFormat],
    text: [text, setText],
    credit: [credit, setCredit],
    encuadresCulto: [encuadresCulto, setEncuadresCulto],
    veloBurdeosYoutube: [veloBurdeosYoutube, valor => setVeloBurdeosYoutube(valor ?? false)],
    youtube: [youtube, valor => setYoutube(valor ?? false)],
    directoYoutube: [directoYoutube, valor => setDirectoYoutube(valor ?? false)],
    encuadreYoutube: [encuadreYoutube, valor => setEncuadreYoutube(valor ?? { zoom: 1, positionX: 50, positionY: 18 })],
    composicionCulto: [composicionCulto, setComposicionCulto],
    programaCulto: [programaCulto, setProgramaCulto],
    laminaCulto: [laminaCulto, setLaminaCulto],
    zoom: [zoom, setZoom],
    positionX: [positionX, setPositionX],
    positionY: [positionY, setPositionY],
    posicionXM04: [posicionXM04, setPosicionXM04],
    posicionM04: [posicionM04, setPosicionM04],
    nivelVelo: [nivelVelo, setNivelVelo],
    crop: [crop, setCrop],
    isTitular: [isTitular, setIsTitular],
    tema: [temaActual, setTema],
    fondo: [fondoId === 'propio' ? '' : fondoId, () => {}],
    simbolo: [filigrana.opcion, () => {}],
    emblemaParroquial: [emblemaParroquial, (valor: PosicionEmblemaParroquial) => setEmblemaParroquial(valor ?? 'ninguno')],
    detalle: [detalle, (valor: ConfigDetalle) => setDetalle(valor ?? DETALLE_INICIAL)],
    ...(!modelId ? {
      encuadresFotos: [encuadresFotos, (valor: Record<Format, EncuadreFoto>[]) => setEncuadresFotos(valor ?? [])] as const,
      laminasLibres: [libres.laminas.map(l => l.datos), (datos: DatosLaminaLibre[]) => { if (!datos.length) libres.reiniciar(); } ] as const,
      laminaLibreActiva: [libres.activa, () => {}] as const,
    } : {}),
  }, cambio, {
    aplicarRevision: (campo, valor) => {
      const [raiz, indice, ...resto] = campo.ruta;
      if (raiz === 'laminasLibres') {
        const nuevas = libres.laminas.map((l, i) => i === Number(indice) ? { ...l, datos: sustituirTextoRevision(l.datos, resto, valor) } : l);
        libres.sustituir(nuevas, libres.activa);
        return true;
      }
      if (raiz === 'weeklyTexts' || raiz === 'seriesTexts') {
        const originales = raiz === 'weeklyTexts' ? weeklyTexts : seriesTexts;
        const nuevas = originales.map((t, i) => i === Number(indice) ? sustituirTextoRevision(t, resto, valor) : t);
        if (raiz === 'weeklyTexts' && resto.includes('seccionesDias')) {
          const borradores = nuevas[Number(indice)].seccionesDias!.map(dia => dia.map(lineaSeccion).join('\n'));
          nuevas[Number(indice)] = { ...nuevas[Number(indice)], rows: filasSemana(week, borradores.map(v => v.split('\n')), dayHeaders) };
          setDayDrafts(borradores);
        }
        (raiz === 'weeklyTexts' ? setWeeklyTexts : setSeriesTexts)(nuevas);
        if (Number(indice) === slide) setText(nuevas[Number(indice)]);
        return true;
      }
      if (raiz === 'text' && typeof indice === 'string') {
        if (campo.ruta.length === 2) changeField(indice as FieldId, valor);
        else {
          const nuevo = sustituirTextoRevision(text, campo.ruta.slice(1), valor);
          setText(nuevo);
          if (model) setSlideTexts(anteriores => anteriores.map((t, i) => i === slide ? nuevo : t));
        }
        return true;
      }
      if (raiz === 'dayHeaders') {
        const cabeceras = dayHeaders.map((v, i) => i === Number(indice) ? valor : v);
        const nuevas = weeklyTexts.map((t, i) => i === 1 ? { ...t, rows: filasSemana(week, dayDrafts.map(v => v.split('\n')), cabeceras) } : t);
        setDayHeaders(cabeceras); setWeeklyTexts(nuevas);
        if (slide === 1) setText(nuevas[1]);
        return true;
      }
      return false;
    },
    elegirRevision: campo => {
      if (campo.ruta[0] === 'laminasLibres') libres.elegir(Number(campo.ruta[1]));
      if (campo.ruta[0] === 'weeklyTexts' || campo.ruta[0] === 'seriesTexts') chooseSlide(Number(campo.ruta[1]));
      if (campo.ruta[0] === 'dayHeaders') chooseSlide(1);
      if (campo.ruta[0] === 'programaCulto') setLaminaCulto(1);
    },
    recursos: !modelId ? recursosLaminasLibres(libres.laminas) : { foto: photo, fondo: fondoId === 'propio' ? customTexture : null, filigrana: filigrana.propio, detalle: detalleImagen },
    laminas: !modelId ? libres.laminas.map(l => JSON.stringify([l.datos, l.foto?.src, l.fotosAdicionales?.map(f => f?.src), l.fondo?.src, l.detalle?.src])) : [],
    cargando: loadingPhoto || loadingTexture || filigrana.cargando,
    activo: vistaActual === 'editor' && !editorGuiado,
    restaurarRecursos: (r, d) => { if (!d.modelId && d.laminasLibres?.length) { restaurarLaminasLibres(d.laminasLibres, d.laminaLibreActiva ?? 0, r); conservarEncuadreFicha.current = false; return; } setPhoto(r.foto?.imagen ?? null); setPhotoName(r.foto?.nombre ?? 'Ninguna fotografía seleccionada'); if (r.fondo) { setCustomTexture(r.fondo.imagen); setTextureName(r.fondo.nombre); setFondoId('propio'); } filigrana.recuperarPropio(r.filigrana?.imagen ?? null); setDetalleImagen(r.detalle?.imagen ?? null); setAssetVersion(v => v + 1); conservarEncuadreFicha.current = false; },
    recargar: !modelId ? libres.laminas.flatMap((l, i) => { const pendientes = [l.foto ? 'fotografía 1' : '', ...(l.fotosAdicionales ?? []).flatMap((f, pos) => f ? [`fotografía ${pos + 2}`] : []), !l.datos.fondo && l.fondo ? 'fondo propio' : '', l.detalle ? 'detalle ilustrado' : ''].filter(Boolean); return pendientes.length ? [`Lámina ${i + 1}: ${pendientes.join(', ')}`] : []; }) : [...(photo ? ['Fotografía principal'] : []), ...(fondoId === 'propio' ? ['Fondo propio'] : []), ...(filigrana.opcion === 'propio' ? ['Símbolo de filigrana'] : []), ...(detalleImagen ? ['Detalle ilustrado'] : [])],
    preparar: async d => {
      const fondo = await abrirFondoFicha(d.fondo);
      const fondosLibres: (ImagenTrabajo | null)[] = [];
      for (const l of d.laminasLibres ?? []) fondosLibres.push(await abrirFondoFicha(l.fondo));
      return () => {
        fondosFichaLibre.current = fondosLibres;
        conservarEncuadreFicha.current = true; cancelarImagenesLocales(); photoRequest.current++; textureRequest.current++;
        setFotosAdicionales([]); setNombresAdicionales([]); setFotoActiva(0);
        setLoadingPhoto(false); setLoadingTexture(false); setPhoto(null); setPhotoName('Ninguna fotografía seleccionada');
        setCustomTexture(fondo); setFondoId(d.fondo || 'propio'); setTextureName(d.fondo || 'Fondo propio pendiente');
        setDetalleImagen(null); filigrana.restaurar(d.simbolo);
        diaPrograma.current = Math.max(1, ...(d.programaCulto?.dias.map(dia => Number(dia.id.replace('dia-', '')) || 1) ?? []));
        setAssetVersion(v => v + 1);
        // La colección se aplica con los fondos ya abiertos; los Blob se incorporan después, si existen.
        if (!d.modelId) restaurarLaminasLibres(d.laminasLibres ?? [], d.laminaLibreActiva ?? 0);
      };
    },
  });
  function reordenarPublicacionLibre(indices: (number | null)[]) {
    ficha.publicacion.editar(anterior => ({
      ...(anterior.pie ? { pie: anterior.pie } : {}),
      ...Object.fromEntries(indices.flatMap((origen, destino) => origen !== null && anterior['alt-' + origen] ? [['alt-' + destino, anterior['alt-' + origen]]] : [])),
    }));
    setVersionBorrador(v => v + 1);
  }
  const selected = templates.find(item => item.id === template)!;
  const resources = variantResources[template][variant];
  const enProgramaCulto = !esYoutube && culto && !!programaCulto && laminaCulto === 1;
  const requiredPhoto = resources.photo && !enProgramaCulto;
  const niche = template === 'M01' && variant === 1;
  const height = esYoutube ? medidasYoutube.alto : medidasFormato(format).alto;
  const width = esYoutube ? medidasYoutube.ancho : 1080;
  const perfilActual = model?.destino ?? destinoPlantilla(template, variant);
  const ready = base !== null && rendered.key === renderKey && !loadingPhoto && !loadingTexture;
  const validation = visual ? avisosLaminaLibre(libreActual) : contentWarnings(template, variant, text);
  if (activeSlide?.textos.rows?.origen === 'precargado' && !reviewed) validation.push({ field: 'review', message: 'Revisa los actos de esta semana y marca la casilla antes de descargar.' });
  if (culto && !text.eyebrow.trim()) validation.push({ field: 'eyebrow', message: 'Escribe el título del acto antes de descargar.' });
  if (modelId === 'agenda-semanal' && !week || daily && !(seriesView ? seriesDates[slide] : day)) validation.push({ field: 'details', message: 'Selecciona la fecha confirmada de la agenda.' });
  if (!text.title.trim()) validation.push({ field: 'title', message: 'Escribe el titular aprobado para poder descargar.' });
  if (requiredPhoto && !photo) validation.push({ field: 'photo', message: 'Esta variante necesita una fotografía. Puedes elegir una local o la del archivo de la Hermandad.' });
  if (niche && !isTitular) validation.push({ field: 'titular', message: 'La hornacina está reservada a los Sagrados Titulares. Confirma el contenido del retrato.' });
  // Conservamos la última medición de esta variante mientras se dibuja la siguiente.
  const problems = [...validation, ...(rendered.scope === template + ':' + variant ? rendered.warnings : [])];
  const messages = problems.filter((item, index) => problems.findIndex(other => other.field === item.field && other.message === item.message && other.day === item.day) === index);
  function controls(problem: Problem): string[] {
    if (problem.field === 'details' && modelId === 'agenda-semanal') return ['fecha-semana'];
    if (problem.field === 'rows' && model && activeSlide?.variante === 2) {
      // La fila serializada identifica su día incluso con cabeceras vacías o repetidas.
      let row = 0;
      const indices = dayHeaders.flatMap((header, index) => {
        const first = row + 1;
        row += dayDrafts[index].split('\n').filter(line => line.trim()).length;
        return (problem.row !== undefined ? problem.row >= first && problem.row <= row : problem.day === undefined || header === problem.day) ? [index] : [];
      });
      return (indices.length ? indices : dayHeaders.map((_, index) => index)).flatMap(index => problem.part === 'header' ? ['cabecera-' + index] : ['secciones-' + index, 'cabecera-' + index]);
    }
    if (daily && problem.field === 'rows') return ['secciones-dia'];
    return [(['photo', 'credit', 'titular', 'review'].includes(problem.field) ? '' : 'texto-') + problem.field];
  }
  function problemProps(control: string, help?: string) {
    const ids = messages.flatMap((problem, index) => controls(problem).includes(control) ? ['problema-' + index + '-' + control] : []);
    return { 'aria-invalid': ids.length ? true as const : undefined, 'aria-describedby': [help, ...ids].filter(Boolean).join(' ') || undefined };
  }
  function fieldProblems(control: string) {
    return messages.map((problem, index) => controls(problem).includes(control) ? <span className={styles.help} id={'problema-' + index + '-' + control} key={index}>{problem.message}</span> : null);
  }
  // El anuncio espera una pausa y solo depende del conjunto de problemas, no de cada pulsación.
  const announcementKey = JSON.stringify([...new Set(messages.map(problem => controls(problem).join(',') + ':' + problem.message.replace(/ Sobran \d+ renglones al tamaño mínimo\./, '')))].sort());
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const entries: string[] = JSON.parse(announcementKey);
      setAnnouncement(entries.length ? 'Revisa los problemas antes de descargar: ' + entries.map(entry => entry.slice(entry.indexOf(':') + 1)).join(' ') : 'No hay problemas de validación.');
    }, 400);
    return () => window.clearTimeout(timer);
  }, [announcementKey]);
  const longStatement = template === 'M02B' && text.body.length > (format === '4-5' ? 800 : 1100);

  const claveLibres = JSON.stringify([format, !modelId && libres.laminas.map(l => [l.datos, l.foto?.src, l.fotosAdicionales?.map(f => f?.src), l.fondo?.src, l.detalle?.src])]);
  const [revisionLibres, setRevisionLibres] = useState<{ clave: string; avisos: string[][]; resoluciones?: import('./remuestreo').ResolucionImagen[] }>({ clave: '', avisos: [] });
  const libresValidadas = revisionLibres.clave === claveLibres;
  const incidenciasLibres = libresValidadas ? revisionLibres.avisos : libres.laminas.map(l => avisosLaminaLibre(l).map(a => a.message));
  const revisarLibres = useEffectEvent(() => {
    if (modelId || editorGuiado || vistaActual !== 'editor' || !base || !root.current) return;
    const auxiliar = document.createElement('canvas');
    try {
      const resoluciones: import('./remuestreo').ResolucionImagen[] = [];
      const avisos = libres.laminas.map((l, i) => {
        const problemas = avisosLaminaLibre(l).map(a => a.message);
        const resultado = renderComposition(auxiliar, composicionLibre(l, format), { ...base.assets, photo: l.foto, fotosVisuales: l.fotosAdicionales, texture: l.fondo ?? base.assets.texture, detalle: l.detalle }, readPalette(root.current!), base.fonts);
        resoluciones.push(...resultado.resoluciones.map(r => ({ ...r, recurso: `Lámina ${i + 1} · ${r.recurso}` })));
        return [...new Set([...problemas, ...resultado.map(a => a.message)])];
      });
      setRevisionLibres({ clave: claveLibres, avisos, resoluciones });
    } catch { setRevisionLibres({ clave: claveLibres, avisos: libres.laminas.map(() => ['No se ha podido validar la lámina. Revisa las imágenes y vuelve a intentarlo.']) }); }
    finally { liberarLienzo(auxiliar); }
  });
  useEffect(() => {
    const frame = requestAnimationFrame(() => revisarLibres());
    return () => cancelAnimationFrame(frame);
  }, [claveLibres, base, vistaActual, editorGuiado]);

  async function descargarLibres(escala = 1) {
    if (!base || !root.current || !ready || exporting || !libresValidadas || incidenciasLibres.some(a => a.length)) return;
    await exportar(async (informarProgreso) => {
      const archivos: { blob: Blob; nombre: string }[] = [];
      for (const [i, l] of libres.laminas.entries()) {
        const destino = document.createElement('canvas');
        try {
          if (!admiteFormatoLibre(l.datos, format)) throw new Error(`Lámina ${i + 1}: la plantilla no admite el formato del proyecto.`);
          const avisos = renderComposition(destino, composicionLibre(l, format), { ...base.assets, photo: l.foto, fotosVisuales: l.fotosAdicionales, texture: l.fondo ?? base.assets.texture, detalle: l.detalle }, readPalette(root.current!), base.fonts, escala);
          if (avisos.length || avisosLaminaLibre(l).length) throw new Error(`Lámina ${i + 1}: revisa el contenido antes de descargar.`);
          informarProgreso(archivos.length + 1, libres.laminas.length);
          archivos.push({ blob: await prepararPNG(destino, 'PNG vacío'), nombre: nombreLaminaLibre(l.datos, format, i) });
        } finally { liberarLienzo(destino); }
      }
      return { archivos, estado: `${archivos.length} láminas preparadas. Comprueba los archivos guardados.` };
    }, { escala, mensajeError: 'No se ha podido preparar el proyecto libre completo.' });
  }

  useEffect(() => {
    let active = true;
    async function prepare() {
      try {
        const css = getComputedStyle(root.current!);
        const fonts = { display: css.getPropertyValue('--font-serif').trim(), text: css.getPropertyValue('--font-sans').trim(), editorial: css.getPropertyValue('--font-editorial').trim() };
        const specs = [`400 78px ${fonts.display}`, `600 62px ${fonts.display}`, `400 37px ${fonts.text}`, `700 26px ${fonts.text}`, `italic 300 40px ${fonts.text}`, `italic 400 34px ${fonts.text}`, `italic 700 24px ${fonts.text}`, `400 42px ${fonts.editorial}`, `700 42px ${fonts.editorial}`, `italic 400 35px ${fonts.editorial}`];
        const [crest, texture, parish] = await Promise.all([loadImage('/images/institucional/escudo.webp'), loadImage(defaultTexture), loadImage('/images/institucional/emblema-parroquia-san-roman.webp'), ...specs.map(spec => document.fonts.load(spec.replace(/,.*$/, ''), 'ÁÉÍÓÚÑáéíóúñü€·–|0123456789'))]);
        await document.fonts.ready;
        if (specs.some(spec => !document.fonts.check(spec.replace(/,.*$/, ''), 'ÁÉÍÓÚÑáéíóúñü€·–|0123456789'))) throw new Error('No se han podido cargar todas las fuentes. Recarga la página antes de descargar.');
        if (active) { textureCache.current.set(fondoPredeterminado.id, texture); setBase({ assets: { crest, texture, parish, photo: null }, fonts }); setStatus('Estudio preparado. Guarda el proyecto para conservarlo en este navegador entre sesiones.'); }
      } catch { if (active) setError('No se han podido cargar las fuentes o las imágenes oficiales. Comprueba la conexión y recarga la página.'); }
    }
    void prepare();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!base || !canvas.current || !root.current) return;
    const frame = requestAnimationFrame(() => {
      try {
        const snapshot = JSON.parse(renderKey)[0] as Composition;
        const warnings = renderComposition(canvas.current!, snapshot, { ...base.assets, photo, fotosVisuales: fotosAdicionales, filigrana: filigrana.imagen, texture: customTexture ?? base.assets.texture, detalle: detalleImagen }, readPalette(root.current!), base.fonts);
        setRendered({ key: renderKey, warnings, cajas: warnings.cajas, scope: snapshot.template + ':' + snapshot.variant });
      } catch { setError('No se ha podido dibujar la pieza. Prueba con una fotografía más pequeña o recarga la página.'); }
    });
    return () => cancelAnimationFrame(frame);
  }, [renderKey, base, photo, fotosAdicionales, customTexture, filigrana.imagen, detalleImagen, editorGuiado, vistaActual]);

  function startModel(id: string, abrirEditor = true) {
    setFotosAdicionales([]); setNombresAdicionales([]); setEncuadresFotos([]); setFotoActiva(0);
    setTurnoDetalleLibre(++solicitudDetalleLibre.current); libres.reiniciar();
    cambio.establecerInicio(); conservarEncuadreFicha.current = false; ficha.reiniciar(vistaActual === 'editor' && !editorGuiado); setVersionBorrador(0); filigrana.reiniciar(); setTemaInicialEditor(undefined);
    if (id === 'portada-reel') { abrirLibre('M06', 'modelo-portada-reel'); return; }
    if (esEditorGuiado(id)) { startModel('blank', false); setEditorGuiado(id); return; }
    const next = modelos.find(item => item.id === id);
    setEditorVersion(valor => valor + 1);
    const session = modelId === 'agenda-semanal' ? { horarioConfirmado, semana: week, actos: [...dayDrafts], secciones: weeklySections } : weeklySession;
    setWeeklySession(session);
    setSeriesView(false); setSeriesTexts([]); setSeriesDates([]); setSeriesSource(''); setConfirmSeries(false);
    cancelarImagenesLocales(); ++textureRequest.current; setCustomTexture(null); setLoadingTexture(false); setFondoId(fondoPredeterminado.id); setTextureName(fondoPredeterminado.nombre); setNivelVelo('medio');
    cancelarImagenesLocales(); ++photoRequest.current;
    setPhoto(null); setLoadingPhoto(false);
    setPhotoName('Ninguna fotografía seleccionada');
    setEncuadresCulto({ '4-5': { zoom: 1, positionX: 50, positionY: 18 }, '9-16': { zoom: 1, positionX: 50, positionY: 18 } });
    setCredit(''); setZoom(1); setPositionX(50); setPosicionXM04(50); setPositionY(50); setPosicionM04(35); setIsTitular(false);
    setError(''); setReviewed(false); setHorarioConfirmado(false); setWeeklySlide(0); setSeriesSlide(0);
    setModelId(next?.id ?? null);
    setTema(next?.tema ?? 'oscuro');
    const monday = ''; setWeek(monday);
    const hoy = ''; setDay(hoy);
    setFondoLiso(true);
    if (id !== 'agenda-diaria') setSeason(temporadaInicial);
    const texts: StudioText[] = next?.laminas.map(lamina => ({ ...emptyText, title: id === 'agenda-semanal' ? lamina.nombre === 'Portada' ? 'Agenda' : 'Agenda semanal' : id === 'agenda-diaria' ? 'Agenda diaria' : '', ...(id === 'agenda-diaria' ? { secciones: [] } : {}), ...(lamina.variante === 2 ? { seccionesDias: Array.from({ length: 7 }, () => []) } : {}) })) ?? [];
    const agenda = texts.find((_, index) => next?.laminas[index].textos.rows?.origen === 'precargado');
    setDayDrafts(lineasSemana(agenda?.rows ?? '').map(lineas => lineas.join('\n')));
    setDayHeaders(monday ? cabecerasSemana(monday) : ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
    setWeeklyTexts(texts); setText(texts[0] ?? { ...emptyText });
    ajustarFormato(next?.destino ?? destinoPlantilla('M01'));
    setTemplate(next?.laminas[0].plantilla ?? 'M01'); setVariant(next?.laminas[0].variante ?? 0); setFormat(next?.laminas[0].formato ?? '4-5');
    setYoutube(false); setVeloBurdeosYoutube(false); setDirectoYoutube(false); setEncuadreYoutube({ zoom: 1, positionX: 50, positionY: 18 });
    setComposicionCulto('sangre'); setProgramaCulto(null); setLaminaCulto(0); setEmblemaParroquial('ninguno'); setDetalle(DETALLE_INICIAL); setDetalleImagen(null);
    setVistaActual(abrirEditor ? 'editor' : 'inicio');
    setAssetVersion(previous => previous + 1);
    setStatus(id === 'culto-titular' ? 'Culto con Titular creado. Completa los datos confirmados y elige una fotografía.' : id === 'convocatoria' ? 'Convocatoria creada. Elige la fecha y revisa todos los datos del acto antes de descargar.' : id === 'agenda-diaria' ? 'Agenda diaria creada. Revisa el horario, la atención y los actos antes de descargar. Solo se incorporan atención y cultos de una semana coincidente disponible en esta sesión.' : next ? 'Agenda creada. Añade los actos confirmados de la semana.' : abrirEditor ? 'Composición libre preparada. Elige la plantilla oficial y completa el contenido aprobado.' : 'Estudio preparado. Guarda el proyecto para conservarlo en este navegador entre sesiones.');
    if (abrirEditor) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0 });
        document.getElementById('editor-title')?.focus();
      });
    }
  }
  function requestModel(id: string, trigger: HTMLButtonElement) {
    galleryTrigger.current = trigger;
    ultimoOrigen.current = trigger.id || (id === 'blank' ? 'composicion-libre' : 'modelo-' + id);
    cambio.solicitar(modelos.find(item => item.id === id)?.nombre ?? 'una composición libre', () => startModel(id, true), trigger);
  }
  function abrirLibre(plantillaInicial?: TemplateId, disparadorId = 'composicion-libre') {
    ultimoOrigen.current = disparadorId;
    startModel('blank', true);
    if (plantillaInicial) {
      setTemplate(plantillaInicial);
      setVariant(0);
      setTema(undefined);
      setFormat(destinoPlantilla(plantillaInicial).recomendado);
    }
  }
  function volverInicio() {
    startModel('blank', false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      document.getElementById(ultimoOrigen.current)?.focus();
    });
  }
  function chooseSlide(index: number) {
    if (!model) return;
    const lamina = model.laminas[index];
    setSlide(index); setText(slideTexts[index]); setTemplate(lamina.plantilla); setVariant(lamina.variante); setFormat(lamina.formato);
  }
  function changeWeek(value: string) {
    if (!model || !value) return;
    const monday = fechaLocal(lunesDeSemana(leerFecha(value)));
    const changedDates: string[] = [];
    if (monday !== week) {
      const previousHeaders = week ? cabecerasSemana(week) : ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], nextHeaders = cabecerasSemana(monday);
      const headers = dayHeaders.map((header, index) => {
        if (header === previousHeaders[index]) return nextHeaders[index];
        changedDates.push(`la cabecera de ${previousHeaders[index]}`);
        return header;
      });
      const texts = model.laminas.map((lamina, index) => {
        const original = textosLamina(lamina, week);
        for (const [campo, fuente] of Object.entries(lamina.textos)) {
          if (fuente.origen === 'generado' && slideTexts[index][campo as FieldId] !== original[campo as FieldId]) changedDates.push(`${lamina.nombre}: ${fields[campo as FieldId].label}`);
        }
        // El horario de apertura se conserva tal como esté: solo cambia a mano o con el selector.
        return { ...actualizarSemana(lamina, slideTexts[index], monday, week, headers, dayDrafts.map(valor => valor.split('\n'))), ...(lamina.variante === 2 ? { openingHours: slideTexts[index].openingHours } : {}) };
      });
      setDayHeaders(headers);
      setWeek(monday); setSlideTexts(texts); setText(texts[slide]); setReviewed(false);
    }
    const notice = changedDates.length ? ` Has cambiado a mano las fechas de ${changedDates.join('; ')}; revísalas para la nueva semana.` : '';
    setStatus((value !== monday ? 'La fecha elegida no es lunes. Se ha ajustado al lunes ' + monday + '.' : 'Semana seleccionada: ' + monday + '.') + notice);
  }
  function cargarSemanaHabitual() {
    if (!week || seriesView) return;
    const fuente = modelos.find(item => item.id === 'agenda-semanal')!.laminas[1].textos.rows;
    if (fuente?.origen !== 'precargado') return;
    if ((weeklyTexts[1].rows.trim() || weeklySections.some(secciones => secciones.length)) && !window.confirm('Se sustituirán las secciones y los actos de los siete días por los habituales. Se conservan las fechas, cabeceras y demás textos. ¿Quieres continuar?')) return;
    const seccionesDias = fuente.dias.map((lineas, indice) => seccionesDeLineas([...lineas], 'dia-' + indice));
    const borradores = fuente.dias.map(lineas => lineas.join('\n'));
    const textos = weeklyTexts.map((item, indice) => indice === 1 ? { ...item, seccionesDias, rows: filasSemana(week, fuente.dias, dayHeaders) } : item);
    setDayDrafts(borradores); setWeeklyTexts(textos); setText(textos[slide]); setReviewed(false);
    setStatus('Actos habituales cargados para revisar. Comprueba cada día y marca la revisión antes de descargar.');
  }
  function ajustarFormato(perfil: PerfilDestino) {
    if (!formatosPermitidos(perfil).includes(format)) {
      setFormat(perfil.recomendado);
      setAvisoFormato('Formato ajustado a ' + (perfil.recomendado === '4-5' ? 'Publicación 4:5' : 'Historia 9:16') + ', recomendado para este destino.');
    } else setAvisoFormato('');
  }
  function cambiarVariante(valor: number, disparador: HTMLElement) {
    if (valor === variant) return;
    if (!model && libres.laminas.length > 1) {
      if (!admiteFormatoLibre({ template, variant: valor }, format)) { setAvisoFormato('Esta variante no admite el formato común del proyecto. Cambia el formato o elige otra variante.'); return; }
      setVariant(valor); setAvisoFormato(''); return;
    }
    cambio.solicitar(selected.variants[valor], () => { startModel('blank'); setTemplate(template); setVariant(valor); setTema(undefined); setFormat(destinoPlantilla(template, valor).recomendado); }, disparador);
  }
  function chooseTemplate(id: TemplateId, disparador: HTMLElement) {
    if (id === template && !model) return;
    if (!model && libres.laminas.length > 1) {
      if (!admiteFormatoLibre({ template: id, variant: 0 }, format)) { setAvisoFormato('Esta plantilla no admite el formato común del proyecto. Cambia el formato o elige otra plantilla.'); return; }
      setTemplate(id); setVariant(0); setTema(undefined); setAvisoFormato(''); return;
    }
    cambio.solicitar(templates.find(item => item.id === id)!.name, () => { startModel('blank'); setTemplate(id); setTema(undefined); setFormat(destinoPlantilla(id).recomendado); }, disparador);
  }
  function changeDay(value: string) {
    if (!value) return;
    const original = textosAgendaDiaria(day, season, weeklySession);
    const generated = textosAgendaDiaria(value, season, weeklySession);
    const next = { ...text };
    const preserved: string[] = [];
    for (const id of ['details', 'openingHours', 'body', 'rows'] as const) {
      if (!text[id] || text[id] === original[id]) next[id] = generated[id];
      else preserved.push(etiquetasDiarias[id]!);
    }
    next.secciones = JSON.stringify(text.secciones) === JSON.stringify(original.secciones) ? generated.secciones : text.secciones?.map(item => {
      const anterior = original.secciones?.find(seccion => seccion.id === item.id);
      const actual = generated.secciones?.find(seccion => seccion.id === item.id);
      if (anterior && actual && JSON.stringify(item) === JSON.stringify(anterior)) return actual;
      preserved.push(item.titulo || 'sección sin título'); return item;
    });
    setDay(value); setText(next); setSlideTexts([next]);
    setStatus('Día seleccionado: ' + value + '. Revisa la atención y los actos.' + (preserved.length ? ' Se conservan las ediciones manuales de ' + preserved.join(', ') + '; revísalas o restaura el texto del modelo.' : ''));
  }
  function changeConvocatoriaDate(value: string) {
    const manual = !!text.details && text.details !== fechaConvocatoria(day);
    const next = { ...text, details: manual ? text.details : fechaConvocatoria(value) };
    setDay(value); setText(next); setSlideTexts(previous => culto ? previous.map(() => next) : [next]);
    setStatus(manual ? 'Has cambiado la fecha a mano; se conserva. Revísala o restaura el texto del modelo para el día elegido.' : 'Fecha del acto actualizada. Revisa los datos antes de descargar.');
  }
  function changeField(id: FieldId, value: string) {
    const next = { ...text, [id]: value };
    setText(next);
    if (model) setSlideTexts(previous => previous.map((item, index) => (culto || index === slide) ? next : item));
  }
  function changeSections(secciones: Seccion[], indice?: number) {
    let next: StudioText = { ...text, secciones };
    if (indice !== undefined) {
      const dias = weeklySections.map((item, i) => i === indice ? secciones : item);
      const borradores = dias.map(item => item.map(lineaSeccion).join('\n'));
      setDayDrafts(borradores);
      next = { ...text, seccionesDias: dias, rows: filasSemana(week, borradores.map(valor => valor.split('\n')), dayHeaders) };
    }
    setText(next);
    setSlideTexts(previous => previous.map((item, index) => index === slide ? next : item));
  }
  function changeDayHeader(index: number, value: string) {
    const headers = dayHeaders.map((header, i) => i === index ? value : header);
    setDayHeaders(headers);
    changeField('rows', filasSemana(week, dayDrafts.map(valor => valor.split('\n')), headers));
  }
  function changeSeason(value: Temporada) {
    if (!daily && !week) { setStatus('Elige la semana antes de aplicar el horario de temporada. Se conserva el texto manual.'); return; }
    setHorarioConfirmado(true);
    setSeason(value);
    if (daily) {
      const horario = day ? horarioDia(day, value) : '';
      const next = { ...text, openingHours: horario, secciones: text.secciones?.map(item => item.tipo === 'templo' ? { ...item, texto: horario } : item) };
      setText(next); setSlideTexts([next]); return;
    }
    const texts = slideTexts.map((item, index) => {
      if (model?.laminas[index].variante !== 2) return item;
      const seccionesDias = item.seccionesDias?.map((secciones, dia) => secciones.map(seccion => seccion.tipo === 'templo' && !seccion.historica
        ? { ...seccion, texto: horarioDia(diasDeSemana(week)[dia], value) } : seccion));
      const rows = seccionesDias ? filasSemana(week, seccionesDias.map(secciones => secciones.map(lineaSeccion)), dayHeaders) : item.rows;
      return { ...item, openingHours: temporadas[value], seccionesDias, rows };
    });
    const agenda = texts.find((_, index) => model?.laminas[index].variante === 2);
    if (agenda) setDayDrafts((agenda.seccionesDias ?? []).map(secciones => secciones.map(lineaSeccion).join('\n')));
    setSlideTexts(texts); setText(texts[slide]);
  }
  function showWeekly() {
    ajustarFormato(modelos.find(item => item.id === 'agenda-semanal')!.destino);
    setSeriesView(false); setConfirmSeries(false);
    const lamina = modelos.find(item => item.id === 'agenda-semanal')!.laminas[weeklySlide];
    setText(weeklyTexts[weeklySlide]); setTemplate(lamina.plantilla); setVariant(lamina.variante); setFormat(lamina.formato);
  }
  function showSeries(index = seriesSlide) {
    ajustarFormato(modeloDiarias.destino);
    setSeriesView(true); setSeriesSlide(index); setText(seriesTexts[index]);
    setTemplate('M07'); setVariant(0); setFormat('9-16');
  }
  function generateSeries() {
    ajustarFormato(modeloDiarias.destino);
    setSeriesDates(diasDeSemana(week)); setSeriesTexts(seriesOriginals.map(item => ({ ...item })));
    setSeriesSource(sourceKey); setSeriesSlide(0); setSeriesView(true); setConfirmSeries(false);
    setText({ ...seriesOriginals[0] }); setTemplate('M07'); setVariant(0); setFormat('9-16');
    setStatus('Siete agendas diarias creadas. Revisa cada día antes de descargar.');
  }
  const [seriesProblems, setSeriesProblems] = useState<{ index: number; message: string }[]>([]);
  const seriesRenderKey = JSON.stringify([seriesTexts, assetVersion, nivelVelo, temaActual, emblemaParroquial, detalle]);
  useEffect(() => {
    if (!base || !root.current || !seriesTexts.length) return;
    const texts = (JSON.parse(seriesRenderKey) as [StudioText[]])[0];
    const target = document.createElement('canvas');
    try {
      const problems = texts.flatMap((item, index) => {
        const warnings = renderComposition(target, { template: 'M07', variant: 0, format: '9-16', text: item, tema: temaActual, zoom: 1, positionY: 50, opacity: .88, credit: '', nivelVelo, emblemaParroquial, detalle }, { ...base.assets, texture: customTexture ?? base.assets.texture, detalle: detalleImagen }, readPalette(root.current!), base.fonts);
        if (!item.title.trim()) warnings.push({ field: 'title', message: 'Escribe el titular aprobado.' });
        return warnings.map(problem => ({ index, message: modeloDiarias.laminas[index].nombre + ': ' + problem.message }));
      });
      setSeriesProblems(problems);
    } finally { liberarLienzo(target); }
  }, [seriesRenderKey, base, customTexture, detalleImagen, nivelVelo, seriesTexts.length, temaActual, emblemaParroquial, detalle]);

  async function downloadSeries(escala = 1) {
    if (!base || !root.current || !ready || exporting || seriesProblems.length) return;
    await exportar(async (informarProgreso) => {
      // Se comprueban y codifican los siete antes de iniciar la primera descarga.
      const files: { blob: Blob; nombre: string }[] = [];
      for (const [index, item] of seriesTexts.entries()) {
        const target = document.createElement('canvas');
        try {
          const warnings = renderComposition(target, { ...composition, template: 'M07', variant: 0, format: '9-16', text: item }, { ...base.assets, texture: customTexture ?? base.assets.texture, detalle: detalleImagen }, readPalette(root.current!), base.fonts, escala);
          if (warnings.length || !item.title.trim()) throw new Error(modeloDiarias.laminas[index].nombre + ': revisa el contenido antes de descargar.');
          informarProgreso(files.length + 1, seriesTexts.length);
          const blob = await prepararPNG(target, 'PNG vacío');
          files.push({ blob, nombre: nombreDiaria(seriesDates[index]) });
        } finally { liberarLienzo(target); }
      }
      return { archivos: files, estado: 'Siete PNG preparados. Comprueba los archivos guardados; también puedes descargar el ZIP o cada lámina.' };
    }, { escala, mensajeError: 'No se han podido preparar las siete descargas.' });
  }
  async function abrirFotoVisual(pos: number, archivo?: File) {
    const solicitud = ++photoRequest.current;
    setLoadingPhoto(true); setError('');
    try {
      const imagen = archivo ? await localImage(archivo) : await loadImage(defaultPhoto);
      if (solicitud !== photoRequest.current) { liberarImagen(imagen); return; }
      if (pos === 0) { setPhoto(imagen); setPhotoName(archivo?.name ?? 'Encarnación · archivo'); }
      else {
        setFotosAdicionales(anterior => [0, 1].map(i => i === pos - 1 ? imagen : anterior[i] ?? null));
        setNombresAdicionales(anterior => [0, 1].map(i => i === pos - 1 ? archivo?.name ?? 'Encarnación · archivo' : anterior[i] ?? 'Ninguna fotografía seleccionada'));
      }
      setAssetVersion(v => v + 1);
    } catch (error) { if (solicitud === photoRequest.current && !cargaCancelada(error)) setError(imageError(error)); }
    finally { if (solicitud === photoRequest.current) setLoadingPhoto(false); }
  }
  function retirarFotoVisual(pos: number) {
    ++photoRequest.current; cancelarImagenesLocales(); setLoadingPhoto(false);
    if (!pos) { setPhoto(null); setPhotoName('Ninguna fotografía seleccionada'); }
    else { setFotosAdicionales(anterior => anterior.map((foto, i) => i === pos - 1 ? null : foto)); setNombresAdicionales(anterior => anterior.map((nombre, i) => i === pos - 1 ? 'Ninguna fotografía seleccionada' : nombre)); }
    setAssetVersion(v => v + 1);
  }
  async function chooseImage(file: File | undefined, texture = false) {
    if (!file) return;
    const request = texture ? ++textureRequest.current : ++photoRequest.current;
    if (texture) setLoadingTexture(true); else setLoadingPhoto(true);
    setError('');
    try {
      const image = await localImage(file);
      if (request !== (texture ? textureRequest.current : photoRequest.current)) { liberarImagen(image); return; }
      if (texture) { setCustomTexture(image); setTextureName(file.name); setFondoId('propio'); if (template === 'M08' || culto) setFondoLiso(false); }
      else { setPhoto(image); setPhotoName(file.name); if (!conservarEncuadreFicha.current) { setEncuadresCulto({ '4-5': { zoom: 1, positionX: 50, positionY: 18 }, '9-16': { zoom: 1, positionX: 50, positionY: 18 } }); if (!culto) setCredit(''); setIsTitular(false); setZoom(1); setPositionX(50); setPosicionXM04(50); setPositionY(50); setPosicionM04(35); } conservarEncuadreFicha.current = false; }
      setAssetVersion(previous => previous + 1);
      setStatus('Fotografía abierta en este dispositivo. No se ha enviado al servidor.');
    } catch (reason) {
      if (request !== (texture ? textureRequest.current : photoRequest.current)) return;
      if (cargaCancelada(reason)) return;
      setError(imageError(reason) + (texture ? ' El fondo anterior se conserva.' : photo ? ' La fotografía anterior se conserva.' : ' No se ha cargado ninguna fotografía nueva.'));
    }
    finally {
      if (texture && request === textureRequest.current) setLoadingTexture(false);
      if (!texture && request === photoRequest.current) setLoadingPhoto(false);
    }
  }
  async function chooseBackground(fondo: Fondo) {
    cancelarImagenesLocales();
    const request = ++textureRequest.current;
    setLoadingTexture(true); setError('');
    try {
      await esperarImagenesLocales();
      const image = textureCache.current.get(fondo.id) ?? await loadImage(fondo.ruta);
      if (request !== textureRequest.current) return;
      textureCache.current.set(fondo.id, image);
      setCustomTexture(image); setFondoId(fondo.id); setTextureName(fondo.nombre);
      if (template === 'M08' || culto) setFondoLiso(false);
      setAssetVersion(previous => previous + 1);
      setStatus('Fondo seleccionado: ' + fondo.nombre + '. Se aplica a todas las láminas.');
    } catch {
      if (request === textureRequest.current) setError('No se ha podido abrir el fondo. Vuelve a elegirlo. El fondo anterior se conserva.');
    } finally {
      if (request === textureRequest.current) setLoadingTexture(false);
    }
  }
  async function chooseOfficialPhoto() {
    cancelarImagenesLocales();
    const request = ++photoRequest.current; setLoadingPhoto(true); setError('');
    try {
      await esperarImagenesLocales();
      const image = await loadImage(defaultPhoto);
      if (request !== photoRequest.current) return;
      if (!conservarEncuadreFicha.current) setEncuadresCulto({ '4-5': { zoom: 1, positionX: 50, positionY: 18 }, '9-16': { zoom: 1, positionX: 50, positionY: 18 } });
      setPhoto(image); setPhotoName('Nuestra Señora de la Encarnación · octubre de 2026'); if (!conservarEncuadreFicha.current) { setCredit(officialCredit); setIsTitular(true); setZoom(1); setPositionX(50); setPosicionXM04(50); setPositionY(15); setPosicionM04(35); } conservarEncuadreFicha.current = false; setAssetVersion(previous => previous + 1);
    } catch { if (request === photoRequest.current) setError('No se ha podido abrir la fotografía del archivo. Prueba de nuevo o elige una fotografía local.' + (photo ? ' La fotografía anterior se conserva.' : '')); }
    finally { if (request === photoRequest.current) setLoadingPhoto(false); }
  }
  function dropPhoto(event: DragEvent) { event.preventDefault(); void chooseImage(event.dataTransfer.files[0]); }

  async function download(jpg = false, escala = 1) {
    if (!base || !canvas.current || !ready || validation.length || rendered.warnings.length || exporting) return;
    const exportFilename = jpg ? filename.replace(/\.png$/i, '.jpg') : filename;
    await exportar(async (informarProgreso) => {
      const snapshot = document.createElement('canvas');
      try {
        const avisos = renderComposition(snapshot, composition, { ...base.assets, photo, fotosVisuales: fotosAdicionales, filigrana: filigrana.imagen, texture: customTexture ?? base.assets.texture, detalle: detalleImagen }, readPalette(root.current!), base.fonts, escala);
        if (avisos.length) throw new Error('Revisa los textos antes de descargar.');
        informarProgreso(1, 1);
        const blob = esYoutube ? await prepararImagenYoutube(snapshot, jpg) : await prepararPNG(snapshot, 'No se puede preparar la imagen.', jpg ? 'image/jpeg' : 'image/png', 1);
        if (esYoutube && superaLimiteYoutube(blob)) { setPngYoutubeGrande(renderKey); }

        return { archivos: [{ blob, nombre: exportFilename }], estado: `PNG preparado: ${exportFilename} · ${width} × ${height} px. Las guías no forman parte del archivo.` };
      } finally { liberarLienzo(snapshot); }
    }, { escala, mensajeError: 'No se ha podido descargar el PNG. Prueba de nuevo con una foto más pequeña y permite las descargas de este sitio.', detalleError: esYoutube });
  }

  async function descargarConjunto(escala = 1) {
    if (!model || !base || !root.current || !ready || exporting || validation.length || rendered.warnings.length) return;
    await exportar(async (informarProgreso) => {
      if (modelId === 'agenda-semanal' && !reviewed) throw new Error('Revisa los actos de la semana y marca la casilla de revisión antes de descargar el conjunto.');
      if (culto && !photo) throw new Error('La portada necesita una fotografía antes de descargar el conjunto.');
      const archivos: { blob: Blob; nombre: string }[] = [];
      const piezas = piezasConjunto;
      for (const { pieza, nombre } of piezas) {
        const destino = document.createElement('canvas');
        try {
          const avisos = renderComposition(destino, pieza, { ...base.assets, photo, fotosVisuales: fotosAdicionales, texture: customTexture ?? base.assets.texture, filigrana: filigrana.imagen, detalle: detalleImagen }, readPalette(root.current!), base.fonts, escala);
          if (avisos.length || !pieza.text.title.trim()) throw new Error(nombre + ': ' + (avisos.map(aviso => aviso.message).join(' ') || 'Escribe el titular aprobado.'));
          informarProgreso(archivos.length + 1, piezas.length);
          const blob = await prepararPNG(destino, 'PNG vacío');
          archivos.push({ blob, nombre });
        } finally { liberarLienzo(destino); }
      }
      return { archivos, estado: `${archivos.length} PNG preparados. Comprueba los archivos guardados; también puedes descargar el ZIP o cada lámina.` };
    }, { escala, mensajeError: 'No se puede preparar la descarga conjunta.' });
  }


  const piezasConjunto: { pieza: Composition; nombre: string }[] = !model ? [] : culto
        ? (['4-5', '9-16'] as const).flatMap(formato => (programaCulto ? [0, 1] : [0]).map(pagina => ({
          pieza: { ...composition, cultoYoutube: undefined, format: formato, ...encuadresCulto[formato], filigrana: !!pagina && filigrana.activa, credit: pagina ? '' : credit, ...(programaCulto ? { cultoCarrusel: { pagina } } : {}) },
          nombre: nombreSerie(model, { ...model.laminas[0], formato, sufijo: pagina ? '02-programa' : model.laminas[0].sufijo }, day),
        })))
        : model.laminas.map((lamina, indice) => ({ pieza: { ...composition, template: lamina.plantilla, variant: lamina.variante, format: lamina.formato, text: weeklyTexts[indice] }, nombre: nombreSerie(model, lamina, week) }));

  const claveConjunto = JSON.stringify([piezasConjunto, assetVersion, reviewed]);
  const [revisionConjunto, setRevisionConjunto] = useState<{ clave: string; avisos: string[] }>({ clave: '', avisos: [] });
  useEffect(() => {
    if (!base || !root.current || !model || seriesView || !(culto || modelId === 'agenda-semanal')) return;
    const frame = requestAnimationFrame(() => {
      const auxiliar = document.createElement('canvas');
      try {
        const avisos = piezasConjunto.flatMap(({ pieza, nombre }) => {
          const resultado = renderComposition(auxiliar, pieza, { ...base.assets, photo, fotosVisuales: fotosAdicionales, texture: customTexture ?? base.assets.texture, filigrana: filigrana.imagen, detalle: detalleImagen }, readPalette(root.current!), base.fonts);
          return [...resultado.map(p => nombre + ': ' + p.message), ...(!pieza.text.title.trim() ? [nombre + ': falta el titular.'] : []), ...(culto && !photo ? ['Falta la fotografía del Titular.'] : [])];
        });
        if (modelId === 'agenda-semanal' && !reviewed) avisos.push('Revisa los actos de la semana.');
        setRevisionConjunto({ clave: claveConjunto, avisos });
      } catch { setRevisionConjunto({ clave: claveConjunto, avisos: ['No se ha podido validar el conjunto. Revisa las imágenes.'] }); }
      finally { liberarLienzo(auxiliar); }
    });
    return () => cancelAnimationFrame(frame);
    // La clave recoge todas las piezas y la versión de sus recursos locales.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveConjunto, base, modelId, seriesView, culto, editorGuiado]);
  const conjuntoBloqueado = (culto || modelId === 'agenda-semanal') && (revisionConjunto.clave !== claveConjunto || revisionConjunto.avisos.length > 0);
  const panelDescarga: OpcionesPanelDescarga = {
    total: esYoutube ? 1 : !model ? libres.laminas.length : seriesView ? 7 : culto ? (programaCulto ? 4 : 2) : modelId === 'agenda-semanal' ? model.laminas.length : 1, bloqueado: !ready || exporting || validation.length > 0 || rendered.warnings.length > 0,
    bloqueadoTodas: !ready || exporting || (!model ? !libresValidadas || incidenciasLibres.some(a => a.length) : seriesView ? seriesProblems.length > 0 : conjuntoBloqueado || validation.length > 0 || rendered.warnings.length > 0), ocupado: exporting, progreso,
    estado: status, error, altaResolucion, cambiarResolucion, descargar: (todas, escala) => esYoutube ? download(false, 1) : todas ? !model ? descargarLibres(escala) : seriesView ? downloadSeries(escala) : descargarConjunto(escala) : download(false, escala),
    resolucion: ready ? rendered.warnings : undefined, ayuda: culto ? 'Publicación (4:5) e historia (9:16)' : undefined,
  };
  const descargaYoutube = <DescargaYoutube bloqueado={panelDescarga.bloqueado} ocupado={exporting} progreso={progreso} grande={pngYoutubeGrande === renderKey} descargar={jpg => void download(jpg, 1)} />;
  if (editorGuiado) {
    const Editor = editoresGuiados[editorGuiado];
    return <div ref={root} className={styles.studio}>{error && <p role="alert" className={styles.notice}>{error}</p>}<Editor key={editorVersion} temaInicial={temaInicialEditor} onRestart={reiniciarEditor} base={base} abrirFoto={localImage} onBack={() => { setEditorGuiado(null); requestAnimationFrame(() => document.getElementById('modelo-' + editorGuiado)?.focus()); }} /></div>;
  }
  const marcas = rendered.key === renderKey ? rendered.warnings.flatMap(problem => problem.marca ? [problem.marca] : []) : [];
  if (vistaActual === 'inicio') {
    const modelosVisibles = modelos.filter(item => item.id === 'miniatura-youtube' ? filtroDestino === 'todas' : coincideDestino(item.destino));
    const plantillasLibres = templates.filter(item => item.id !== 'M07' && item.id !== 'M08' && coincideDestino(item.destino));
    return (
      <div ref={root} className={styles.studio}>
        <a className={styles.skip} href="#modelos-inicio">Saltar a los modelos</a>
        <header className={styles.header}>
          <div className={styles.brand}><span aria-hidden="true" className={styles.brandMark}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/institucional/escudo.webp" alt="" className={styles.brandCrest} />
          <span className={styles.gold}>|</span></span><div><h1>Estudio de Redes</h1><p>@sagradacenadesevilla</p></div></div>
          <div className={styles.headerNote}><span>COMUNICACIÓN · HERRAMIENTA INTERNA</span><p>Una identidad. Cada publicación.</p></div>
        </header>
        <main id="modelos-inicio" className={styles.inicio}>
          <TrabajosGuardados abrir={proyecto => cambio.solicitar(proyecto.nombre, () => { startModel(proyecto.modelo === 'libre' ? 'blank' : proyecto.modelo); proyectos.abrir(proyecto); })} />
          <div className={styles.inicioCabecera}>
            <div>
              <div className={styles.sectionHeading}><span>01</span><h2>¿Qué vas a publicar?</h2></div>
              <p className={styles.intro}>Elige un modelo editorial de la Hermandad para abrir su editor. Tus fotografías y textos permanecen en este navegador. Guarda el proyecto para retomarlo otro día.</p>
            </div>
            <div className={styles.inicioControles}>
              <label className={styles.field}>Destino de modelos y plantillas<select aria-label="Destino de modelos y plantillas" value={filtroDestino} onChange={event => cambiarFiltro(event.target.value as Destino | 'todas')}><option value="todas">Todas</option><option value="publicacion">Publicación</option><option value="historia">Historia</option></select></label>
              <a className={styles.quickGuide} href="/guia-comunicacion.html" target="_blank" rel="noreferrer" aria-label="Guía rápida (se abre en otra pestaña)">Guía rápida</a>
            </div>
          </div>
          <p className={styles.help}>Las miniaturas son muestras orientativas sin validez editorial.</p>
          <div className={styles.inicioGallery}>
            {modelosVisibles.map(item => <button id={"modelo-" + item.id} key={item.id} type="button" className={styles.modelCard + (item.id === 'convocatoria' ? ' ' + styles.convocatoriaCard : '')} onClick={event => requestModel(item.id, event.currentTarget)}>
              <ModelThumbnail base={base} composition={{ ...(item.id === 'miniatura-youtube' ? { miniaturaYoutube: { composicion: 'heraldica' as const, distintivo: '' as const } } : {}), ...(item.id === 'acto-cultural' ? { actoCultural: { datos: muestraActoCultural, pagina: 0 }, fondoLiso: true } : {}), ...(item.id === 'comunicado' ? { comunicado: { datos: muestraComunicado, pagina: 0 } } : {}), ...(item.id === 'itinerario' ? { itinerario: muestraItinerario } : {}), ...(item.id === 'necrologica' ? { necrologica: muestraNecrologica } : {}), ...(item.id === 'carrusel-editorial' ? { carruselEditorial: { lamina: muestraCarruselEditorial, pagina: 0, total: 5 } } : {}), ...(item.id === 'agenda-culto' ? { agendaCulto: { tramos: tramosMuestraAgenda } } : {}), ...(item.id === 'evento-externo' ? { externo: { blanco: false }, fondoLiso: true } : {}), ...(item.id === 'campana' ? { campana: { modo: 'entera' as const }, fondoLiso: false } : {}), ...(item.id === 'domingo-oracion' ? { domingo: { pagina: 0, doble: false } } : {}), ...(item.id === 'cronica' ? { cronica: { pagina: 0, total: 1 } } : {}), ...(item.id === 'evento-inscripcion' ? { evento: { ...eventoInicial('2026-12-04'), titulo: 'Evento de muestra', modoImagen: 'encuadre' as const }, filigrana: true } : {}), ...(item.id === 'culto-titular' ? { cultoComposicion: 'banda' as const } : {}), tema: item.tema, cultoTitular: item.id === 'culto-titular', template: item.laminas[0].plantilla, variant: item.laminas[0].variante, format: (item.id === 'acto-cultural' || item.id === 'comunicado' || item.id === 'itinerario' || item.id === 'necrologica' || item.id === 'carrusel-editorial' || item.id === 'agenda-culto' || item.id === 'evento-externo' || item.id === 'campana' || item.id === 'convocatoria' || item.id === 'evento-inscripcion' || item.id === 'cronica' || item.id === 'domingo-oracion') && filtroDestino === 'historia' ? '9-16' : item.laminas[0].formato, text: item.id === 'miniatura-youtube' ? { ...emptyText, title: 'Patrimonio de la Sagrada Cena' } : item.id === 'portada-reel' ? muestra('M06') : item.id === 'agenda-culto' ? { ...emptyText, ...muestraAgendaCulto } : item.id === 'campana' ? { ...textosMuestra(item.laminas[0], '2026-12-04'), title: 'Campaña' } : item.id === 'agenda-diaria' ? muestra('M07') : item.id === 'culto-titular' ? { ...textosMuestra(item.laminas[0], '2026-12-04'), title: titularesCulto[3] } : textosMuestra(item.laminas[0], '2026-12-04'), zoom: 1, positionY: item.id === 'culto-titular' ? 18 : 50, opacity: .88, credit: '' }} />
              {item.id === 'convocatoria' && filtroDestino === 'todas' && <ModelThumbnail base={base} composition={{ template: 'M08', variant: 0, format: '9-16', text: textosMuestra(item.laminas[0], '2026-12-04'), zoom: 1, positionY: 50, opacity: .88, credit: '' }} />}
              <strong>{item.nombre}</strong>
              <span>Úsala para {usos[item.id]}</span>
              <span className={styles.destinoTag}>{item.id === 'miniatura-youtube' ? 'YouTube · 16:9' : etiquetaDestino(item.destino)}</span>
              <span>{item.descripcion}</span>
            </button>)}
          </div>
          <section className={styles.libreSection} aria-labelledby="libre-titulo">
            <div className={styles.libreCabecera}>
              <div>
                <h3 id="libre-titulo">Composición libre</h3>
                <p className={styles.help}>Combina varias láminas, cada una con su propia plantilla, entre los modelos oficiales y las composiciones visuales.</p>
              </div>
              <button id="composicion-libre" type="button" className={styles.secondary} onClick={() => abrirLibre(undefined, 'composicion-libre')}>Abrir composición libre</button>
            </div>
            <details className={styles.libreDetails}>
              <summary>Ver y elegir una plantilla</summary>
              <div>
              {gruposPlantillas.map(grupo => <section key={grupo.nombre} aria-label={grupo.nombre}><h4>{grupo.nombre}</h4>
              <div className={styles.libreGallery}>
                {plantillasLibres.filter(item => (grupo.ids as readonly string[]).includes(item.id)).map(item => <button id={'plantilla-libre-' + item.id} key={item.id} type="button" className={styles.modelCard} onClick={() => abrirLibre(item.id, 'plantilla-libre-' + item.id)}>
                  <ModelThumbnail base={base} composition={{ template: item.id, variant: 0, format: item.destino.recomendado, text: muestra(item.id), zoom: 1, positionY: 50, opacity: .88, credit: '' }} />
                  <strong>{item.id} · {item.name}</strong>
                  <span>{esPlantillaVisual(item.id) ? 'Composición genérica para cualquier contenido.' : `Úsala para ${usos[item.id]}`}</span>
                  <span className={styles.destinoTag}>{etiquetaDestino(item.destino)} · Recomendado: {item.destino.recomendado === '4-5' ? '4:5' : '9:16'}</span>
                </button>)}
              </div></section>)}
              </div>
            </details>
          </section>
          {error && <p role="alert" className={styles.notice}>{error}</p>}
          <p role="status" className={styles.status}>{status}</p>
        </main>
        <footer className={styles.footer}><span>Hermandad de la Sagrada Cena de Sevilla</span><span>Uso interno · los proyectos guardados permanecen en este navegador</span></footer>
      </div>
    );
  }
  return (
    <div ref={root} className={styles.studio}>
      <a className={styles.skip} href="#lienzo">Saltar a la vista previa</a>
      <header className={styles.header}>
        <div className={styles.brand}><span aria-hidden="true" className={styles.brandMark}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/institucional/escudo.webp" alt="" className={styles.brandCrest} />
          <span className={styles.gold}>|</span></span><div><h1>Estudio de Redes</h1><p>@sagradacenadesevilla</p></div></div>
        <div className={styles.headerNote}><span>COMUNICACIÓN · HERRAMIENTA INTERNA</span><p>Una identidad. Cada publicación.</p></div>
      </header>
      <MarcoEditor modeloSecciones={modelId ?? 'libre'} incidenciasSecciones={messages.flatMap(aviso => controls(aviso).map(campo => ({ campo, mensaje: aviso.message })))} descarga={esYoutube ? descargaYoutube : <PanelDescarga {...panelDescarga} compacto />} ficha={ficha} acciones={<>
        <button type="button" className={styles.secondary} onClick={event => cambio.solicitar('el inicio', volverInicio, event.currentTarget)}>← Cambiar modelo</button>
        <span className={styles.activeModelBadge}>{model ? model.nombre : 'Composición libre'}</span>

        {cambio.dialogo}
      </>} reinicio={<button type="button" id="empezar-nuevo" className={styles.secondary} onClick={event => cambio.solicitar(model?.nombre ?? selected.name, () => { if (model) startModel(modelId!); else { startModel('blank'); setTemplate(template); setVariant(variant); setTema(undefined); setFormat(destinoPlantilla(template, variant).recomendado); } }, event.currentTarget)}>Empezar de nuevo</button>} tipo="texto">
        <section className={styles.editor} aria-labelledby="editor-title">
        <ControlesSecciones />
          <div className={styles.sectionHeading}><span>01</span><h2 id="editor-title" tabIndex={-1}>{model ? model.nombre : 'Composición libre'}</h2></div>

          <p className={styles.intro}>{model?.descripcion || 'Elige la plantilla oficial y su variante para componer una pieza a medida. Guarda el proyecto para conservar tus fotos y textos en este navegador.'}</p>

          {!model && <SelectorLaminasLibres modificadas={ficha.laminasModificadas} libres={libres} formato={format} incidencias={incidenciasLibres} ocupado={exporting || loadingPhoto || loadingTexture} />}
          {culto && <PlantillaActo cambio={cambio} aplicar={nombre => { const estructura = estructuraActo(nombre); setDay(''); setText(estructura.texto); setWeeklyTexts([estructura.texto, estructura.texto]); setProgramaCulto(estructura.programa); diaPrograma.current = estructura.programa?.dias.length ?? 1; ficha.reiniciar(); setLaminaCulto(0); }} />}
          {model && !daily && !convocatoria && !culto && <SeccionEditor seccion="SocialStudio-1" resumen={week || 'Sin semana'} titulo={<>Semana de la agenda</>} className={styles.fieldset}>
            <label className={styles.field}>Semana que empieza el lunes… (obligatorio)<input id="fecha-semana" required type="date" value={week} onChange={event => changeWeek(event.target.value)} /><span className={styles.help}>Las fechas se calculan automáticamente. Al cambiar de semana se conservan las descripciones y tendrás que revisarlas de nuevo.</span></label>
            <div className={styles.buttonRow}><button type="button" className={styles.secondary} onClick={() => changeWeek(proximoLunes())}>Próximo lunes</button><button type="button" className={styles.secondary} disabled={!week} onClick={cargarSemanaHabitual}>Cargar semana habitual</button></div>
            <p className={styles.help}>Carga solo los actos habituales de los siete días, para revisarlos. Si ya hay secciones, se pide confirmación antes de sustituirlas. El horario de apertura se aplica por separado.</p>
          </SeccionEditor>}
          {modelId === 'agenda-semanal' && <SeccionEditor seccion="SocialStudio-2" resumen={seriesView ? '7 láminas' : 'Sin crear'} titulo={<>Agendas diarias de esta semana</>} className={styles.fieldset}>
            <div className={styles.buttonRow}>
              {!seriesTexts.length ? <button type="button" className={styles.secondary} disabled={!base || !week} onClick={generateSeries}>Sacar agendas diarias</button> : <>
                <button type="button" className={styles.secondary} aria-pressed={!seriesView} onClick={showWeekly}>Volver a la semanal</button>
                <button type="button" className={styles.secondary} aria-pressed={seriesView} onClick={() => showSeries()}>Revisar las siete diarias</button>
                <button type="button" className={styles.secondary} onClick={() => setConfirmSeries(true)}>Volver a sacar desde la semanal</button>
              </>}
            </div>
            {seriesStale && <p className={styles.notice} role="status">La semanal ha cambiado. Las diarias ya sacadas no se han actualizado.</p>}
            {confirmSeries && <div className={styles.notice} role="alertdialog" aria-labelledby="regenerar-titulo" aria-describedby="regenerar-ayuda">
              <strong id="regenerar-titulo">Volver a sacar las siete agendas</strong>
              <p id="regenerar-ayuda">Se perderán las ediciones de las diarias. Se usarán los datos actuales de la semanal.</p>
              <div className={styles.buttonRow}><button type="button" className={styles.secondary} autoFocus onClick={() => setConfirmSeries(false)}>Conservar las diarias</button><button type="button" className={styles.secondary} onClick={generateSeries}>Confirmar y volver a sacar</button></div>
            </div>}
            {seriesView && <p className={styles.help}>Fecha de esta historia: {seriesDates[slide]}. El fondo y el velo se comparten con la semanal. La atención y las aperturas extraordinarias deben revisarse.</p>}
          </SeccionEditor>}
          <SeccionEditor seccion="SocialStudio-3" resumen={`${temaActual === 'oscuro' ? 'Oscuro' : 'Claro'} · ${template} · ${format.replace('-', ':')}`} titulo={<>Composición</>} className={styles.fieldset}>
            {<div className={styles.buttonRow} role="group" aria-label="Aspecto">{(['claro', 'oscuro'] as const).map(valor => <button type="button" className={styles.secondary} key={valor} aria-pressed={temaActual === valor} onClick={() => setTema(valor)}>{valor === 'claro' ? 'Claro' : 'Oscuro'}</button>)}</div>}
            {(convocatoria || culto) && <label className={styles.field}>Fecha del acto (opcional)<input type="date" value={day} onChange={event => changeConvocatoriaDate(event.target.value)} /><span className={styles.help}>Genera la fecha en castellano. Si editas el texto a mano, se conserva hasta que lo restaures.</span></label>}
            {(convocatoria || culto) && <button type="button" className={styles.secondary} onClick={() => changeConvocatoriaDate(fechaLocal(new Date()))}>Hoy</button>}
            {culto && <label className={styles.field}>Formato de Culto<select aria-label="Formato de Culto" value={esYoutube ? '16-9' : format} onChange={evento => { const valor = evento.target.value; setYoutube(valor === '16-9'); if (valor !== '16-9') setFormat(valor as Format); else setLaminaCulto(0); }}><option value="4-5">Publicación 4:5 · 1080 × 1350</option><option value="9-16">Historia 9:16 · 1080 × 1920</option><option value="16-9">YouTube 16:9 · 1280 × 720</option></select></label>}
            {esYoutube && <label className={styles.check}><input type="checkbox" checked={directoYoutube} onChange={evento => setDirectoYoutube(evento.target.checked)} />Mostrar EN DIRECTO</label>}
            {culto && !esYoutube && <label className={styles.field}>Composición de portada<select aria-label="Composición de portada" value={composicionCulto} onChange={event => setComposicionCulto(event.target.value as 'sangre' | 'banda')}><option value="sangre">Foto a sangre con velo (fotos verticales con aire)</option><option value="banda">Foto limpia arriba y banda con los datos (primeros planos)</option></select><span className={styles.help}>Si el velo tapa el rostro del Titular, elige la banda: la fotografía queda limpia y los datos van debajo.</span></label>}
            {culto && !esYoutube && <label className={styles.check}><input type="checkbox" checked={!!programaCulto} onChange={event => { setProgramaCulto(event.target.checked ? programaInicial() : null); setLaminaCulto(event.target.checked ? 1 : 0); }} />Añadir lámina 2 · Programa y horarios (cultos de varios días)</label>}
            {culto && !esYoutube && programaCulto && <div className={styles.slideSelector} role="group" aria-label="Lámina del carrusel">{['01 · Portada', '02 · Programa'].map((nombre, i) => <button type="button" className={styles.secondary} key={nombre} aria-pressed={laminaCulto === i} onClick={() => setLaminaCulto(i)}>{nombre}</button>)}</div>}
            {daily && !seriesView && <label className={styles.field}>Día de la agenda (obligatorio)<input type="date" value={day} onChange={event => changeDay(event.target.value)} /><span className={styles.help}>La fecha, el horario, la atención y los cultos se actualizan si no se han editado a mano. La atención solo se rellena desde una semana coincidente disponible en esta sesión.</span></label>}
            {daily && !seriesView && <button type="button" className={styles.secondary} onClick={() => changeDay(fechaLocal(new Date()))}>Hoy</button>}
            {!model && <>
              <label className={styles.field}>Plantilla oficial<select aria-label="Plantilla oficial" value={template} onChange={event => chooseTemplate(event.target.value as TemplateId, event.currentTarget)}>{gruposPlantillas.map(grupo => <optgroup key={grupo.nombre} label={grupo.nombre}>{templates.filter(item => (grupo.ids as readonly string[]).includes(item.id)).map(item => <option key={item.id} value={item.id}>{item.id} · {item.name} · {etiquetaDestino(item.destino)}</option>)}</optgroup>)}</select></label>
              <label className={styles.field}>Variante<select aria-label="Variante" value={variant} onChange={event => cambiarVariante(Number(event.target.value), event.currentTarget)}>{selected.variants.map((name, index) => <option value={index} key={name}>{name} · {etiquetaDestino(destinoPlantilla(template, index))}</option>)}</select></label>
            </>}
            <p className={styles.help}>Destino: {etiquetaDestino(perfilActual)}. Formato recomendado: {perfilActual.recomendado === '4-5' ? '4:5' : '9:16'}.</p>
            {(!model || convocatoria) && <label className={styles.field}>Formato<select aria-label="Formato" value={format} disabled={formatosPermitidos(perfilActual).length === 1} onChange={event => { const nuevo = event.target.value as Format; if (!model && libres.laminas.length > 1 && libres.laminas.some(l => !admiteFormatoLibre(l.datos, nuevo))) { setAvisoFormato('No se puede cambiar: alguna lámina no admite ese formato. Revisa sus plantillas y variantes.'); return; } setFormat(nuevo); setAvisoFormato(''); }}>{formatosPermitidos(perfilActual).map(valor => <option key={valor} value={valor}>{valor === '4-5' ? 'Publicación 4:5 · 1080 × 1350' : 'Historia o Reel 9:16 · 1080 × 1920'}</option>)}</select></label>}
            {avisoFormato && <p role="status" className={styles.help}>{avisoFormato}</p>}
            {template === 'M06' && <p className={styles.help}>La portada de Reel siempre usa el lienzo vertical 9:16.</p>}
            <SelectorEmblemaParroquial youtube={esYoutube} valor={emblemaParroquial} onChange={setEmblemaParroquial} />
            {esYoutube && <ControlVeloYoutube activo={veloBurdeosYoutube} cambiar={setVeloBurdeosYoutube} nivel={nivelVelo} cambiarNivel={setNivelVelo} />}
          </SeccionEditor>
          <SeccionEditor seccion="SocialStudio-4" resumen={text.title || 'Sin titular'} titulo={<>Contenido</>} contenido className={styles.fieldset}>
            {model && !seriesView && (daily || activeSlide?.variante === 2) && <label className={styles.field}>Horario aprobado de temporada (opcional)<select disabled={!daily && !week} value={season} onChange={event => changeSeason(event.target.value as Temporada)}>{Object.keys(temporadas).map(nombre => <option key={nombre}>{nombre}</option>)}</select><button type="button" className={styles.secondary} disabled={!daily && !week} onClick={() => changeSeason(season)}>Aplicar horario de temporada revisado</button><span className={styles.help}>{!daily && !week ? 'Elige la semana para aplicar el horario sin borrar el texto manual. ' : ''}Rellena el horario de apertura con el de la temporada elegida. No cambia solo con la fecha: en Semana Santa, en junio y en cualquier otro cambio, elige la temporada o edita el horario a mano.</span></label>}
            {daily && <SectionEditor nombre={text.details || 'este día'} prefijo="secciones-dia" descripcion={messages.length ? "resumen-problemas" : undefined} horario={horarioDia(seriesView ? seriesDates[slide] : day, season)} secciones={text.secciones ?? []} originales={(seriesView ? textosAgendaDiaria(seriesDates[slide], season, { horarioConfirmado, semana: week, actos: dayDrafts, secciones: weeklySections }) : textosAgendaDiaria(day, season, weeklySession)).secciones ?? []} onChange={secciones => changeSections(secciones)} />}
            {daily && (text.secciones ?? []).filter(item => item.texto.trim()).length >= 6 && <p className={styles.notice} role="status">{text.details}: una historia con más de seis bloques se lee mal; considera dividirla. Aviso orientativo desde seis secciones.</p>}
            {(culto ? ['eyebrow', 'title', 'body', 'details', 'openingHours', 'rows', 'reference'] as FieldId[] : visibleFields(template, variant)).filter(id => !daily || id === 'title' || id === 'details').map(id => {
              const source = activeSlide?.textos[id];
              const original = seriesView ? textosAgendaDiaria(seriesDates[slide], season, { horarioConfirmado, semana: week, actos: dayDrafts, secciones: weeklySections })[id] : daily ? textosAgendaDiaria(day, season, weeklySession)[id] : activeSlide ? textosLamina(activeSlide, convocatoria || culto ? day : week)[id] : '';
              const label = culto ? etiquetasCulto[id] ?? fields[id].label : convocatoria ? etiquetasConvocatoria[id] ?? fields[id].label : daily ? etiquetasDiarias[id] ?? fields[id].label : etiquetaCampo(template, variant, id);
              const obligatorio = id === 'title' || culto && id === 'eyebrow' || template === 'M02' && variant > 0 && id === 'rows';
              const changed = (culto || convocatoria || daily || source?.origen === 'fijo' || source?.origen === 'generado') && text[id] !== original;
              const maximum = (convocatoria || culto) && id === 'openingHours' ? 30 : id === 'rows' && template === 'M02' && variant === 2 ? 20000 : fields[id].max;
              if (id === 'rows' && model && activeSlide?.variante === 2) return <div key={id}>
                <details><summary>Pegar la semana con | (opcional)</summary><label className={styles.field}>Actos de la semana en sintaxis con | (opcional)<textarea id="semana-sintaxis" value={text.rows} onChange={evento => { const lineas = lineasSemana(evento.target.value); const seccionesDias = lineas.map((item, indice) => seccionesDeLineas(item, 'dia-' + indice)); const next = { ...text, rows: evento.target.value, seccionesDias }; setDayDrafts(lineas.map(item => item.join('\n'))); setText(next); setSlideTexts(previous => previous.map((item, indice) => indice === slide ? next : item)); }} /></label></details>
                <p id="ayuda-dias" className={styles.help}>Añade, ordena y revisa las secciones de cada día. Las cabeceras se calculan desde el lunes y también se pueden editar. Las líneas históricas conservan sus destacados.</p>
                {(week ? cabecerasSemana(week) : ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']).map((dia, indice) => <div key={indice}>
                  <label className={styles.field}>Día del {dia.split(' ')[0].toLocaleLowerCase('es')} (obligatorio si hay actos)<input id={`cabecera-${indice}`} {...problemProps(`cabecera-${indice}`)} value={dayHeaders[indice]} onChange={event => changeDayHeader(indice, event.target.value)} />{fieldProblems(`cabecera-${indice}`)}</label>
                  {dayHeaders[indice] !== dia && <button type="button" className={styles.secondary} aria-label={`Restaurar texto del modelo: cabecera del ${dia.split(' ')[0].toLocaleLowerCase('es')}`} onClick={() => { changeDayHeader(indice, dia); document.getElementById(`cabecera-${indice}`)?.focus(); }}>Restaurar texto del modelo</button>}
                  <SectionEditor nombre={dia} prefijo={`secciones-${indice}`} descripcion={problemProps(`secciones-${indice}`, "ayuda-dias")["aria-describedby"]} horario={horarioDia(diasDeSemana(week)[indice], season)} secciones={weeklySections[indice]} originales={textosLamina(activeSlide, week).seccionesDias?.[indice] ?? []} onChange={secciones => changeSections(secciones, indice)} />
                  {fieldProblems(`secciones-${indice}`)}</div>)}
                <label className={styles.check}><input id="review" {...problemProps("review")} type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} />He revisado los actos de esta semana{fieldProblems("review")}</label>
              </div>;
              if (template === 'M02' && variant > 0 && id === 'rows') return <div key={id}><AgendaEditor valor={text.rows} onChange={valor => changeField('rows', valor)} etiqueta={label} descripcion={problemProps('texto-rows')['aria-describedby']} invalido={problemProps('texto-rows')['aria-invalid']} />{fieldProblems('texto-rows')}</div>;
              return <div key={id}>
                <label className={styles.field}>{label}{obligatorio ? ' (obligatorio)' : ' (opcional)'}{(fields[id].multiline || visual && id === 'title') && !((convocatoria || culto) && id === 'openingHours') ? <textarea id={`texto-${id}`} {...problemProps(`texto-${id}`, `ayuda-${id}`)} aria-label={label + (obligatorio ? ' (obligatorio)' : ' (opcional)')} required={obligatorio} rows={id === 'rows' ? 8 : visual && id === 'title' ? 3 : 5} value={text[id]} maxLength={maximum} placeholder={convocatoria ? label : daily ? id === 'body' ? 'Ej.: Hermano Mayor, Mayordomía y Secretaría · 19:30-21:30 h' : label : fields[id].placeholder} onChange={event => changeField(id, event.target.value)} /> : <input list={culto ? id === 'title' ? 'titulares-culto' : id === 'eyebrow' ? 'actos-culto' : id === 'reference' ? 'lugares-culto' : undefined : convocatoria && id === 'reference' ? 'lugares-convocatoria' : undefined} id={`texto-${id}`} {...problemProps(`texto-${id}`, `ayuda-${id}`)} aria-label={label + (obligatorio ? ' (obligatorio)' : ' (opcional)')} required={obligatorio} value={text[id]} maxLength={maximum} placeholder={convocatoria ? label : daily ? id === 'body' ? 'Ej.: Hermano Mayor, Mayordomía y Secretaría · 19:30-21:30 h' : label : fields[id].placeholder} onChange={event => changeField(id, event.target.value)} onBlur={culto && id === 'openingHours' ? () => { const hora = text.openingHours.trim().match(/^(\d{1,2}):(\d{2})(?:\s*h)?$/); if (hora) changeField(id, `${hora[1].padStart(2, '0')}:${hora[2]} h`); } : undefined} />}
                  {fieldProblems(`texto-${id}`)}<span id={`ayuda-${id}`} className={styles.help}>{culto && id === 'rows' ? programaCulto ? 'Resumen breve para la portada. El programa completo se escribe en la lámina 2; no se copia automáticamente. Vacío se omite.' : 'Un día y sus actos por renglón. Vacío se omite.' : id === 'rows' ? 'Un acto por línea. Separa el día o año de la descripción con |.' : source?.origen === 'generado' ? 'Fecha calculada desde el selector; si la editas a mano, se conserva hasta que la restaures.' : ayudaCampo(id, obligatorio)}</span>
                </label>
                {changed && <button type="button" className={styles.secondary} aria-label={`Restaurar texto del modelo: ${label}`} onClick={() => { changeField(id, original); document.getElementById(`texto-${id}`)?.focus(); }}>Restaurar texto del modelo</button>}
                {source?.origen === 'precargado' && <label className={styles.check}><input id="review" {...problemProps("review")} type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} />He revisado los actos de esta semana{fieldProblems("review")}</label>}
              </div>;
            })}
            {culto && <>{[['titulares-culto', titularesCulto], ['actos-culto', actosCulto], ['lugares-culto', lugaresCulto]].map(([id, opciones]) => <datalist id={id as string} key={id as string}>{(opciones as string[]).map(valor => <option key={valor} value={valor} />)}</datalist>)}</>}
            {convocatoria && <datalist id="lugares-convocatoria">{lugaresConvocatoria.map(lugar => <option key={lugar} value={lugar} />)}</datalist>}
            {longStatement && <p className={styles.notice} role="status">Este comunicado es extenso. Conviene dividirlo en dos láminas para facilitar su lectura.</p>}
          </SeccionEditor>
          {!esYoutube && (convocatoria || (culto && programaCulto)) && filigrana.control}
          {culto && !esYoutube && programaCulto && <SeccionEditor seccion="SocialStudio-5" resumen={'Programa y horarios'} titulo={<>Lámina 2 · Programa y horarios</>} className={styles.fieldset}>
            <p className={styles.help}>Escribe cada día una sola vez y, debajo, un acto por línea empezando por la hora: «19:30 Misa solemne, oficiada por…» o una franja como «10:30–13:30 Veneración». Las líneas sin hora ocupan las columnas de hora y descripción. El acto y el Titular se toman de la portada.</p>
            {programaCulto.dias.map((dia, i) => <fieldset className={styles.fieldset} key={dia.id}><legend>Día {i + 1}</legend>
              <label className={styles.field}>Día (por ejemplo, «Lunes 7»)<input id={`programa-dia-${i}`} value={dia.dia} onChange={event => cambiarDia(dia.id, 'dia', event.target.value)} /></label>
              <label className={styles.field}>Actos del día, uno por línea<textarea id={`programa-actos-${i}`} rows={4} value={dia.actos} onChange={event => cambiarDia(dia.id, 'actos', event.target.value)} /></label>
              {programaCulto.dias.length > 1 && <button type="button" className={styles.secondary} onClick={() => setProgramaCulto({ ...programaCulto, dias: programaCulto.dias.filter(item => item.id !== dia.id) })}>Quitar día {i + 1}</button>}
            </fieldset>)}
            <button type="button" className={styles.secondary} onClick={() => setProgramaCulto({ ...programaCulto, dias: [...programaCulto.dias, { id: 'dia-' + ++diaPrograma.current, dia: '', actos: '' }] })}>Añadir día</button>
            <label className={styles.field}>Lema o cierre (opcional)<input id="programa-lema" value={programaCulto.lema} onChange={event => setProgramaCulto({ ...programaCulto, lema: event.target.value })} /><span className={styles.help}>Por ejemplo, una invocación latina. Se pinta en mayúsculas en el pie de la lámina, hasta dos líneas.</span></label>
          </SeccionEditor>}
          {visual && requiredPhoto ? <FotosVisuales fotos={Array.from({ length: cantidadFotos(template) }, (_, pos) => pos ? fotosAdicionales[pos - 1] ?? null : photo)} nombres={[photoName, ...nombresAdicionales]} activa={posicionVisual} seleccionar={setFotoActiva} abrir={(pos, archivo) => void abrirFotoVisual(pos, archivo)} retirar={retirarFotoVisual} encuadre={encuadreVisual} cambiar={cambiarEncuadreVisual} credito={credit} cambiarCredito={setCredit} ocupado={exporting || loadingPhoto} /> : requiredPhoto ? <SeccionEditor seccion="fotografia" titulo={<>Fotografía y encuadre</>} resumen={photo ? `1 foto · zoom ${zoom.toLocaleString('es-ES')}` : 'Falta la foto'} className={styles.fieldset}>
            {culto && <p className={styles.help}>Los datos, la fotografía y el crédito se comparten. Cada lámina conserva su propio zoom y posición horizontal y vertical.</p>}
            <div className={styles.dropzone} onDragOver={event => event.preventDefault()} onDrop={dropPhoto}>
              <span className={styles.uploadMark} aria-hidden="true">↑</span><strong>Arrastra aquí tu fotografía</strong><span>o elige un archivo de este dispositivo</span>
              <CampoImagen presentacion="boton" rotulo="Elegir fotografía (obligatoria)" aria-required="true" id="photo" {...problemProps("photo")} abrir={archivo => void chooseImage(archivo)} />
              <small>JPG, PNG o WebP · hasta 20 MB · sin subir al servidor</small>
            </div>
            {fieldProblems("photo")}<p className={styles.help}>{photoName}</p>
            <div className={styles.buttonRow}><button type="button" className={styles.secondary} onClick={() => void chooseOfficialPhoto()}>Usar Encarnación · archivo</button>{(photo || loadingPhoto) && <button type="button" className={styles.textButton} onClick={() => { cancelarImagenesLocales(); ++photoRequest.current; setPhoto(null); setLoadingPhoto(false); setError(''); setPhotoName('Ninguna fotografía seleccionada'); setCredit(''); setIsTitular(false); setAssetVersion(previous => previous + 1); }}>Retirar foto</button>}</div>
            {esYoutube && <><label className={styles.check}><input type="checkbox" checked={!!encuadreYoutube.fotoCompleta} onChange={e => setEncuadreYoutube(v => ({ ...v, fotoCompleta: e.target.checked }))} />Foto completa</label>{encuadreYoutube.fotoCompleta && <p className={styles.help}>La foto se centra entera. Zoom y posición quedan desactivados; se conserva el encuadre anterior.</p>}</>}
            <label className={styles.field} htmlFor={culto ? "zoom-culto" : undefined}>Zoom <output>{zoomFoto.toFixed(2)}×</output><input id={culto ? "zoom-culto" : undefined} type="range" min="1" max="3" step="0.01" value={zoomFoto} disabled={!photo || (esYoutube && encuadreYoutube.fotoCompleta)} onChange={event => esYoutube ? cambiarEncuadre({ zoom: Number(event.target.value), positionX: posicionHorizontal, positionY: posicionFoto }) : culto ? setEncuadresCulto(previous => ({ ...previous, [format]: { ...previous[format], zoom: Number(event.target.value) } })) : setZoom(Number(event.target.value))} /></label>
            <label className={styles.field} htmlFor={culto ? "posicion-culto" : undefined}>Posición vertical <output>{posicionFoto}%</output><input id={culto ? "posicion-culto" : undefined} type="range" min="0" max="100" value={posicionFoto} disabled={!photo || (esYoutube && encuadreYoutube.fotoCompleta)} onChange={event => esYoutube ? cambiarEncuadre({ zoom: zoomFoto, positionX: posicionHorizontal, positionY: Number(event.target.value) }) : culto ? setEncuadresCulto(previous => ({ ...previous, [format]: { ...previous[format], positionY: Number(event.target.value) } })) : (encuadreM04 ? setPosicionM04 : setPositionY)(Number(event.target.value))} /></label>
            {culto && <p className={styles.help}>Al sustituir la imagen se conserva el crédito. Revisa que corresponde a la nueva fotografía.</p>}
            <label className={styles.field}>Crédito fotográfico (opcional)<input id="credit" {...problemProps("credit")} maxLength={100} value={credit} placeholder="Nombre del fotógrafo o titular de los derechos" onChange={event => setCredit(event.target.value)} />{fieldProblems("credit")}</label>
            {culto && credit !== '' && <button type="button" className={styles.secondary} aria-label="Restaurar texto del modelo: crédito fotográfico" onClick={() => { setCredit(''); document.getElementById('credit')?.focus(); }}>Restaurar texto del modelo</button>}
            {photo && !credit.trim() && <p className={styles.notice}>Añade la autoría cuando la conozcas y comprueba la autorización antes de publicar.</p>}
            {niche && <label className={styles.check}><input id="titular" {...problemProps("titular")} type="checkbox" checked={isTitular} onChange={event => setIsTitular(event.target.checked)} />La fotografía muestra a uno de los Sagrados Titulares.{fieldProblems("titular")}</label>}
          </SeccionEditor> : <p className={styles.notice}>Esta composición no usa fotografía.{photo ? ' La fotografía cargada se conserva para cuando vuelvas a una variante que la use.' : ''}</p>}
          {((!culto && resources.texture) || (culto && enProgramaCulto)) && <details className={styles.texture} open={galleryOpen} onToggle={event => setGalleryOpen(event.currentTarget.open)}>
            <summary>Fondos patrimoniales</summary><p className={styles.help}>En claro, Yeserías, Monograma mariano y Damasco se integran como textura suave sobre papel; los demás fondos se dibujan solo en oscuro.</p>
            <p className={styles.help}>El fondo se encuadra centrado, sin deformarse, y se conserva entre plantillas y láminas. Solo se abre la imagen completa al elegirla.</p>
            {(template === 'M08' || culto) && <label className={styles.check}><input type="checkbox" checked={fondoLiso} onChange={event => setFondoLiso(event.target.checked)} />Fondo burdeos liso</label>}
            {galleryOpen && <GaleriaFondos tema={temaActual} presentacion="libre" seleccionado={fondoId} elegir={fondo => void chooseBackground(fondo)} />}
            <CampoImagen presentacion="boton" rotulo="Subir uno propio" abrir={archivo => void chooseImage(archivo, true)} />
            <p className={styles.help}>Se abre solo en este dispositivo; no se envía al servidor.</p>
            <p className={styles.help}>Fondo actual: {textureName}</p>
            <button type="button" className={styles.secondary} onClick={() => void chooseBackground(fondoPredeterminado)}>Restaurar</button>
          </details>}
          {(!esYoutube && (culto ? (enProgramaCulto ? !fondoLiso && (temaActual === 'oscuro' || tipoFondo((customTexture ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura') : composicionCulto === 'sangre') : resources.veil || (resources.texture && (temaActual === 'oscuro' || tipoFondo((customTexture ?? base?.assets.texture)?.src ?? '') !== 'foto-oscura') && !(template === 'M08' && fondoLiso)))) && <SeccionEditor seccion="SocialStudio-8" resumen={nivelVelo} titulo={<>{culto ? 'Velo de la fotografía' : 'Velo burdeos'}</>} className={styles.fieldset}>
            <div className={styles.veilLevels} role="radiogroup" aria-label={culto ? 'Velo de la fotografía' : 'Velo burdeos'} aria-describedby="ayuda-velo">
              {velos.map(velo => <label key={velo.id} className={styles.veilOption}>
                <input type="radio" name="velo-burdeos" value={velo.id} checked={nivelVelo === velo.id} onChange={() => setNivelVelo(velo.id)} />{velo.nombre}
              </label>)}
            </div>
            <p id="ayuda-velo" className={styles.help}>Foto discreta da más presencia al fondo; Foto más visible muestra más detalle. Equilibrado conserva el aspecto original. Los tres protegen la lectura del texto.</p>
          </SeccionEditor>}
          {!esYoutube && <DetalleIlustradoControl key={`${modelId ?? 'libre'}-${libres.activa}-${editorVersion}`} tema={temaActual} config={detalle} onChangeConfig={valor => { if (turnoDetalleLibre === solicitudDetalleLibre.current) setDetalle(valor); }} imagen={detalleImagen} onImagen={imagen => { if (turnoDetalleLibre !== solicitudDetalleLibre.current) { liberarImagen(imagen); return; } setDetalleImagen(imagen); setAssetVersion(previous => previous + 1); }} abrirFoto={async archivo => { if (turnoDetalleLibre !== solicitudDetalleLibre.current) throw new DOMException('Carga sustituida', 'AbortError'); return localImage(archivo); }} />}
          <div className={styles.export}>
        <TextoPublicacion onEditar={() => setVersionBorrador(valor => valor + 1)} key={`${modelId ?? 'libre'}-${editorVersion}`} laminas={model ? (culto ? (programaCulto ? [0, 1] : [0]).map(indice => ({ pieza: { ...composition, text, credit: indice ? '' : credit, ...(programaCulto ? { cultoCarrusel: { pagina: indice } } : {}) }, foto: !indice && !!photo })) : modelId === 'agenda-semanal' || seriesView ? slideTexts.map((item, indice) => ({ pieza: { ...composition, template: model.laminas[indice].plantilla, variant: model.laminas[indice].variante, text: item } })) : [{ pieza: composition }]) : libres.laminas.map(l => ({ pieza: composicionLibre(l, format), foto: variantResources[l.datos.template][l.datos.variant].photo && !!l.foto }))} />
            <div id="resumen-problemas">{messages.length > 0 && <ul className={styles.validation}>{messages.map((problem, index) => <li key={index}><a href={'#' + controls(problem)[0]} onClick={event => { event.preventDefault(); enfocarCampo(controls(problem)[0]); }}>{seriesView ? modeloDiarias.laminas[slide].nombre + ': ' : ''}{problem.message}</a></li>)}</ul>}
              <p className={styles.srOnly} aria-live="polite" aria-atomic="true">{announcement}</p>
            </div>
            {esYoutube ? descargaYoutube : <PanelDescarga {...panelDescarga} />}
            {!model && incidenciasLibres.map((avisos, i) => avisos.length > 0 && <p key={i} className={styles.notice}><button type="button" className={styles.textButton} onClick={() => libres.elegir(i)}>Lámina {i + 1} · Revisar</button>: {avisos.join(' ')}</p>)}
            {seriesView && seriesProblems.length > 0 && <ul className={styles.validation}>{seriesProblems.map((problema, i) => <li key={i}><button type="button" className={styles.textButton} onClick={() => showSeries(problema.index)}>{problema.message}</button></li>)}</ul>}
            {!esYoutube && !seriesView && model && revisionConjunto.clave === claveConjunto && revisionConjunto.avisos.length > 0 && <p className={styles.help}>{revisionConjunto.avisos.join(' ')}</p>}
            {error && <p role="alert" className={styles.notice}>{error}</p>}
            <p role="status" className={styles.status}>{status}</p>
          </div>
        </section>
        <section id="lienzo" className={styles.preview} aria-labelledby="preview-title" tabIndex={-1}>
          <div className={styles.previewHeading}><div className={styles.sectionHeading}><span>02</span><h2 id="preview-title">Tu publicación</h2></div><span className={styles.dimensions}>{width} × {height} PX</span></div>
          {model && !convocatoria && !esYoutube && <nav className={styles.slideSelector} aria-label="Láminas de la serie">{model.laminas.map((lamina, index) => <button key={lamina.id} type="button" className={styles.secondary} aria-current={slide === index ? 'step' : undefined} onClick={() => chooseSlide(index)}>{index + 1} · {lamina.nombre}</button>)}</nav>}
          <div className={styles.previewControls}><button type="button" aria-pressed={guides} onClick={() => setGuides(!guides)} className={styles.secondary}>{guides ? 'Ocultar zonas seguras' : 'Mostrar zonas seguras'}</button>{!esYoutube && format === '9-16' && <button type="button" aria-pressed={crop} onClick={() => setCrop(!crop)} className={styles.secondary}>{crop ? 'Ocultar recorte 3:4' : 'Mostrar recorte 3:4'}</button>}</div>
          <LienzoFoto foto={!!(visual ? fotoVisual : photo) && requiredPhoto && !(esYoutube && encuadreYoutube.fotoCompleta)} encuadre={visual ? encuadreVisual : { zoom: zoomFoto, positionX: posicionHorizontal, positionY: posicionFoto }} cambiar={visual ? cambiarEncuadreVisual : cambiarEncuadre} className={styles.artboard} style={{ aspectRatio: `${width} / ${height}` }} aria-busy={!ready}>
            <canvas ref={canvas} className={styles.canvas} width={width} height={height} role="img" aria-label={`${selected.name}. ${text.title || 'Titular pendiente'}. ${daily ? (text.secciones ?? []).map(item => item.titulo + '. ' + item.texto).join('. ') : visibleFields(template, variant).filter(id => id !== 'title').map(id => text[id]).filter(Boolean).join('. ')}. Firma de la Hermandad de la Sagrada Cena de Sevilla.`} />
            {!esYoutube && <SeleccionLienzo cajas={ready ? rendered.cajas : undefined} alto={height} />}
            {guides && esYoutube && <GuiasYoutube />}
            {guides && !esYoutube && <GuiaZonaSegura formato={format} reel={template === 'M06'} leyenda="ZONA SEGURA · 80 PX" />}
            {!esYoutube && crop && format === '9-16' && <div aria-hidden="true" className={styles.cropGuide}><span>PERFIL · 3:4 · 1080 × 1440</span></div>}
            {marcas.length > 0 && <div className={styles.overflowGuide} style={{ top: `${Math.min(...marcas.map(marca => marca.inicio)) / height * 100}%`, height: `${(Math.max(...marcas.map(marca => marca.fin)) - Math.min(...marcas.map(marca => marca.inicio))) / height * 100}%` }}><span>{[...new Set(marcas.map(marca => marca.etiqueta))].join(' · ')} · no se puede descargar</span></div>}
            {!base && <p className={styles.loading}>Preparando el lienzo…</p>}
          {guides && !esYoutube && <GuiaPieHistoria formato={format} />}</LienzoFoto>
          <p className={styles.caption}>{selected.id} · {selected.variants[variant]} <span aria-hidden="true">|</span> {esYoutube ? 'Portada de YouTube' : format === '4-5' ? 'Post editorial' : 'Composición vertical'}</p>
          <p className={styles.previewNote}>Las líneas son ayudas de composición y no se descargan.{esYoutube ? ' YouTube: márgenes de 56 px a los lados y 44 px arriba y abajo; zona segura conservada.' : format === '9-16' ? ' Stories: 250 px arriba y 340 px abajo. Recorte de perfil centrado: 240 px arriba y abajo.' : 'Post: 80 px a los lados y 72 px arriba y abajo.'}{esYoutube ? ' Comprueba la miniatura en YouTube antes de publicar.' : ' Comprueba el recorte en Instagram antes de publicar.'}</p>
          <div className={styles.principle}><span aria-hidden="true">◆</span><p>El espacio también comunica.<br /><em>Patrimonio, sobriedad y claridad.</em></p></div>
        </section>
      </MarcoEditor>
      <footer className={styles.footer}><span>Hermandad de la Sagrada Cena de Sevilla</span><span>Uso interno · los proyectos guardados permanecen en este navegador</span></footer>
    </div>
  );
}
