import { dibujarActoCultural, type ActoCulturalDatos } from './acto-cultural';
import { dibujarMiniaturaYoutube, type MiniaturaYoutubeDatos } from './miniatura-youtube';
import { medidasYoutube } from './youtube';
import { dibujarPlantillaVisual } from './plantillas-visuales';
import { registrarExportacion } from './originales-exportacion';
import { sedeParaFirma } from './sede-canonica';
import type { EncuadreFoto } from './encuadre';
import { iniciarEscala, redondearPixel, sueloPixel } from './escala-lienzo';
import { imagenFiltrada } from './filtros';
import { pintarTexto } from './texto-lienzo';
import { dibujarImagenNitida, iniciarResoluciones, registrarResolucion, dibujarRecurso, rectanguloNitido } from './remuestreo';
import { dibujarAgendaCulto } from './agenda-culto';
import { dibujarCarruselEditorial, type LaminaEditorialDatos } from './carrusel-editorial';
import { dibujarEmblemaParroquial, type PosicionEmblemaParroquial } from './emblema-parroquial';
import { dibujarDetalleIlustrado, type ConfigDetalle } from './detalle-ilustrado';
import type { ImagenTrabajo } from './imagenes-locales';
import { limpiarZonaFoto, registrarFoto, limitar } from './encuadre';
import { dibujarExterno } from './evento-externo';
import { iniciarCajas, resultadoDibujo, textoConCaja, type ResultadoDibujo } from './cajas';
import { dibujarCampana } from './campana';
import { dibujarDomingo } from './domingo-oracion';
import { dibujarComunicado, type ComunicadoDatos } from './comunicado';
import { dibujarItinerario, type ItinerarioDatos } from './itinerario';
import { dibujarNecrologica, type NecrologicaDatos } from './necrologica';
import { resolverTema, remateSuperior, microcabecera, divisorIdentidad, temaPlantilla, trazadoHornacina, remateInferior } from './identidad';
import { dibujarEvento, type Evento } from './evento-inscripcion';
import { dibujarCulto, dibujarCultoYoutube } from './culto-titular';
import { dibujarProgramaCulto, type ProgramaCulto } from './culto-programa';
import { dibujarCronica, dibujarCronicaYoutube } from './cronica';
import { pintarFiligrana } from './filigrana';
import { esPlantillaVisual, geometriaPie, medidasFormato, variantResources, type Problem, type FieldId, agendaGroups, agendaRows, contentWarnings, safeArea, validNumber, type Format, type StudioText, type TemplateId } from './model';
import { parametrosVelo, type NivelVelo } from './velos';
import { tipoFondo } from './fondos';
import { bloquesDiarios, lineaSeccion } from './secciones';

const colores = ["paper","white","wash","burgundy","burgundy-band","burgundy-deep","burgundy-darker","gold","gold-light","gold-text","ink","muted","chapel","line","line-strong","line-on-dark","dark-2","on-dark","on-dark-muted","accent","accent-strong","dark","accent-on-dark","focus","focus-on-dark"] as const;
export type Palette = Record<(typeof colores)[number], string>;
export type Tema = 'claro' | 'oscuro';
export type Fonts = { display: string; text: string; editorial: string };
export type Composition = {
  template: TemplateId; variant: number; format: Format; text: StudioText;
  encuadresFotos?: Record<Format, EncuadreFoto>[];
  fotoActiva?: number;
  zoom: number; positionX?: number; positionY: number; opacity: number; credit: string;
  tema?: Tema;
  nivelVelo?: NivelVelo;
  veloBurdeosYoutube?: boolean;
  fondoLiso?: boolean;
  externo?: { blanco: boolean };
  /** tamano: «protagonista» da a la imagen todo el aire libre; escudo: false omite el escudo superior. */
  campana?: { modo: 'encuadre' | 'entera'; tamano?: 'estandar' | 'protagonista'; escudo?: boolean };
  agendaCulto?: { tramos: import('./model').TramoAgendaCulto[] };
  cultoTitular?: boolean;
  miniaturaYoutube?: MiniaturaYoutubeDatos;
  /** Formato aislado: solo la portada del modelo guiado de Culto con Titular. */
  cultoYoutube?: { formato: '16-9'; directo: boolean; fotoCompleta?: boolean };
  /** Portada de Culto con Titular: foto a sangre con velo (por defecto) o foto limpia arriba con banda editorial. */
  cultoComposicion?: 'sangre' | 'banda';
  /** Carrusel de Culto con Titular: lámina 0 portada, lámina 1 programa por días. */
  cultoCarrusel?: { pagina: number };
  programaCulto?: ProgramaCulto;
  /** Dibuja assets.filigrana como símbolo de fondo (modelos editoriales sin foto a sangre). */
  filigrana?: boolean;
  evento?: Evento;
  paginaEvento?: number;
  domingo?: { pagina: number; doble: boolean };
  cronica?: { pagina: number; total: number };
  cronicaYoutube?: { fotoCompleta?: boolean };
  carruselEditorial?: { lamina: LaminaEditorialDatos; pagina: number; total: number };
  actoCultural?: { datos: ActoCulturalDatos; pagina: number };
  comunicado?: { datos: ComunicadoDatos; pagina: number };
  itinerario?: ItinerarioDatos;
  necrologica?: NecrologicaDatos;
  emblemaParroquial?: PosicionEmblemaParroquial;
  detalle?: ConfigDetalle;
};
export type Assets = { colaboradores?: (ImagenTrabajo | null)[]; fotosVisuales?: (ImagenTrabajo | null)[]; colaborador?: ImagenTrabajo | null; crest: ImagenTrabajo; texture: ImagenTrabajo; parish: ImagenTrabajo; photo: ImagenTrabajo | null; /** Imágenes apiladas bajo la principal (Campaña, hasta dos). */ fotosExtra?: ImagenTrabajo[]; filigrana?: ImagenTrabajo | null; detalle?: ImagenTrabajo | null };

export function readPalette(element: Element): Palette {
  const css = getComputedStyle(element);
  return Object.fromEntries(colores.map(key => [key, css.getPropertyValue(`--color-${key}`).trim()])) as Palette;
}

/** Un único renderizado a resolución de entrega: la interfaz solo escala el bitmap. */
export function renderComposition(canvas: HTMLCanvasElement, composition: Composition, assets: Assets, palette: Palette, fonts: Fonts, escala = 1): ResultadoDibujo {
  const resultado = dibujarComposicion(canvas, composition, assets, palette, fonts, escala);
  registrarExportacion(canvas, sustituciones => {
    const sustituir = (imagen: ImagenTrabajo | null | undefined) => imagen ? sustituciones.get(imagen) ?? imagen : imagen;
    const recursos = Object.fromEntries(Object.entries(assets).map(([clave, valor]) => [clave, Array.isArray(valor) ? valor.map(sustituir) : sustituir(valor)])) as Assets;
    const avisos = dibujarComposicion(canvas, composition, recursos, palette, fonts, escala);
    if (canvas.getContext('2d')?.isContextLost()) throw new Error('No se ha podido dibujar el original.');
    if (avisos.length) throw new Error('Revisa el contenido antes de descargar.');
  });
  // Solo avisa a la interfaz; no modifica los píxeles ni los lienzos auxiliares.
  if (canvas.isConnected) canvas.dispatchEvent(new Event('pieza-renderizada', { bubbles: true }));
  return resultado;
}

