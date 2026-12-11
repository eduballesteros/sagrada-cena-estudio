import { firmaYoutube, veloBurdeosYoutube, fotoPanelYoutube, veloLateralYoutube } from './youtube';
import type { Assets } from './render';
import { alturaLogica } from './escala-lienzo';
import { rectanguloNitido } from './remuestreo';
import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, microcabecera, pintarIdentidad, remateInferior, remateSuperior, resolverTema } from './identidad';
import { nombreDescarga, geometriaPie, safeArea, type Format, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';
import { parametrosVelo } from './velos';

export const tituloCronica = 'Convivencia con la Banda de Música';
export function nombreCronica(fecha: string, formato: Format, pagina: number, total: number) {
  return nombreDescarga('cronica', formato, fecha, total > 1 ? String(pagina + 1).padStart(2, '0') + (pagina === 0 ? '-portada' : '-foto') : '');
}

/** Foto limpia salvo las transiciones locales que protegen la identidad y el pie. */
function componerCronica(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts): Problem[] {
  const tema = pieza.tema ?? 'oscuro', roles = resolverTema(p, tema);
  const segura = safeArea(pieza.format), alto = alturaLogica(ctx);
  const portada = pieza.cronica!.pagina === 0;
  const historia = pieza.format === '9-16';
  const inicio = geometriaPie(pieza.format).bottom - (historia ? 500 : 450);
  const color = tema === 'claro' ? p.paper : p['burgundy-deep'];
  const alfa = Math.round(parametrosVelo(pieza.nivelVelo).foto * 255).toString(16).padStart(2, '0');
  function velo(desde: number, hasta: number, cabecera = false) {
    const degradado = ctx.createLinearGradient(0, desde, 0, hasta);
    degradado.addColorStop(0, color + '00');
    if (cabecera) {
      degradado.addColorStop(.38, color + alfa); degradado.addColorStop(.65, color + alfa);
      degradado.addColorStop(1, color + '00');
    } else { degradado.addColorStop(1, color + alfa); }
    ctx.fillStyle = degradado; rectanguloNitido(ctx, 0, desde, 1080, cabecera ? hasta - desde : alto - desde);
  }
  // El mínimo alfa se alcanza antes de toda tinta, incluso en fotos blancas o negras.
  velo(portada ? inicio - 170 : geometriaPie(pieza.format).bottom - 260, portada ? inicio - 24 : geometriaPie(pieza.format).bottom - 190);
  const avisos: Problem[] = [];
  if (portada) {
    velo(segura.top - 64, segura.top + 100, true);
    microcabecera(ctx, p, fuentes, tema, segura.top, Number.NaN);
    const tamano = historia ? 76 : 64, minimo = historia ? 44 : 40;
    let titulo = medirIdentidad(ctx, { campo: 'title', valor: pieza.text.title.toLocaleUpperCase('es'), familia: fuentes.display, tamano, minimo, color: roles.titulo }, 920);
    for (let reduccion = 1; reduccion <= tamano - minimo && (titulo.excede || titulo.filas.length > 2); reduccion++) titulo = medirIdentidad(ctx, titulo.texto, 920, reduccion);
    const fecha = medirIdentidad(ctx, { campo: 'details', valor: pieza.text.details, familia: fuentes.editorial, tamano: historia ? 52 : 46, minimo: historia ? 36 : 32, cursiva: true, color: roles.acento }, 920);
    if (titulo.excede || titulo.filas.length > 2) avisos.push({ field: 'title', message: `El título de la crónica no cabe en dos líneas al mínimo de ${minimo} px. Acórtalo; no se dividen palabras.` });
    if (fecha.excede || fecha.filas.length > 2 || titulo.alto + fecha.alto + 44 > (historia ? 300 : 250)) avisos.push({ field: 'details', message: 'La fecha de la crónica no cabe en la zona segura. Acorta el texto antes de descargar.' });
    if (!avisos.length) {
      pintarIdentidad(ctx, titulo, 80, inicio, 920);
      const divisor = inicio + titulo.alto + 20;
      divisorIdentidad(ctx, p, divisor, 140);
      pintarIdentidad(ctx, fecha, 80, divisor + 24, 920);
    }
  }
  remateSuperior(ctx, p, tema); remateInferior(ctx, p, tema, alto, false);
  return avisos;
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarCronica(...argumentos: Parameters<typeof componerCronica>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerCronica(...argumentos));
}

/** Portada horizontal independiente de las fotografías del carrusel vertical. */
export function dibujarCronicaYoutube(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, assets: Assets): ResultadoDibujo {
  iniciarCajas(ctx);
  const claro = pieza.tema === 'claro';
  const fondo = claro ? p.paper : p['burgundy-deep'];
  const tinta = claro ? p.ink : p['on-dark'];
  const acento = claro ? p.burgundy : p['gold-light'];
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, 1280, 720);
  if (assets.photo) fotoPanelYoutube(ctx, assets.photo, pieza, 360, 920, pieza.cronicaYoutube?.fotoCompleta);
  if (assets.photo) veloBurdeosYoutube(ctx, pieza, p);
  veloLateralYoutube(ctx, fondo);
  const avisos = firmaYoutube(ctx, assets.crest, p, fuentes, pieza, 680, true, !!assets.photo, assets.parish);
  const ancho = 624;
  const antetitulo = medirIdentidad(ctx, { campo: 'eyebrow', valor: 'CRÓNICA', familia: fuentes.text, peso: '700', tamano: 30, minimo: 30, color: acento }, ancho);
  let titulo = medirIdentidad(ctx, { campo: 'title', valor: pieza.text.title, familia: fuentes.display, tamano: 96, minimo: 58, tracking: -96 * .005, color: tinta }, ancho);
  for (let tam = 95; tam >= 58 && (titulo.excede || titulo.filas.length > 3 || titulo.alto > 330); tam--) {
    titulo = medirIdentidad(ctx, { ...titulo.texto, tamano: tam, tracking: -tam * .005 }, ancho);
  }
  const fecha = medirIdentidad(ctx, { campo: 'details', valor: pieza.text.details, familia: fuentes.editorial, cursiva: true, tamano: 40, minimo: 28, color: tinta }, ancho);
  let fechaAjustada = fecha;
  for (let reduccion = 1; reduccion <= 12 && (fechaAjustada.excede || fechaAjustada.filas.length > 1); reduccion++) fechaAjustada = medirIdentidad(ctx, fecha.texto, ancho, reduccion);
  if (titulo.excede || titulo.filas.length > 3 || titulo.alto > 330) avisos.push({ field: 'title', message: 'El título de la crónica no cabe en tres líneas a 58 px. Acórtalo antes de descargar.' });
  if (fechaAjustada.excede || fechaAjustada.filas.length > 1) avisos.push({ field: 'details', message: 'La fecha no cabe en una línea de YouTube. Acórtala antes de descargar.' });
  pintarIdentidad(ctx, antetitulo, 50, 60, ancho);
  if (!avisos.some(a => a.field === 'title')) pintarIdentidad(ctx, titulo, 50, 120, ancho);
  if (!avisos.some(a => a.field === 'details')) pintarIdentidad(ctx, fechaAjustada, 50, 478, ancho);
  return resultadoDibujo(ctx, avisos);
}
