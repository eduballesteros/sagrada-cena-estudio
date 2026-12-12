import { actoCulturalInicial, logoCulturalInicial } from './acto-cultural';
import { fields, templates, formatosPermitidos, destinoPlantilla } from './model';
import { fondos } from './fondos';
import { tiposSeccion } from './secciones';
import { POSICIONES_EMBLEMA_PARROQUIAL } from './emblema-parroquial';
import { POSICIONES_DETALLE, TAMANOS_DETALLE } from './detalle-ilustrado';

export const MAX_FICHA = 512 * 1024;
export type PublicacionFicha = Record<string, { texto: string; origen: string }>;
type Esquema = string | number | boolean | null | Esquema[] | { [clave: string]: Esquema };
const texto = Object.fromEntries(Object.keys(fields).map(clave => [clave, '']));
const encuadre = { zoom: 1, positionX: 50, positionY: 50 };
const encuadreCronica = { zoom: 1, positionX: 50, posicion: 50 };
const seccion = { id: '', tipo: '', titulo: '', texto: '', destacado: false, historica: { linea: '', titulo: '', texto: '', grupo: '' } };
const especiales: Record<string, Esquema> = {
  datosActoCultural: { ...actoCulturalInicial(), puntosVenta: [{ id: '', titulo: '', detalle: '' }], colaboradores: [logoCulturalInicial()] },
  encuadreYoutube: { ...encuadre, fotoCompleta: false },
  encuadresFotos: [{ '4-5': encuadre, '9-16': encuadre }],
  laminasLibres: [{
    encuadresFotos: [{ '4-5': encuadre, '9-16': encuadre }],
    template: '', variant: 0, text: texto, tema: '', credit: '', zoom: 1, positionX: 50, positionY: 50,
    posicionXM04: 50, posicionM04: 35, nivelVelo: '', fondo: '', fondoLiso: true, isTitular: false, crop: true,
    emblemaParroquial: '', detalle: { posicion: '', tamano: '', fundir: true },
  }],
  tramos: [{ id: '', hora: '', descripcion: '', nota: '' }],
  puntos: [{ id: '', hora: '', lugar: '' }],
  hitos: [{ id: '', etiqueta: '', descripcion: '' }],
  laminas: [{
    id: 1, tipo: '', tema: '', antetitulo: '', titulo: '', subtitulo: '', cuerpo: '', cta: '',
    hitos: [{ id: '', etiqueta: '', descripcion: '' }], nivelVelo: '', fondoLiso: true, fondoCatalogo: '', credito: '',
    encuadres: { '4-5': encuadre, '9-16': encuadre },
  }],
  precios: [{ id: '', grupo: '', con: '', sin: '' }],
  fotos: [{ id: 1, credito: '', encuadres: { '4-5': encuadreCronica, '9-16': encuadreCronica } }],
  encuadres: { '4-5': encuadre, '9-16': encuadre }, encuadresCulto: { '4-5': encuadre, '9-16': encuadre },
  text: texto, texto, weeklyTexts: [texto], seriesTexts: [texto],
  secciones: [seccion], seccionesDias: [[seccion]],
  programaCulto: { dias: [{ id: '', dia: '', actos: '' }], lema: '' },
  dayDrafts: [''], dayHeaders: [''], seriesDates: [''],
  weeklySession: { horarioConfirmado: false, semana: '', actos: [''], secciones: [[seccion]] },
  detalle: { posicion: '', tamano: '', fundir: true },
};
function nombreCampo(ruta: string) {
  const clave = ruta.split('.').at(-1) ?? ruta;
  const nombres: Record<string, string> = { titulo: 'Título', formato: 'Formato', format: 'Formato', tema: 'Tema', simbolo: 'Filigrana', fondo: 'Fondo del catálogo', fondoCatalogo: 'Fondo del catálogo', modelId: 'Modelo', template: 'Plantilla', variant: 'Variante', laminas: 'Láminas', hitos: 'Hitos', emblemaParroquial: 'Emblema parroquial', veloBurdeosYoutube: 'Velo burdeos de YouTube', detalle: 'Detalle ilustrado', posicion: 'Posición del detalle', fundir: 'Fundir bordes', etiquetaPrecio: 'Etiqueta de precio', etiquetaVenta: 'Etiqueta de venta', antetitulo: 'Antetítulo', cuerpo1: 'Cuerpo de la lámina 1', cuerpo2: 'Cuerpo de la lámina 2', cierre: 'Cierre o firma', subtitulo: 'Subtítulo o sede', puntos: 'Puntos de paso', hora: 'Hora', lugar: 'Lugar', nota: 'Nota', nombre: 'Nombre completo', misa: 'Misa funeral', jaculatoria: 'Jaculatoria final' };
  return nombres[clave] ?? fields[clave as keyof typeof fields]?.label ?? clave;
}
function fallo(ruta: string): never { throw new Error('La ficha contiene un campo incompleto, no admitido o fuera de límite: «' + nombreCampo(ruta) + '».'); }
/** Esquema cerrado por editor; los objetos opcionales tienen estructura explícita. */
export function validarDatos(valor: unknown, muestra: unknown, ruta = 'datos', clave = ''): void {
  const esquema = clave === 'detalle' && ruta.includes('.datosActoCultural.puntosVenta.') ? muestra : clave === 'texto' && typeof muestra !== 'object' ? muestra : (clave === 'encuadres' && ruta.includes('.fotos.') ? muestra : especiales[clave]) ?? muestra;
  if (valor === null && ['modelId', 'programaCulto', 'weeklySession'].includes(clave)) return;
  if (typeof esquema === 'string' || esquema === null || esquema === undefined) {
    if (typeof valor !== 'string') fallo(ruta);
    const esTexto = /\.(?:text|texto)\.|(?:weeklyTexts|seriesTexts)\.\d+\./.test(ruta);
    const limite = clave === 'titulo' ? fields.title.max : esTexto && clave in fields ? fields[clave as keyof typeof fields].max : ['origen', 'seriesSource'].includes(clave) ? 100000 : clave === 'texto' && ruta.startsWith('publicación') ? 10000 : 2400;
    if (valor.length > limite) throw new Error('El texto «' + nombreCampo(ruta) + '» supera el límite de ' + limite + ' caracteres.');
    if (/(?:blob:|data:image\/)/i.test(valor)) fallo(ruta);
    const opciones: Record<string, readonly string[]> = {
      composicion: ['velo', 'marco', 'cartel'], modoFoto: ['cubrir', 'entera'], placaOscuro: ['ninguna', 'blanca', 'papel'],
      composicionMiniatura: ['sangre', 'banda', 'heraldica'], distintivo: ['', '4K', 'Estreno', 'Resumen'],
      tema: ['claro', 'oscuro'], formato: ['4-5', '9-16'], format: ['4-5', '9-16'],
      nivel: ['sutil', 'medio', 'marcado'], nivelVelo: ['sutil', 'medio', 'marcado'],
      simbolo: ['ninguno', 'escudo', 'propio'], modo: ['encuadre', 'entera'], modoImagen: ['encuadre', 'entera'],
      tamano: ruta.includes('.detalle.') ? TAMANOS_DETALLE : ['estandar', 'protagonista'], composicionCulto: ['sangre', 'banda'], season: ['Invierno', 'Verano'], modalidad: ['entrada', 'inscripcion'],
      emblemaParroquial: POSICIONES_EMBLEMA_PARROQUIAL,
      posicion: POSICIONES_DETALLE,
      tipo: ruta.includes('.laminas.') ? ['portada', 'cronologia', 'foto-relato', 'cierre'] : tiposSeccion.map(s => s.tipo),
    };
    if (clave === 'estado' && !['', 'Aplazado', 'Cancelado', 'Completo'].includes(valor)) fallo(ruta);
    if (ruta.endsWith('.historica.grupo') && !['templo', 'atencion', 'cultos'].includes(valor)) fallo(ruta);
    if (opciones[clave] && !opciones[clave].includes(valor)) fallo(ruta);
    if ((clave === 'fondo' || clave === 'fondoCatalogo') && valor !== '' && !fondos.some(f => f.id === valor)) fallo(ruta);
    if ((['fecha', 'day', 'week', 'limite', 'semana'].includes(clave) || /\.seriesDates\.\d+$/.test(ruta)) && valor && (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || !Number.isFinite(Date.parse(valor)) || new Date(valor).toISOString().slice(0, 10) !== valor)) fallo(ruta);
    return;
  }
  if (typeof esquema === 'number') {
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > 10000) fallo(ruta);
    if (clave === 'zoom' && (valor < 1 || valor > 3)) fallo(ruta);
    if (/position|posicion/i.test(clave) && valor > 100) fallo(ruta);
    return;
  }
  if (typeof esquema === 'boolean') { if (typeof valor !== 'boolean') fallo(ruta); return; }
  if (Array.isArray(esquema)) {
    if (!Array.isArray(valor) || valor.length > (clave === 'puntosVenta' ? 4 : clave === 'colaboradores' ? 2 : clave === 'encuadresFotos' ? 3 : clave === 'laminasLibres' ? 10 : clave === 'fotos' ? 5 : clave === 'laminas' ? 8 : clave === 'puntos' ? 16 : 100)) fallo(ruta);
    if (clave === 'seccionesDias' && valor.length !== 7) fallo(ruta);
    const ids = valor.filter(v => v && typeof v === 'object' && 'id' in v).map(v => v.id);
    if (new Set(ids).size !== ids.length) fallo(ruta + ' (identificadores repetidos)');
    valor.forEach((v, i) => validarDatos(v, esquema[0], ruta + '.' + i));
    return;
  }
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) fallo(ruta);
  const registro = valor as Record<string, unknown>, patron = esquema as Record<string, unknown>;
  const opcionales = ruta.includes('.datosActoCultural') ? [] : [...('composicionMiniatura' in patron ? ['nivelVelo'] : []), 'veloBurdeosYoutube', 'fotoCompleta', 'youtube', 'directoYoutube', 'encuadreYoutube', 'encuadresFotos', 'laminasLibres', 'laminaLibreActiva', 'secciones', 'seccionesDias', 'historica', 'destacado', 'horarioConfirmado', 'emblemaParroquial', 'detalle', 'etiquetaPrecio', 'etiquetaVenta', 'liso', 'fondo', 'nivel'];
  const permitidas = Object.keys(patron);
  if (ruta === 'datos' && 'blanco' in patron) permitidas.push('fotoCompleta');
  if (['text', 'texto'].includes(clave) || /(?:weeklyTexts|seriesTexts)\.\d+$/.test(ruta)) permitidas.push('secciones', 'seccionesDias');
  const laminaLibre = /^datos\.laminasLibres\.\d+$/.test(ruta);
  if (Object.keys(registro).some(k => !permitidas.includes(k)) || Object.keys(patron).some(k => !(k in registro) && (k !== 'encuadresFotos' && (laminaLibre || !opcionales.includes(k))))) fallo(ruta);
  for (const [k, v] of Object.entries(registro)) validarDatos(v, k === 'fotoCompleta' ? false : patron[k], ruta + '.' + k, k);
}
export function leerFicha<T>(contenido: string, modelo: string, muestra: T): { datos: T; publicacion: PublicacionFicha; recargar: string[] } {
  let ficha;
  try { ficha = JSON.parse(contenido); } catch { throw new Error('El archivo no contiene un JSON válido.'); }
  if (!ficha || typeof ficha !== 'object' || Array.isArray(ficha) || Object.keys(ficha).sort().join() !== 'aplicacion,datos,modelo,publicacion,recargar,version') throw new Error('El archivo no es una ficha de Sagrada Cena.');
  if (ficha.aplicacion !== 'Sagrada Cena' || ficha.version !== 1) throw new Error('Versión de ficha no compatible. Se necesita la versión 1.');
  if (ficha.modelo !== modelo) throw new Error('Esta ficha pertenece a otro modelo. Abre primero su editor.');
  validarDatos(ficha.datos, muestra);
  const d = ficha.datos;
  if (modelo === 'libre') {
    // Las fichas anteriores conservan la pieza raíz como única lámina.
    if (!('laminasLibres' in d)) { d.laminasLibres = []; d.laminaLibreActiva = 0; }
    else {
      if (!d.laminasLibres.length || !Number.isInteger(d.laminaLibreActiva) || d.laminaLibreActiva < 0 || d.laminaLibreActiva >= d.laminasLibres.length) fallo('laminasLibres');
      for (const l of d.laminasLibres) {
        const plantilla = templates.find(p => p.id === l.template && !['M07', 'M08'].includes(p.id));
        if (!plantilla || !Number.isInteger(l.variant) || !plantilla.variants[l.variant] || !formatosPermitidos(destinoPlantilla(l.template, l.variant)).includes(d.format)) fallo('plantilla, variante o formato de lámina libre');
      }
      const activa = d.laminasLibres[d.laminaLibreActiva];
      if (activa.template !== d.template || activa.variant !== d.variant) fallo('lámina libre activa');
    }
  }
  if (modelo === 'cronica' && d.fotos.some((f: { id: number }) => !Number.isInteger(f.id) || f.id < 1)) fallo('fotografías');
  if (modelo === 'carrusel-editorial') {
    if (!Array.isArray(d.laminas) || d.laminas.length < 2 || d.laminas.length > 8 || d.laminas.some((l: { id: number }) => !Number.isInteger(l.id) || l.id < 1) || !d.laminas.some((l: { id: number }) => l.id === d.activa)) fallo('laminas');
  }
  if (modelo === 'itinerario') {
    if (!Array.isArray(d.puntos) || d.puntos.length < 1 || d.puntos.length > 16) fallo('puntos');
  }
  if (d.seriesView && modelo !== 'agenda-semanal') fallo('serie de agendas');
  if (d.week && new Date(d.week + 'T12:00:00').getDay() !== 1) fallo('semana (debe empezar en lunes)');
  if ('weeklyTexts' in d) {
    const cantidad = modelo === 'agenda-semanal' || modelo === 'culto-titular' ? 2 : modelo === 'libre' ? 0 : 1;
    if (d.weeklyTexts.length !== cantidad || d.dayDrafts.length !== 7 || ![0, 7].includes(d.dayHeaders.length) || ![0, 7].includes(d.seriesTexts.length) || d.seriesTexts.length !== d.seriesDates.length || d.seriesView && d.seriesTexts.length !== 7) fallo('láminas de agenda');
  }
  if (d.weeklySession && (d.weeklySession.actos.length !== 7 || d.weeklySession.secciones && d.weeklySession.secciones.length !== 7)) fallo('semana en sesión');
  if ('template' in d) {
    const plantilla = templates.find(p => p.id === d.template);
    if (!plantilla || !Number.isInteger(d.variant) || !plantilla.variants[d.variant] || !formatosPermitidos(destinoPlantilla(d.template, d.variant)).includes(d.format)) fallo('plantilla, variante o formato');
  }
  if ('modelId' in d && modelo !== 'libre') {
    const esperado = d.seriesView || modelo === 'agenda-diaria' ? ['M07', 0] : modelo === 'culto-titular' ? ['M01', 0] : modelo === 'convocatoria' ? ['M08', 0] : ['M02', d.weeklySlide === 1 ? 2 : 0];
    if (d.template !== esperado[0] || d.variant !== esperado[1] || d.weeklySlide >= d.weeklyTexts.length) fallo('composición del modelo');
  }
  if ('modelId' in d && d.modelId !== (modelo === 'libre' ? null : modelo)) fallo('modelo');
  for (const k of ['weeklySlide', 'seriesSlide', 'laminaCulto', 'pagina']) if (k in d && (!Number.isInteger(d[k]) || d[k] > (k === 'seriesSlide' ? 6 : 1))) fallo(k);
  if (Array.isArray(d.fotos) && (!d.fotos.length || !d.fotos.some((f: { id: number }) => f.id === d.activa) || new Set(d.fotos.map((f: { id: number }) => f.id)).size !== d.fotos.length)) fallo('fotografías');
  if (!ficha.publicacion || typeof ficha.publicacion !== 'object' || Array.isArray(ficha.publicacion) || Object.keys(ficha.publicacion).some(k => !/^(pie|alt-[0-9])$/.test(k))) fallo('publicación');
  for (const v of Object.values(ficha.publicacion)) validarDatos(v, { texto: '', origen: '' }, 'publicación');
  if (!Array.isArray(ficha.recargar) || ficha.recargar.length > 16 || ficha.recargar.some((v: unknown) => typeof v !== 'string' || v.length > 200)) fallo('imágenes pendientes');
  return ficha;
}
export const fondoFicha = (imagen?: { src: string } | null) => fondos.find(f => imagen?.src.endsWith(f.ruta))?.id ?? '';
/** Solo resuelve identificadores del catálogo instalado, nunca direcciones del JSON. */
export async function abrirFondoFicha(id: string) {
  if (!id) return null;
  const imagen = new Image(); imagen.src = fondos.find(f => f.id === id)!.ruta;
  await imagen.decode(); return imagen;
}