function dibujarComposicion(canvas: HTMLCanvasElement, composition: Composition, assets: Assets, palette: Palette, fonts: Fonts, escala: number): ResultadoDibujo {
  if (composition.cultoYoutube && (!composition.cultoTitular || composition.template !== 'M01' || composition.variant !== 0 || composition.cultoCarrusel?.pagina === 1 || composition.agendaCulto || composition.evento || composition.campana || composition.domingo || composition.cronica || composition.carruselEditorial || composition.comunicado || composition.itinerario || composition.necrologica || composition.externo)) {
    throw new Error('El formato 16:9 solo está disponible para la portada de Culto con Titular.');
  }
  if (composition.cronicaYoutube && (!composition.cronica || composition.cronica.pagina !== 0 || composition.template !== 'M01' || composition.variant !== 0 || composition.cultoYoutube || composition.miniaturaYoutube)) {
    throw new Error('YouTube solo admite la portada de la crónica.');
  }
  const { template: id, variant: v, format, text: t } = composition;
  const height = medidasFormato(format).alto;
  iniciarEscala(canvas, escala);
  const horizontal = !!(composition.cultoYoutube || composition.miniaturaYoutube || composition.cronicaYoutube);
  canvas.width = horizontal ? medidasYoutube.ancho : 1080 * escala; canvas.height = horizontal ? medidasYoutube.alto : height * escala;
  const ctx = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' });
  if (!ctx) throw new Error('Este navegador no permite dibujar el lienzo. Prueba con Chrome, Edge o Firefox actualizado.');
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  iniciarResoluciones(canvas);
  iniciarCajas(ctx);
  limpiarZonaFoto(canvas);
  if (composition.cronicaYoutube) {
    iniciarEscala(canvas, 1); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const resultado = dibujarCronicaYoutube(ctx, composition, palette, fonts, assets);
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultado;
  }
  if (composition.miniaturaYoutube) {
    iniciarEscala(canvas, 1); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const resultado = dibujarMiniaturaYoutube(ctx, composition, palette, fonts, assets);
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultado;
  }
  if (composition.cultoYoutube) {
    iniciarEscala(canvas, 1); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const resultado = dibujarCultoYoutube(ctx, composition, palette, fonts, assets.photo, assets.crest, assets.parish);
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultado;
  }
  if (composition.agendaCulto) {
    const resultado = dibujarAgendaCulto(ctx, composition, assets, palette, fonts);
    dibujarDetalleIlustrado(ctx, assets, composition);
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultado;
  }
  if (composition.carruselEditorial) {
    const resultado = dibujarCarruselEditorial(ctx, composition, assets, palette, fonts);
    dibujarDetalleIlustrado(ctx, assets, composition);
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultado;
  }
  const warnings = contentWarnings(id, v, t);
  const safe = safeArea(format, id === 'M06');
  const { footerY, footerLineY, contentEnd, creditoY, sede } = geometriaPie(format);
  const programaCulto = !!composition.cultoTitular && composition.cultoCarrusel?.pagina === 1 && !!composition.programaCulto;
  const number = composition.actoCultural?.datos.carrusel ? `${String(composition.actoCultural.pagina + 1).padStart(2, '0')} | 02` : composition.comunicado?.datos.doble ? `${String(composition.comunicado.pagina + 1).padStart(2, '0')} | 02` : composition.cultoCarrusel ? `${String(composition.cultoCarrusel.pagina + 1).padStart(2, '0')} | 02` : composition.domingo?.doble ? `${String(composition.domingo.pagina + 1).padStart(2, '0')} | 02` : composition.cronica ? composition.cronica.total > 1 ? `${String(composition.cronica.pagina + 1).padStart(2, '0')} | ${String(composition.cronica.total).padStart(2, '0')}` : '' : composition.evento?.carrusel ? `${String((composition.paginaEvento ?? 0) + 1).padStart(2, '0')} | 02` : (id === 'M03' || esPlantillaVisual(id)) && validNumber(t.number) ? t.number.trim() : '';
  const tema = composition.tema ?? (composition.evento ? 'claro' : temaPlantilla(id, v));
  const roles = resolverTema(palette, id === 'M09' || id === 'M11' ? 'oscuro' : tema);
  const light = tema ? tema === 'claro' : !!composition.cultoTitular || id === 'M02B' || id === 'M04' || (id === 'M03' && (v === 1 || v === 2)) || (id === 'M05' && v === 1);
  const ink = roles?.texto ?? (light ? palette.ink : palette.white);
  const heading = roles?.firma ?? (light ? palette.burgundy : palette.white);
  ctx.fillStyle = roles?.fondo ?? (light ? palette.paper : palette['burgundy-band']);
  if (tema === 'oscuro' && !programaCulto) {
    const fondo = ctx.createLinearGradient(0, 0, 0, height);
    fondo.addColorStop(0, palette['burgundy-band']); fondo.addColorStop(1, palette['burgundy-deep']);
    ctx.fillStyle = fondo;
  }
  rectanguloNitido(ctx, 0, 0, 1080, height);

  function cover(image: ImagenTrabajo, x: number, y: number, width: number, h: number, framing = false, fuente: ImagenTrabajo | HTMLCanvasElement = image) {
    const scale = Math.max(width / image.naturalWidth, h / image.naturalHeight) * (framing ? limitar(composition.zoom, 1, 3) : 1);
    const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale;
    ctx!.save(); ctx!.beginPath(); ctx!.rect(x, y, width, h); ctx!.clip();
    const sw = width / scale, sh = h / scale;
    const sx = (image.naturalWidth - sw) * (framing ? limitar(composition.positionX ?? 50) / 100 : .5);
    const sy = (image.naturalHeight - sh) * (framing ? limitar(composition.positionY) / 100 : .5);
    dibujarImagenNitida(ctx!, fuente, sx, sy, sw, sh, x, y, width, h);
    registrarResolucion(ctx!, image, scale, framing ? 'fotografía' : 'fondo');
    if (framing) registrarFoto(ctx!, x, y, width, h, dw, dh);
    ctx!.restore();
  }
  const resources = variantResources[id][v];
  const usesTexture = composition.actoCultural || composition.comunicado || composition.itinerario || composition.necrologica || composition.evento || composition.externo || composition.campana || composition.domingo ? composition.fondoLiso === false : composition.cultoTitular ? programaCulto && composition.fondoLiso === false : resources.texture && !(id === 'M08' && composition.fondoLiso !== false);
  const tipoPatrimonio = tipoFondo(assets.texture.src);
  const patrimonioVisible = id !== 'M14' && usesTexture && (tema === 'oscuro' || tipoPatrimonio !== 'foto-oscura');
  if (patrimonioVisible) {
    ctx.fillStyle = light ? palette.paper : palette['burgundy-band']; rectanguloNitido(ctx, 0, 0, 1080, height);
    const parametros = parametrosVelo(composition.nivelVelo);
    ctx.save(); ctx.globalAlpha = parametros.imagenPatrimonial; const fuente = tipoPatrimonio === 'textura' ? assets.texture : imagenFiltrada(ctx, assets.texture); cover(assets.texture, 0, 0, 1080, height, !!composition.domingo, fuente); ctx.restore();
    const veil = ctx.createLinearGradient(0, 0, 0, height);
    veil.addColorStop(0, light ? palette.paper : palette['burgundy-band']); veil.addColorStop(1, light ? palette.paper : palette['burgundy-deep']);
    // Los fondos claros reciben un mínimo común; nunca se añade una caja bajo el texto.
    const minimo = light ? .90 : tipoPatrimonio === 'foto-clara' ? .78 : parametros.veloPatrimonial;
    ctx.save(); ctx.globalAlpha = Math.max(parametros.veloPatrimonial, minimo); ctx.fillStyle = veil; rectanguloNitido(ctx, 0, 0, 1080, height); ctx.restore();
  }
  if (composition.filigrana && assets.filigrana && !patrimonioVisible) pintarFiligrana(ctx, assets.filigrana, tema === 'oscuro', height);
  function photograph(x: number, y: number, w: number, h: number, niche = false) {
    ctx!.save();
    if (niche) {
      trazadoHornacina(ctx!, x, y, w, h);
      ctx!.clip();
    }
    ctx!.fillStyle = palette.chapel; rectanguloNitido(ctx!, x, y, w, h);
    if (assets.photo) cover(assets.photo, x, y, w, h, true);
    if (niche && assets.photo) {
      const contorno = new Path2D(), rx = w / 2, ry = h * .42;
      contorno.moveTo(x, y + h); contorno.lineTo(x, y + ry);
      contorno.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, 2 * Math.PI);
      contorno.lineTo(x + w, y + h); contorno.closePath();
      const escala = Math.max(w / assets.photo.naturalWidth, h / assets.photo.naturalHeight) * composition.zoom;
      registrarFoto(ctx!, x, y, w, h, assets.photo.naturalWidth * escala, assets.photo.naturalHeight * escala, contorno);
    }
    ctx!.restore();
    if (niche) {
      ctx!.strokeStyle = palette.gold; ctx!.lineWidth = 1; ctx!.beginPath();
      trazadoHornacina(ctx!, sueloPixel(x - 5, escala) + .5, sueloPixel(y - 5, escala) + .5, redondearPixel(w + 10, escala), redondearPixel(h + 10, escala)); ctx!.stroke();
    }
  }
  const fullPhoto = resources.veil && !composition.actoCultural && !composition.cultoTitular && !composition.cronica;
  const usesPhoto = composition.actoCultural ? composition.actoCultural.pagina === 0 : resources.photo;
  const cultoBanda = !!composition.cultoTitular && !programaCulto && composition.cultoComposicion === 'banda';
  if (composition.cultoTitular && !programaCulto && !cultoBanda) photograph(0, 0, 1080, height);
  if (fullPhoto) {
    photograph(0, 0, 1080, height);
    const colorVelo = light ? palette.paper : palette['burgundy-deep'];
    const veil = ctx.createLinearGradient(0, 0, 0, height);
    // El texto empieza en el 42% de altura; desde el 30% el velo cubre al menos el 80%.
    veil.addColorStop(0, `${colorVelo}22`);
    veil.addColorStop(.3, `${colorVelo}${Math.round(composition.opacity * 255).toString(16).padStart(2, '0')}`);
    veil.addColorStop(.62, colorVelo); veil.addColorStop(1, colorVelo);
    ctx.fillStyle = veil; rectanguloNitido(ctx, 0, 0, 1080, height);
    // Velo local suave para leer la microcabecera directamente sobre la fotografía.
    const cabecera = ctx.createLinearGradient(0, safe.top - 64, 0, safe.top + 100);
    const alfa = Math.round(parametrosVelo(composition.nivelVelo).foto * 255).toString(16).padStart(2, '0');
    cabecera.addColorStop(0, `${colorVelo}00`); cabecera.addColorStop(.38, colorVelo + alfa);
    cabecera.addColorStop(.55, colorVelo + alfa); cabecera.addColorStop(1, `${colorVelo}00`);
    ctx.fillStyle = cabecera; rectanguloNitido(ctx, 0, safe.top - 64, 1080, 164);
  }

  if (!programaCulto) remateInferior(ctx, palette, tema, height, format === '9-16' && !composition.cultoTitular && !fullPhoto && (!composition.evento || composition.evento.modalidad === 'entrada' || !assets.photo) && (!!composition.externo || !!composition.campana || !!composition.evento || id !== 'M04' && !(id === 'M03' && v === 1)));

  const heraldicaSuperior = id === 'M07' || id === 'M08' || id === 'M06' || (id === 'M02' && (v === 0 || v === 2));
  const micro = !composition.evento && !composition.cultoTitular && !heraldicaSuperior;
  if (!esPlantillaVisual(id) && !composition.evento && !composition.cultoTitular && !composition.cronica) {
    remateSuperior(ctx, palette, tema);
    if (micro) {
      microcabecera(ctx, palette, fonts, tema, safe.top);
    }
  }

  function font(size: number, family = fonts.text, weight = '400', italic = false) {
    ctx!.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  }
  function lines(value: string, width: number): string[] {
    return value.split('\n').flatMap(paragraph => {
      if (!paragraph.trim()) return [''];
      const result: string[] = []; let line = '';
      for (const word of paragraph.trim().split(/\s+/)) {
        const test = line ? `${line} ${word}` : word;
        if (ctx!.measureText(test).width <= width) { line = test; continue; }
        if (line) { result.push(line); line = ''; }
        for (const character of Array.from(word)) {
          if (ctx!.measureText(line + character).width > width && line) { result.push(line); line = ''; }
          line += character;
        }
      }
      if (line) result.push(line);
      return result;
    });
  }
  function text(value: string, x: number, y: number, width: number, maxHeight: number, size: number, options: { family?: string; weight?: string; italic?: boolean; color?: string; center?: boolean; leading?: number; label?: string; field?: FieldId | 'credit'; min?: number; caps?: boolean; tracking?: number; medir?: boolean } = {}) {
    const family = options.family ?? fonts.text, leading = options.leading ?? 1.4;
    const content = options.caps ? value.toLocaleUpperCase('es') : value;
    let rows: string[] = [], actual = size;
    const minimum = options.min ?? 28;
    for (;;) {
      ctx!.letterSpacing = `${options.field === 'title' && family === fonts.display ? -.005 * actual : options.tracking ?? 0}px`;
      font(actual, family, options.weight, options.italic); rows = lines(content, width);
      if (rows.length * actual * leading <= maxHeight || actual <= minimum) break;
      actual = Math.max(minimum, actual - 2);
    }
    const limit = Math.max(0, Math.floor(maxHeight / (actual * leading)));
    if (rows.length > limit) warnings.push({ field: options.field ?? 'eyebrow', message: `${options.label ?? 'Un texto'} no cabe. Acórtalo o divídelo en otra lámina.` });
    ctx!.fillStyle = options.color ?? ink; ctx!.textAlign = options.center ? 'center' : 'left'; ctx!.textBaseline = 'top';
    if (!options.medir) rows.slice(0, limit).forEach((line, i) => textoConCaja(ctx!, options.field, line, options.center ? x + width / 2 : x + Math.max(0, ctx!.measureText(line).actualBoundingBoxLeft), y + i * actual * leading));
    ctx!.letterSpacing = '0px';
    return Math.min(rows.length, limit) * actual * leading;
  }
  // Los separadores repetidos de filas se sustituyen por espacio; la firma es inalterable.
  function line(x: number, y: number, width: number) {
    if (y !== footerLineY && !(id === 'M07' && y === 1490) && !(id === 'M08' && y === safe.bottom - 82)) return;
    ctx!.fillStyle = palette.gold; rectanguloNitido(ctx!, x, y, width, 1);
  }
  function crest(x: number, y: number, h: number) {
    const w = h * assets.crest.naturalWidth / assets.crest.naturalHeight;
    dibujarRecurso(ctx!, assets.crest, x - w / 2, y, w, h);
  }
  function diamond(y: number) {
    divisorIdentidad(ctx!, palette, y);
  }
  function bandaDatosM04(posicion: number, medir = false) {
    let tamano = 36;
    font(tamano, fonts.text, '400', true); ctx!.textBaseline = 'top';
    let filas = lines(t.details, 864);
    while (filas.length * tamano * 1.4 > 101 && tamano > 28) {
      tamano -= 2; font(tamano, fonts.text, '400', true); filas = lines(t.details, 864);
    }
    const primera = ctx!.measureText(filas[0] ?? '');
    const ultima = ctx!.measureText(filas.at(-1) ?? '');
    const alto = Math.max(0, (filas.length - 1) * tamano * 1.4 + ultima.actualBoundingBoxDescent + primera.actualBoundingBoxAscent) + 52;
    if (!medir) {
      ctx!.fillStyle = roles.banda; rectanguloNitido(ctx!, 80, posicion, 920, alto);
      text(t.details, 108, posicion + 26 + primera.actualBoundingBoxAscent, 864, 101, tamano, { italic: true, min: tamano, field: 'details', label: 'Los datos prácticos', color: roles.texto });
    }
    return alto + 20;
  }
  if (esPlantillaVisual(id)) {
    warnings.push(...dibujarPlantillaVisual(ctx, composition, assets, palette, fonts));
  } else if (composition.actoCultural) {
    warnings.push(...dibujarActoCultural(ctx, composition, assets, palette, fonts));
  } else if (composition.externo) {
    warnings.push(...dibujarExterno(ctx, composition, assets, palette, fonts));
  } else if (composition.campana) {
    warnings.push(...dibujarCampana(ctx, composition, assets, palette, fonts));
  } else if (composition.domingo) {
    warnings.push(...dibujarDomingo(ctx, composition, palette, fonts));
  } else if (composition.cronica) {
    photograph(0, 0, 1080, height);
    warnings.push(...dibujarCronica(ctx, composition, palette, fonts));
  } else if (composition.evento) {
    warnings.push(...dibujarEvento(ctx, composition, assets, palette, fonts, contentEnd));
  } else if (composition.comunicado) {
    warnings.push(...dibujarComunicado(ctx, composition, palette, fonts));
  } else if (composition.itinerario) {
    warnings.push(...dibujarItinerario(ctx, composition, palette, fonts));
  } else if (composition.necrologica) {
    warnings.push(...dibujarNecrologica(ctx, composition, palette, fonts));
  } else {
  if (id === 'M08') {
    const historia = format === '9-16';
    const pie = format === '9-16' ? footerLineY : safe.bottom - 82;
    const inicio = safe.top + 270, fin = pie - 56;
    crest(540, safe.top + 16, historia ? 112 : 96);
    // Esta pieza conserva palabras completas; mide y dibuja exactamente las mismas filas.
    function bloque(campo: FieldId, size: number, min: number, maxFilas: number, family: string, weight = '400', italic = false, color = roles.texto) {
      const valor = t[campo].trim();
      if (!valor) return null;
      function medir(tamano: number) {
        font(tamano, family, weight, italic);
        ctx!.letterSpacing = `${campo === 'title' && family === fonts.display ? -.005 * tamano : 0}px`;
        const filas = valor.split('\n').flatMap(parrafo => {
          const resultado: string[] = []; let fila = '';
          for (const palabra of parrafo.trim().split(/\s+/)) {
            if (!palabra) continue;
            const siguiente = fila ? fila + ' ' + palabra : palabra;
            if (fila && ctx!.measureText(siguiente).width > 900) { resultado.push(fila); fila = palabra; }
            else fila = siguiente;
          }
          if (fila) resultado.push(fila);
          return resultado;
        });
        return filas.map(fila => ({ fila, medida: ctx!.measureText(fila) }));
      }
      let tamano = size, filas = medir(tamano);
      const excede = () => filas.length > maxFilas || filas.some(({ medida }) => Math.max(medida.width, medida.actualBoundingBoxLeft + medida.actualBoundingBoxRight) > 900);
      while (tamano > min && excede()) filas = medir(--tamano);
      if (excede()) {
        warnings.push({ field: campo, message: `${campo === 'title' ? 'El título' : 'El texto'} no cabe al tamaño mínimo de ${min} px. Acórtalo; no se dividen palabras ni se permite descargar una pieza incompleta.` });
        return null;
      }
      return { campo, tamano, filas, family, weight, italic, color, alto: filas.length * tamano * 1.18 };
    }
    type Bloque = NonNullable<ReturnType<typeof bloque>>;
    function pintar(item: Bloque, y: number) {
      font(item.tamano, item.family, item.weight, item.italic);
      ctx!.letterSpacing = `${item.campo === 'title' && item.family === fonts.display ? -.005 * item.tamano : 0}px`;
      ctx!.fillStyle = item.color; ctx!.textAlign = 'center'; ctx!.textBaseline = 'alphabetic';
      item.filas.forEach(({ fila, medida }, i) => textoConCaja(ctx!, item.campo, fila, 540, y + i * item.tamano * 1.18 + medida.actualBoundingBoxAscent));
      ctx!.letterSpacing = '0px';
    }
    const frase = bloque('eyebrow', 36, 30, 2, fonts.editorial, '400', true);
    if (frase) pintar(frase, safe.top + (historia ? 158 : 140));
    divisorIdentidad(ctx, palette, inicio - 20);
    const bloques = [
      bloque('title', historia ? 84 : 76, 40, 2, fonts.display),
      bloque('details', historia ? 68 : 60, 44, 2, fonts.display, '600', false, roles.acento),
      bloque('openingHours', historia ? 128 : 112, 64, 1, fonts.text, '700', false, roles.acento),
      bloque('reference', historia ? 46 : 42, 34, 2, fonts.editorial, '400', true),
      bloque('body', historia ? 38 : 34, 32, 3, fonts.text),
    ].filter((item): item is Bloque => item !== null);
    let espacio = historia ? 44 : 36;
    const alto = () => bloques.reduce((total, item) => total + item.alto, 0) + Math.max(0, bloques.length - 1) * espacio;
    while (espacio > 24 && alto() > fin - inicio) espacio--;
    if (alto() > fin - inicio) warnings.push({ field: 'body', message: 'La convocatoria no cabe en la zona segura. Acorta los textos antes de descargar.' });
    else {
      let y = inicio + (fin - inicio - alto()) / 2;
      for (const item of bloques) { pintar(item, y); y += item.alto + espacio; }
    }
    if (historia) firma();
    else {
      line(80, pie, 920);
      text('SAGRADA CENA | SEVILLA', 80, pie + 14, 920, 48, 32, { center: true, color: roles.firma, weight: '700', tracking: 3.84, min: 32 });
      sedeCanonica(pie + 62, true);
    }
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultadoDibujo(ctx, warnings);
  }
  if (id === 'M07') {
    font(80, fonts.display);
    ctx.letterSpacing = `${-.005 * 80}px`;
    const anchoTitulo = ctx.measureText(t.title.trim()).width;
    ctx.letterSpacing = '0px';
    const anchoSignos = 110 * (assets.crest.naturalWidth / assets.crest.naturalHeight + assets.parish.naturalWidth / assets.parish.naturalHeight);
    const reducirCabecera = anchoTitulo > 920 - anchoSignos - 72;
    const altoSigno = reducirCabecera ? 96 : 110;
    const anchoEscudo = altoSigno * assets.crest.naturalWidth / assets.crest.naturalHeight;
    const anchoParroquia = altoSigno * assets.parish.naturalWidth / assets.parish.naturalHeight;
    crest(80 + anchoEscudo / 2, 250, altoSigno);
    dibujarRecurso(ctx, assets.parish, 1000 - anchoParroquia, 250, anchoParroquia, altoSigno);
    const inicioTitulo = 80 + anchoEscudo + 36;
    const anchoHueco = 1000 - anchoParroquia - 36 - inicioTitulo;
    text(t.title.trim(), inicioTitulo, 276, anchoHueco, 102, reducirCabecera ? 72 : 80, { family: fonts.display, center: true, leading: 1.12, min: 32, field: 'title', label: 'El titular' });
    text(t.details.trim(), 80, 402, 920, 144, 62, { family: fonts.display, weight: '600', center: true, caps: true, color: roles.acento, leading: 1.12, min: 32, field: 'details', label: 'La fecha' });
    divisorIdentidad(ctx, palette, 548);
    const fuentes = (t.secciones ? bloquesDiarios(t.secciones) : [
      { titulo: t.eyebrow, valor: t.openingHours, campo: 'openingHours' as const, campoTitulo: 'eyebrow', camposTexto: [] as string[] },
      { titulo: t.reference, valor: t.body, campo: 'body' as const, campoTitulo: 'reference', camposTexto: [] as string[] },
      { titulo: t.cta, valor: t.rows, campo: 'rows' as const, campoTitulo: 'cta', camposTexto: [] as string[] },
    ]).filter(bloque => bloque.valor.trim());
    function medirDiaria(tamano: number) {
      return fuentes.map(bloque => {
        const titulo = tamano * 50 / 44;
        font(titulo, fonts.display, '600');
        ctx!.letterSpacing = `${-.005 * titulo}px`;
        const cabecera = bloque.titulo.trim() ? lines(bloque.titulo.trim(), 920) : [];
        ctx!.letterSpacing = '0px';
        const actos = bloque.valor.trim().split('\n').filter(valor => valor.trim()).map((valor, indice) => {
          const destacado = valor.trim().startsWith('*');
          font(tamano, fonts.text, destacado ? '700' : '400');
          return { campo: bloque.camposTexto[indice] ?? bloque.campo, destacado, filas: lines(valor.trim().replace(/^\*/, '').replace(/\s+·\s+/g, '\n'), 900) };
        });
        return { ...bloque, tamanoTitulo: titulo, cabecera, actos, alto: cabecera.length * titulo * 1.2 + (cabecera.length ? 12 : 0) + actos.reduce((total, acto) => total + acto.filas.length * tamano * 1.3, 0) };
      });
    }
    // Primero se comprimen los espacios; solo después se reduce toda la tipografía.
    const inicio = 570, disponible = format === '9-16' ? footerLineY - 280 - inicio : 640;
    let tamano = 44, separacion = 88, bloques = medirDiaria(tamano);
    const altoTotal = () => bloques.reduce((total, bloque) => total + bloque.alto, 0) + Math.max(0, bloques.length - 1) * separacion;
    while (separacion > 16 && altoTotal() > disponible) separacion -= 2;
    while (tamano > 32 && altoTotal() > disponible) bloques = medirDiaria(--tamano);
    {
      // Con pocos bloques el inicio no baja de 650; el aire restante se reparte entre ellos.
      let posicion = inicio + Math.max(0, Math.min(78, (disponible - altoTotal()) / 2));
      if (bloques.length > 1 && altoTotal() < disponible) separacion += Math.max(0, (disponible - altoTotal() - 2 * (posicion - inicio)) / (bloques.length - 1));
      ctx.save(); ctx.beginPath(); ctx.rect(80, inicio, 920, disponible); ctx.clip();
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (const bloque of bloques) {
        if (posicion + bloque.alto > inicio + disponible) warnings.push({ field: bloque.campo, day: t.details, message: `${t.details}: no cabe «${bloque.titulo || 'Sección sin título'}». Acorta el texto o divide las secciones en otra historia.`, marca: { inicio: Math.min(posicion, inicio + disponible - 48), fin: Math.min(posicion + bloque.alto, inicio + disponible), etiqueta: `No cabe: ${bloque.titulo || 'Sección sin título'}` } });
        font(bloque.tamanoTitulo, fonts.display, '600'); ctx.fillStyle = roles.acento;
        ctx.letterSpacing = `${-.005 * bloque.tamanoTitulo}px`;
        for (const fila of bloque.cabecera) { textoConCaja(ctx, bloque.campoTitulo, fila, 540, posicion, { inicio, fin: inicio + disponible }); posicion += bloque.tamanoTitulo * 1.2; }
        ctx.letterSpacing = '0px';
        if (bloque.cabecera.length) posicion += 12;
        ctx.fillStyle = roles.texto;
        for (const acto of bloque.actos) {
          font(tamano, fonts.text, acto.destacado ? '700' : '400');
          for (const fila of acto.filas) { textoConCaja(ctx, acto.campo, fila, 540, posicion, { inicio, fin: inicio + disponible }); posicion += tamano * 1.3; }
        }
        posicion += separacion;
      }
      ctx.restore();
    }
    if (format === '9-16') {
      firma();
  dibujarDetalleIlustrado(ctx, assets, composition);
  dibujarEmblemaParroquial(ctx, assets, composition);
    } else {
      line(80, 1490, 920);
      text('SAGRADA CENA | SEVILLA', 80, 1510, 920, 52, 32, { weight: '700', tracking: 3.84, center: true, color: roles.texto, min: 32 });
    }
    dibujarEmblemaParroquial(ctx, assets, composition);
    return resultadoDibujo(ctx, warnings);
  }
  if (composition.cultoTitular) {
    warnings.push(...(programaCulto ? dibujarProgramaCulto(ctx, composition, palette, fonts, assets.crest, number) : dibujarCulto(ctx, composition, palette, fonts, contentEnd, assets.photo, assets.crest, number)));
  } else {
  let y = safe.top + (micro ? 60 : 0);
  const title = t.title.trim();
  const center = id === 'M02' && v === 0 || id === 'M05' || id === 'M06';

  const semanal = id === 'M02' && v === 2;
  const heraldica = id === 'M02' && v === 0;
  if (heraldica) {
    // La medición y el dibujo comparten reglas; el pie conserva su posición.
    const opcionesTitulo = { family: fonts.display, color: heading, center: true, leading: 1.12, field: 'title' as const, label: 'El titular', min: 36 };
    const opcionesReferencia = { family: fonts.editorial, italic: true, center: true, field: 'reference' as const, label: 'La referencia', min: 28 };
    const opcionesEtiqueta = { field: 'eyebrow' as const, weight: '700', color: roles.acento, center: true, caps: true, tracking: 4, min: 22 };
    const altoTitulo = title ? text(title, 80, 0, 920, 250, 78, { ...opcionesTitulo, medir: true }) : 0;
    const altoReferencia = t.reference ? text(t.reference, 80, 0, 920, 180, 46, { ...opcionesReferencia, medir: true }) : 0;
    const altoEtiqueta = t.eyebrow ? text(t.eyebrow, 80, 0, 920, 70, 26, { ...opcionesEtiqueta, medir: true }) + 26 : 0;
    const separacion = 48 + (altoReferencia ? 30 : 0);
    const altoEscudo = Math.min(460, 920 * assets.crest.naturalHeight / assets.crest.naturalWidth, footerLineY - safe.top - altoTitulo - altoReferencia - altoEtiqueta - separacion);
    const altoGrupo = altoEscudo + altoTitulo + altoReferencia + altoEtiqueta + separacion;
    y = safe.top + (footerLineY - safe.top - altoGrupo) / 2;
    crest(540, y, altoEscudo); y += altoEscudo + 48;
    divisorIdentidad(ctx, palette, y - 24);
    if (t.eyebrow) { text(t.eyebrow, 80, y, 920, 70, 26, opcionesEtiqueta); y += altoEtiqueta; }
    if (title) text(title, 80, y, 920, 250, 78, opcionesTitulo);
    y += altoTitulo + (altoReferencia ? 30 : 0);
    if (t.reference) text(t.reference, 80, y, 920, 180, 46, opcionesReferencia);
  } else if (id === 'M06') {
    crest(540, y, 205); y += 260;
  } else if (id === 'M01' && v === 1) {
    const h = Math.min(540, (contentEnd - y) * .55), w = h * .8;
    photograph(540 - w / 2, y, w, h, true); y += h + 40;
  } else if (id === 'M04' || id === 'M03' && v === 1) {
    const photoHeight = id === 'M04' ? format === '4-5' ? 380 : 480 : Math.min(480, (contentEnd - y) * .42);
    photograph(0, y, 1080, photoHeight); y += photoHeight + 40;
  } else if (fullPhoto) {
    y = Math.max(safe.top, height * .42);
  }

  const citaPapel = id === 'M05' && v === 1;
  if (citaPapel) {
    const inicioEditorial = safe.top + 60;
    const etiqueta = { field: 'eyebrow' as const, weight: '700', color: roles.acento, center: true, caps: true, tracking: 4, min: 22 };
    const titular = { family: fonts.display, color: heading, center: true, leading: 1.12, field: 'title' as const, label: 'El titular', min: 36 };
    const cuerpo = { family: fonts.editorial, italic: true, center: true, leading: 1.25, field: 'body' as const, label: 'El texto', min: 30 };
    const referencia = { family: fonts.editorial, italic: true, color: roles.secundario, center: true, field: 'reference' as const, label: 'La referencia', min: 28 };
    const altoEtiqueta = t.eyebrow ? text(t.eyebrow, 80, 0, 920, 70, 26, { ...etiqueta, medir: true }) + 26 : 0;
    const altoTitulo = text(title, 80, 0, 920, 140, 78, { ...titular, medir: true });
    const espacioCuerpo = Math.max(0, contentEnd - inicioEditorial - altoEtiqueta - 52 - altoTitulo - 30 - (t.reference ? 90 : 0));
    const altoCuerpo = t.body ? text(t.body, 80, 0, 920, espacioCuerpo, 54, { ...cuerpo, medir: true }) + 24 : 0;
    const espacioReferencia = Math.max(0, contentEnd - inicioEditorial - altoEtiqueta - 52 - altoTitulo - 30 - altoCuerpo);
    const altoReferencia = t.reference ? text(t.reference, 80, 0, 920, espacioReferencia, 32, { ...referencia, medir: true }) : 0;
    const altoGrupo = altoEtiqueta + 52 + altoTitulo + 30 + altoCuerpo + altoReferencia;
    y = inicioEditorial + Math.max(0, (contentEnd - inicioEditorial - altoGrupo) / 2);
    if (t.eyebrow) text(t.eyebrow, 80, y, 920, 70, 26, etiqueta);
    y += altoEtiqueta;
    diamond(y + 8); y += 52;
    text(title, 80, y, 920, 140, 78, titular); y += altoTitulo + 30;
    if (t.body) text(t.body, 80, y, 920, espacioCuerpo, 54, cuerpo);
    y += altoCuerpo;
    if (t.reference) text(t.reference, 80, y, 920, espacioReferencia, 32, referencia);
  }
  if (t.eyebrow && !heraldica && !semanal && !citaPapel) {
    if (id === 'M04') {
      font(24, fonts.text, '700'); ctx.textBaseline = 'top';
      const tinta = ctx.measureText(t.eyebrow.toLocaleUpperCase('es'));
      const altoBanda = tinta.actualBoundingBoxDescent + tinta.actualBoundingBoxAscent + 52;
      ctx.fillStyle = roles.sello; rectanguloNitido(ctx, 80, y, 920, altoBanda);
      text(t.eyebrow, 100, y + 26 + tinta.actualBoundingBoxAscent, 880, 34, 24, { field: 'eyebrow', color: palette.white, weight: '700', caps: true, min: 24, tracking: 3 }); y += altoBanda + 32;
    } else y += text(t.eyebrow, 80, y, 920, 70, 26, { field: 'eyebrow', weight: '700', color: roles.acento, center, caps: true, tracking: 4, min: 22 }) + 26;
  }
  const titleHeight = Math.min(id === 'M05' ? 140 : 250, (contentEnd - y) * .42);
  if (!heraldica && !semanal && !citaPapel) y += text(title, 80, y, 920, titleHeight, id === 'M06' ? 92 : 78, { family: fonts.display, color: heading, center, leading: 1.12, field: 'title' as const, label: 'El titular', min: 36 }) + 30;

  if (!heraldica && !semanal && !citaPapel) divisorIdentidad(ctx, palette, y - 15, center ? 540 : 140);

  if (semanal) {
    // Ambos signos conservan su proporción natural y el mismo alto visible.
    const altoSigno = 78;
    const anchoEscudo = altoSigno * assets.crest.naturalWidth / assets.crest.naturalHeight;
    crest(80 + anchoEscudo / 2, safe.top, altoSigno);
    const anchoEmblema = altoSigno * assets.parish.naturalWidth / assets.parish.naturalHeight;
    dibujarRecurso(ctx, assets.parish, 1000 - anchoEmblema, safe.top, anchoEmblema, altoSigno);
    const margenTitulo = Math.max(anchoEscudo, anchoEmblema) + 22;
    text(title, 80 + margenTitulo, safe.top + 16, 920 - 2 * margenTitulo, 62, 46, { family: fonts.display, center: true, min: 32, leading: 1.12, field: 'title' as const, label: 'El titular' });
    divisorIdentidad(ctx, palette, safe.top + 94);
    const inicio = safe.top + 106;
    const limite = footerLineY - 12;
    const grupos = agendaGroups(t.rows);
    // Redistribuye las palabras entre renglones, sin dejar una palabra huérfana si hay alternativa.
    function equilibradas(valor: string, ancho: number): string[] {
      const filas = lines(valor, ancho);
      for (let i = filas.length - 1; i > 0; i--) {
        let anteriores = filas[i - 1].split(' ');
        while (anteriores.length > 2) {
          const candidata = anteriores.at(-1)! + ' ' + filas[i];
          if (ctx!.measureText(candidata).width > ancho) break;
          const previo = anteriores.slice(0, -1).join(' ');
          const mejora = Math.abs(ctx!.measureText(previo).width - ctx!.measureText(candidata).width) < Math.abs(ctx!.measureText(filas[i - 1]).width - ctx!.measureText(filas[i]).width);
          if (!mejora && filas[i].split(' ').length > 1) break;
          filas[i] = candidata; filas[i - 1] = previo; anteriores = previo.split(' ');
        }
      }
      return filas;
    }
    let separacion = 6;
    function medir(cuerpo: number) {
      const cabecera = cuerpo * 1.25;
      return grupos.map((grupo, indiceGrupo) => {
        font(cabecera, fonts.editorial, '700');
        const dias = equilibradas(grupo.day, 920);
        const primeraFila = grupos.slice(0, indiceGrupo).reduce((total, item) => total + item.descriptions.length, 0);
        const procedencias = t.seccionesDias?.flatMap((dia, indice) => dia.filter(item => lineaSeccion(item).trim()).map(item => ({ dia: indice, id: item.id })));
        const indiceDia = procedencias?.[primeraFila]?.dia ?? indiceGrupo;
        const actos = grupo.descriptions.map((descripcion, indiceActo) => {
          const destacada = descripcion.startsWith('*') || /^(Santa Misa|Misa de Hermandad|Jueves Eucarístico|Triduo|Quinario|Función|Reposición|Culto|Besamanos|Besapiés)\b/i.test(descripcion);
          font(cuerpo, fonts.text, destacada ? '700' : '400');
          const valor = descripcion.replace(/^\*/, '').trim().replace(/\s*(?:[·|]\s*)?(\d{1,2}:\d{2}(?:\s*[-–]\s*\d{1,2}:\d{2})?(?:\s+y\s+\d{1,2}:\d{2}(?:\s*[-–]\s*\d{1,2}:\d{2})?)?\s*h?)$/, ' | $1');
          return { campo: t.seccionesDias ? `secciones-${procedencias?.[primeraFila + indiceActo]?.dia}-${procedencias?.[primeraFila + indiceActo]?.id}-texto` : 'rows', destacada, filas: equilibradas(valor, 900) };
        });
        return { ...grupo, campoCabecera: t.seccionesDias ? `cabecera-${indiceDia}` : 'rows', dias, actos, alto: dias.length * cabecera * 1.08 + actos.reduce((total, acto) => total + acto.filas.length * cuerpo * 1.12, 0) + separacion };
      });
    }
    let cuerpo = 32, bloques = medir(cuerpo);
    // Las láminas históricas conservan exactamente su ajuste; las nuevas agotan primero los espacios.
    const nuevas = t.seccionesDias?.some(dia => dia.some(seccion => !seccion.historica || seccion.titulo !== seccion.historica.titulo || seccion.texto !== seccion.historica.texto));
    while (nuevas && separacion > 0 && bloques.reduce((alto, bloque) => alto + bloque.alto, 0) > limite - inicio) { separacion--; bloques = medir(cuerpo); }
    while (cuerpo > 24 && bloques.reduce((alto, bloque) => alto + bloque.alto, 0) > limite - inicio) bloques = medir(--cuerpo);
    const alto = bloques.reduce((total, bloque) => total + bloque.alto, 0);
    if (alto > limite - inicio) {
      const sobran = Math.ceil((alto - (limite - inicio)) / (cuerpo * 1.12));
      let acumulado = inicio;
      for (const bloque of bloques) {
        if (acumulado + bloque.alto - separacion > limite) warnings.push({ field: 'rows', day: bloque.day, message: 'La semana no cabe. Acorta las líneas de ' + bloque.day + ' o divide la agenda en dos láminas. Sobran ' + sobran + ' renglones al tamaño mínimo.', marca: { inicio: Math.min(acumulado, limite - 48), fin: Math.min(acumulado + bloque.alto, limite), etiqueta: `No cabe: ${bloque.day}` } });
        acumulado += bloque.alto;
      }
    }
    {
      ctx.save(); ctx.beginPath(); ctx.rect(80, inicio, 920, limite - inicio); ctx.clip();
      y = inicio;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = ink;
      for (const bloque of bloques) {
        font(cuerpo * 1.25, fonts.editorial, '700');
        ctx.fillStyle = ink;
        for (const dia of bloque.dias) { textoConCaja(ctx, bloque.campoCabecera, dia, 80 + Math.max(0, ctx.measureText(dia).actualBoundingBoxLeft), y, { inicio, fin: limite }); y += cuerpo * 1.25 * 1.08; }
        for (const acto of bloque.actos) {
          font(cuerpo, fonts.text, acto.destacada ? '700' : '400');
          let horario = false;
          for (const fila of acto.filas) {
            const separador = fila.indexOf('|');
            if (separador >= 0) {
              const nombre = fila.slice(0, separador);
              ctx.fillStyle = ink; textoConCaja(ctx, acto.campo, nombre, 100, y, { inicio, fin: limite });
              ctx.fillStyle = roles.acento; textoConCaja(ctx, acto.campo, fila.slice(separador), 100 + ctx.measureText(nombre).width, y, { inicio, fin: limite });
              horario = true;
            } else { ctx.fillStyle = horario ? roles.acento : ink; textoConCaja(ctx, acto.campo, fila, 100, y, { inicio, fin: limite }); }
            y += cuerpo * 1.12;
          }
        }
        y += separacion;
      }
      ctx.restore();
    }
    if (t.openingHours.trim()) {
      font(23, fonts.text);
      const horario = t.openingHours.trim().split('\n').flatMap(fila => equilibradas(fila, 480));
      if (horario.length > 5) warnings.push({ field: 'openingHours', message: 'El horario de apertura no cabe junto a la firma. Acorta el horario a cinco renglones.', marca: { inicio: footerY, fin: safe.bottom, etiqueta: 'No cabe: horario de apertura' } });
      {
        ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = ink;
        font(24, fonts.editorial, '700'); pintarTexto(ctx, 'Horario de apertura', 1000 - Math.max(0, ctx.measureText('Horario de apertura').actualBoundingBoxRight), footerY - 2);
        font(23, fonts.text);
        horario.slice(0, 5).forEach((fila, i) => textoConCaja(ctx!, 'openingHours', fila, 1000 - Math.max(0, ctx!.measureText(fila).actualBoundingBoxRight), footerY + 26 + i * 25));
      }
    }
  }

  if ((id === 'M02' && v === 1) || (id === 'M03' && v === 2)) {
    const entries = agendaRows(t.rows);
    const available = contentEnd - y - (t.reference ? 70 : 0);
    const rowHeight = available / Math.max(1, entries.length);
    if (rowHeight < 90) warnings.push({ field: 'rows', message: 'Hay demasiados actos para esta lámina. Divide la agenda o cronología.' });
    entries.forEach((entry, index) => {
      if (rowHeight < 60) return;
      const { day, description: event } = entry;
      const rowY = y + index * rowHeight;
      line(80, rowY, 920);
      text(day, 80, rowY + 18, 245, rowHeight - 24, 42, { family: fonts.editorial, weight: '700', color: heading, field: 'rows' as const, label: 'Un día o año', min: 28 });
      text(event, 365, rowY + 18, 635, rowHeight - 24, 34, { italic: true, weight: id === 'M02' ? '300' : '400', field: 'rows' as const, label: 'Un acto', min: 28 });
    });
    y += available;
  } else if (!citaPapel && t.body && (id === 'M02B' || id === 'M03' || id === 'M04' || id === 'M05')) {
    const reserved = (t.details ? id === 'M04' ? bandaDatosM04(0, true) : 100 : 0) + (t.reference ? 90 : 0) + (id === 'M03' && v === 3 ? 120 : 0);
    const room = Math.max(0, contentEnd - y - reserved);
    y += text(t.body, 80, y, 920, room, id === 'M05' ? 54 : 37, { family: id === 'M05' ? fonts.editorial : fonts.text, italic: id === 'M05', center: id === 'M05', leading: id === 'M05' ? 1.25 : 1.48, field: 'body' as const, label: 'El texto', min: 30 }) + 24;
  }

  if (t.details && (id === 'M01' || id === 'M04')) {
    if (id === 'M04') {
      y += bandaDatosM04(y);
    } else y += text(t.details, 80, y, 920, 100, 40, { italic: true, weight: '300', field: 'details' as const, label: 'La fecha y hora' }) + 22;
  }
  if (t.reference && !heraldica && !semanal && !citaPapel) text(t.reference, 80, y, 920, Math.max(0, contentEnd - y), 32, { family: fonts.editorial, italic: true, color: roles.secundario, center, field: 'reference' as const, label: 'La referencia', min: 28 });
  if (id === 'M03' && v === 3 && t.cta.trim()) {
    const buttonY = contentEnd - 80;
    ctx.fillStyle = roles.banda; rectanguloNitido(ctx, 80, buttonY, 920, 72);
    text(t.cta.trim(), 104, buttonY + 18, 872, 40, 28, { center: true, weight: '700', min: 24, field: 'cta' as const, label: 'La dirección web' });
  }
  if (id === 'M02B') line(80, safe.top - 20, 920);
  }
  }
  firma();
  dibujarDetalleIlustrado(ctx, assets, composition);
  dibujarEmblemaParroquial(ctx, assets, composition);
  function textoSede(centrado = false) {
    const credito = !centrado && usesPhoto && assets.photo && composition.credit ? `Foto: ${composition.credit}` : '';
    return sedeParaFirma(ctx!, fonts.text, credito, safe.right - sede.x, sede.tamano, esPlantillaVisual(id) ? 18 : 16);
  }
  function sedeCanonica(yDirecto?: number, centrado = false) {
    ctx!.save();
    font(sede.tamano, fonts.text, '400');
    ctx!.letterSpacing = '0px'; ctx!.textAlign = centrado ? 'center' : 'left'; ctx!.textBaseline = 'alphabetic';
    ctx!.fillStyle = composition.cronica ? roles.texto : roles.secundario;
    const valor = textoSede(centrado), medida = ctx!.measureText(valor);
    const y = (yDirecto ?? (footerLineY + sede.desplazamientoY)) + medida.actualBoundingBoxAscent;
    pintarTexto(ctx!, valor, centrado ? 540 : sede.x, y);
    ctx!.restore();
  }
  function firma() {
    if (cultoBanda || programaCulto) return;
    // Posición común por formato; el contenido nunca desplaza el pie.
    const conFirma = !composition.cronica || composition.cronica.pagina === 0;
    if (conFirma) {
      line(80, footerLineY, 920);
      if (format === '4-5' && ((id === 'M02' && v === 0) || id === 'M06')) {
        text('SAGRADA CENA | SEVILLA', 80, footerY + 24, 920, 48, 32, { center: true, color: heading, weight: '700', tracking: 3.84, min: 32 });
        sedeCanonica(footerY + 86, true);
      } else {
        if (!heraldicaSuperior) crest(126, footerY, 112);
        ctx!.fillStyle = palette.gold; rectanguloNitido(ctx!, 198, footerY + 8, 1, 96);
        text('Sagrada\nCena\nSevilla', 225, footerY, 300, 120, 35, { family: fonts.editorial, italic: true, leading: 1.05, min: 35, color: heading });
        sedeCanonica();
      }
    }
    if (number) {
      font(26); ctx!.fillStyle = heading; ctx!.textAlign = 'left'; ctx!.textBaseline = 'alphabetic';
      const metrics = ctx!.measureText(number);
      // Alineamos la tinta al margen derecho y su centro al escudo de 112 px del pie.
      const baseline = footerY + 56 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
      textoConCaja(ctx!, !composition.domingo && !composition.cronica && !composition.evento && !composition.comunicado ? 'number' : undefined, number, safe.right - metrics.actualBoundingBoxRight, baseline);
    }
    const credits = usesPhoto && assets.photo && composition.credit ? `Foto: ${composition.credit}` : '';
    if (credits) {
      if (conFirma) {
        ctx!.save();
        font(sede.tamano, fonts.text, '400');
        ctx!.letterSpacing = '0px';
        const anchoSede = ctx!.measureText(textoSede()).width;
        // Las firmas centradas sitúan la sede más arriba y dejan libre esta línea.
        const sedeCentrada = format === '4-5' && ((id === 'M02' && v === 0) || id === 'M06');
        const anchoCredito = sedeCentrada ? safe.right - safe.left : safe.right - (sede.x + anchoSede + 24);
        let tamCredito = 20;
        for (;;) {
          font(tamCredito, fonts.text, '400');
          if (ctx!.measureText(credits).width <= anchoCredito || tamCredito <= (esPlantillaVisual(id) ? 18 : 16)) break;
          tamCredito--;
        }
        const cabe = ctx!.measureText(credits).width <= anchoCredito && !/[\r\n]/.test(credits);
        if (!cabe) warnings.push({ field: 'credit', message: 'El crédito fotográfico no cabe junto a la sede canónica al tamaño mínimo. Acórtalo antes de descargar.' });
        ctx!.fillStyle = composition.cronica ? roles.texto : roles?.secundario ?? (light ? palette.muted : palette.white);
        ctx!.textAlign = 'right'; ctx!.textBaseline = 'top';
        if (cabe) textoConCaja(ctx!, 'credit', credits, safe.right, creditoY);
        ctx!.restore();
      } else {
        text(credits, 80, creditoY, 920, 28, 20, { color: composition.cronica ? roles.texto : roles?.secundario ?? (light ? palette.muted : palette.white), min: 16, field: 'credit' as const, label: 'El crédito fotográfico' });
      }
    }
  }
  return resultadoDibujo(ctx, warnings.filter((item, index) => warnings.findIndex(other => other.field === item.field && other.message === item.message && other.day === item.day) === index));
}
