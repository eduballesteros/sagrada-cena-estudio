import { firmaYoutube, fotoPanelYoutube, veloBurdeosYoutube } from './youtube';
import { alturaLogica } from './escala-lienzo';
import { dibujarRecurso, rectanguloNitido } from './remuestreo';
import { pintarTexto } from './texto-lienzo';
import { iniciarCajas, resultadoDibujo, textoConCaja, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, microcabecera, pintarIdentidad, remateInferior, remateSuperior, resolverTema, type TextoIdentidad } from './identidad';
import { SEDE_CANONICA, safeArea, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';
import { parametrosVelo } from './velos';
import { dibujarFoto } from './encuadre';
import type { ImagenTrabajo } from './imagenes-locales';

/** Portada horizontal exclusiva del culto; comparte la firma institucional de las publicaciones. */
export function dibujarCultoYoutube(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, foto: ImagenTrabajo | null, escudo: ImagenTrabajo, parroquia?: ImagenTrabajo | null): ResultadoDibujo {
  iniciarCajas(ctx);
  const claro = pieza.tema === 'claro';
  const tinta = claro ? p.ink : p['on-dark'];
  const acento = claro ? p.burgundy : p['gold-light'];
  const avisos: Problem[] = [];
  const lugar = pieza.text.reference.trim();
  const esSede = [SEDE_CANONICA, 'Iglesia de Ntra. Sra. de Consolación (Los Terceros)', 'Los Terceros'].some(sede => sede.toLocaleLowerCase('es') === lugar.replace(/\s+/g, ' ').toLocaleLowerCase('es'));
  const maximoTitulo = esSede ? 96 : 88;
  const titulo = [pieza.text.title.trim(), pieza.text.body.trim()].filter(Boolean).join(', ');
  let tam = 88, lineas: string[] = [], anchoTitulo = 528;
  function ajustarTitulo() {
    for (tam = maximoTitulo; tam >= 64; tam--) {
      ctx.font = `400 ${tam}px ${fuentes.display}`; ctx.letterSpacing = `${-tam * .005}px`;
      lineas = dividirLineasEquilibradas(ctx, titulo, anchoTitulo);
      if (lineas.length <= 3 && lineas.every(l => ctx.measureText(l).width <= anchoTitulo)) break;
    }
  }
  ajustarTitulo();
  // Las advocaciones extensas ganan ancho de panel antes de bajar de 64 px.
  if (tam < 64) { anchoTitulo = 680; ajustarTitulo(); }
  const division = anchoTitulo === 528 ? 640 : 768;
  ctx.letterSpacing = '0px';
  ctx.fillStyle = claro ? p.paper : p['burgundy-deep'];
  ctx.fillRect(0, 0, 1280, 720);
  if (foto) fotoPanelYoutube(ctx, foto, pieza, division, 1280 - division, pieza.cultoYoutube?.fotoCompleta);
  ctx.fillStyle = claro ? p.paper : p['burgundy-deep'];
  ctx.fillRect(0, 0, division, 720);
  if (foto) veloBurdeosYoutube(ctx, pieza, p, division, division + 180);
  avisos.push(...firmaYoutube(ctx, escudo, p, fuentes, pieza, division - 56, true, !!foto, parroquia));

  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  function linea(campo: 'eyebrow' | 'details' | 'reference', valor: string, y: number, tamano: number, minimo: number, peso = 400) {
    let tam = tamano;
    do { ctx.font = `${peso} ${tam}px ${fuentes.text}`; if (ctx.measureText(valor).width <= anchoTitulo) break; } while (--tam >= minimo);
    if (tam < minimo || /[\r\n]/.test(valor)) {
      avisos.push({ field: campo, message: 'El texto no cabe en una línea de la portada de YouTube. Acórtalo antes de descargar.' });
      return;
    }
    ctx.fillStyle = campo === 'reference' ? tinta : acento;
    textoConCaja(ctx, campo, valor, 57, y);
  }
  const dia = pieza.text.details.match(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/i)?.[0] ?? '';
  linea('eyebrow', [dia, pieza.text.eyebrow].filter(Boolean).join(' · ').toLocaleUpperCase('es'), 44, 30, 24, 700);
  ctx.fillStyle = tinta; ctx.font = `400 26px ${fuentes.text}`;
  pintarTexto(ctx, 'en honor a', 56, 92);
  ctx.fillStyle = tinta;
  if (tam < 64) avisos.push({ field: 'title', message: 'El Titular y la advocación no caben en tres líneas de YouTube a 64 px. Acorta los textos antes de descargar.' });
  else {
    ctx.font = `400 ${tam}px ${fuentes.display}`; ctx.letterSpacing = `${-tam * .005}px`;
    lineas.forEach((l, i) => textoConCaja(ctx, 'title', l, 56, 130 + i * tam * 1.08));
  }
  ctx.letterSpacing = '0px';
  linea('details', [pieza.text.details.trim().replace(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s+/i, ''), pieza.text.openingHours.trim()].filter(Boolean).join(' · '), esSede ? 504 : 458, 42, 34, 700);
  // La firma ya identifica la sede; otros lugares conservan su línea propia.
  if (!esSede) linea('reference', lugar, 514, 26, 20);
  if (pieza.cultoYoutube?.directo) {
    ctx.font = `700 24px ${fuentes.text}`; ctx.fillStyle = acento;
    pintarTexto(ctx, 'EN DIRECTO', division - 230, 92);
  }
  return resultadoDibujo(ctx, avisos);
}

function dividirLineasEquilibradas(ctx: CanvasRenderingContext2D, texto: string, ancho: number): string[] {
  const palabras = texto.trim().split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];
  const lineas: string[] = [];
  let actual = '';
  for (const palabra of palabras) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (ctx.measureText(prueba).width <= ancho || !actual) {
      actual = prueba;
    } else {
      lineas.push(actual);
      actual = palabra;
    }
  }
  if (actual) lineas.push(actual);
  // Si son 2 o 3 líneas, equilibrar para evitar una última palabra huérfana cuando quepa mejor.
  if (lineas.length === 2) {
    const total = palabras.length;
    let mejor: [string, string] | null = null;
    let mejorDif = Infinity;
    for (let i = 1; i < total; i++) {
      const a = palabras.slice(0, i).join(' '), b = palabras.slice(i).join(' ');
      const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width;
      if (wa <= ancho && wb <= ancho && Math.abs(wa - wb) < mejorDif) {
        mejorDif = Math.abs(wa - wb);
        mejor = [a, b];
      }
    }
    if (mejor) return mejor;
  }
  if (lineas.length === 3) {
    const total = palabras.length;
    let mejor: [string, string, string] | null = null;
    let mejorScore = Infinity;
    for (let i = 1; i < total - 1; i++) {
      const a = palabras.slice(0, i).join(' ');
      const wa = ctx.measureText(a).width;
      if (wa > ancho) break;
      for (let j = i + 1; j < total; j++) {
        const b = palabras.slice(i, j).join(' '), c = palabras.slice(j).join(' ');
        const wb = ctx.measureText(b).width, wc = ctx.measureText(c).width;
        if (wb <= ancho && wc <= ancho) {
          const media = (wa + wb + wc) / 3;
          const score = (wa - media) ** 2 + (wb - media) ** 2 + (wc - media) ** 2;
          if (score < mejorScore) {
            mejorScore = score;
            mejor = [a, b, c];
          }
        }
      }
    }
    if (mejor) return mejor;
  }
  return lineas;
}

/** Enlace devocional compartido por la banda y el programa. */
export function enlaceCulto(acto: string, titular: string): string {
  if (!acto || !titular) return '';
  if (/\b(a|al|de|del|en|por|con|para)$/i.test(acto)) return ' ';
  if (/^(señor|santísimo cristo)\b/i.test(titular)) return ' al ';
  if (/^(nuestra señora|virgen|maría)\b/i.test(titular)) return ' a ';
  return ' · ';
}

/** Composición editorial en banda: fotografía protagonista limpia arriba (~64 %) y banda serifa compacta con pie en 3 columnas. */
function componerCultoBanda(
  ctx: CanvasRenderingContext2D,
  pieza: Composition,
  p: Palette,
  fuentes: Fonts,
  foto: ImagenTrabajo | null,
  escudo: ImagenTrabajo | null,
  numero = '',
): Problem[] {
  const tema = pieza.tema ?? 'claro', claro = tema === 'claro';
  const historia = pieza.format === '9-16';
  const alto = alturaLogica(ctx);
  const margen = 72, ancho = 1080 - margen * 2;
  const t = pieza.text;
  const avisos: Problem[] = [];

  const yFin = historia ? 1776 : alto - 28;
  const altoPie = historia ? 132 : 114;
  const yLinea = yFin - altoPie;

  // 1. Titular devocional unificado (acto + Titular + advocación) en Cormorant Garamond caja alta/baja.
  const acto = t.eyebrow.trim(), titular = t.title.trim(), advocacion = t.body.trim();
  const enlace = enlaceCulto(acto, titular);
  const tituloCompleto = [[acto, titular].filter(Boolean).join(enlace), advocacion].filter(Boolean).join(', ');
  const fechaTexto = [t.details.trim(), t.openingHours.trim()].filter(Boolean).join(' · ');

  let tamTitulo = historia ? 60 : 54;
  const minTitulo = historia ? 38 : 34;
  let lineasTitulo: string[] = [];
  if (tituloCompleto) {
    ctx.save();
    for (;;) {
      ctx.font = `400 ${tamTitulo}px ${fuentes.editorial}`;
      lineasTitulo = dividirLineasEquilibradas(ctx, tituloCompleto, ancho);
      if ((lineasTitulo.length <= 3 && lineasTitulo.every(l => ctx.measureText(l).width <= ancho)) || tamTitulo <= minTitulo) break;
      tamTitulo -= 2;
    }
    if (lineasTitulo.length > 3 || lineasTitulo.some(l => ctx.measureText(l).width > ancho)) {
      avisos.push({ field: 'title', message: 'El acto, Titular y advocación no caben en tres líneas de la banda. Acorta los textos antes de descargar.' });
    }
    ctx.restore();
  }

  const interlineadoTitulo = Math.round(tamTitulo * 1.15);
  const altoTitulo = lineasTitulo.length ? lineasTitulo.length * interlineadoTitulo : 0;
  const tamCabecera = historia ? 34 : 30;
  let tamFecha = historia ? 48 : 42;
  ctx.save();
  for (;;) {
    ctx.font = `400 ${tamFecha}px ${fuentes.editorial}`;
    if (ctx.measureText(fechaTexto).width <= ancho || tamFecha <= 26) break;
    tamFecha--;
  }
  if (ctx.measureText(fechaTexto).width > ancho) avisos.push({ field: 'details', message: 'La fecha y hora no caben en la banda al tamaño mínimo. Acórtalas antes de descargar.' });
  ctx.restore();
  const altoFecha = fechaTexto ? tamFecha + (historia ? 18 : 14) : 0;

  const yFechaBase = yLinea - (historia ? 18 : 14);
  const yTituloFin = yLinea - altoFecha - (fechaTexto ? (historia ? 20 : 14) : (historia ? 24 : 18));
  const yTituloInicio = yTituloFin - altoTitulo;
  const yCabecera = yTituloInicio - (historia ? 44 : 38);
  const yBandaIdeal = yCabecera - (historia ? 36 : 30);
  const yBandaMin = historia ? 980 : 620;
  const yBandaMax = historia ? 1240 : 900;
  const yBanda = Math.max(yBandaMin, Math.min(yBandaMax, Math.round(yBandaIdeal)));

  if (yBandaIdeal < yBandaMin) {
    return [{ field: 'title', message: 'El texto del culto no cabe en la banda editorial. Acórtalo antes de descargar.' }];
  }

  // 2. Fotografía protagonista limpia arriba (sin velo superior que lave la corona ni el rostro).
  ctx.fillStyle = p.chapel;
  rectanguloNitido(ctx, 0, 0, 1080, yBanda);
  if (foto) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1080, yBanda);
    ctx.clip();
    dibujarFoto(ctx, foto, pieza, 0, 0, 1080, yBanda);
    ctx.restore();
  }

  // 3. Banda editorial inferior (papel crema en claro, burdeos institucional en oscuro).
  const fondoBanda = claro ? p.paper : p['burgundy-deep'];
  ctx.fillStyle = fondoBanda;
  rectanguloNitido(ctx, 0, yBanda, 1080, alto - yBanda);

  // Cabecera de Hermandad en burdeos / oro claro.
  ctx.save();
  ctx.font = `700 ${tamCabecera}px ${fuentes.editorial}`;
  ctx.fillStyle = claro ? p.burgundy : p['gold-light'];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const altoGrupo = tamCabecera + (historia ? 22 : 18) + altoTitulo;
  const yGrupo = yBanda === yBandaMax && lineasTitulo.length <= 2
    ? yBanda + Math.max(0, (yTituloFin - yBanda - altoGrupo) / 2)
    : yBanda + (historia ? 34 : 28);
  pintarTexto(ctx, 'Hermandad Sacramental de la Sagrada Cena', 540, yGrupo);

  // Titular devocional centrado en serifa clásica.
  ctx.font = `400 ${tamTitulo}px ${fuentes.editorial}`;
  ctx.fillStyle = claro ? p.ink : p['on-dark'];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const yStartTitulo = yGrupo + tamCabecera + (historia ? 22 : 18);
  lineasTitulo.forEach((linea, i) => {
    textoConCaja(ctx, i === 0 && acto ? 'eyebrow' : 'title', linea, 540, yStartTitulo + i * interlineadoTitulo);
  });

  // Fecha alineada a la derecha justo sobre la línea divisoria.
  if (fechaTexto) {
    ctx.font = `400 ${tamFecha}px ${fuentes.editorial}`;
    ctx.fillStyle = claro ? p.ink : p['gold-light'];
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    textoConCaja(ctx, t.details.trim() ? 'details' : 'openingHours', fechaTexto, 1080 - margen, yFechaBase);
  }

  // Línea horizontal fina separadora del pie compacto.
  ctx.fillStyle = claro ? p['line-strong'] : p['line-on-dark'];
  rectanguloNitido(ctx, margen, yLinea, ancho, 1.5);

  // 4. Pie compacto de 3 columnas: horarios/actos a la izquierda · escudo centrado · sede y foto a la derecha.
  const yPieContenido = yLinea + (historia ? 20 : 16);
  const altoEscudo = historia ? 94 : 84;
  if (escudo) {
    const anchoEscudo = altoEscudo * escudo.naturalWidth / escudo.naturalHeight;
    dibujarRecurso(ctx, escudo, 540 - anchoEscudo / 2, yPieContenido, anchoEscudo, altoEscudo);
  }

  // Columna izquierda: resumen de actos por día (rows).
  const textoIzquierda = t.rows.trim();
  if (textoIzquierda) {
    const anchoCol = 396;
    let tamIzq = historia ? 30 : 27;
    const filasRaw = textoIzquierda.split('\n').map(l => l.trim()).filter(Boolean);
    let filasIzq: string[] = [];
    for (;;) {
      ctx.font = `400 ${tamIzq}px ${fuentes.editorial}`;
      filasIzq = filasRaw.flatMap(f => dividirLineasEquilibradas(ctx, f, anchoCol));
      if ((filasIzq.length <= 3 && filasIzq.every(l => ctx.measureText(l).width <= anchoCol)) || tamIzq <= 20) break;
      tamIzq -= 1;
    }
    if (filasIzq.length > 3 || filasIzq.some(l => ctx.measureText(l).width > anchoCol)) {
      avisos.push({ field: t.rows.trim() ? 'rows' : 'reference', message: 'Los actos o el lugar no caben en las tres líneas del pie de banda. Reduce el texto o utiliza la lámina de programa antes de descargar.' });
    }
    ctx.font = `400 ${tamIzq}px ${fuentes.editorial}`;
    ctx.fillStyle = claro ? p.ink : p['on-dark'];
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const pasoIzq = Math.round(tamIzq * 1.28);
    const yIzq = yPieContenido + Math.max(0, Math.round((altoEscudo - filasIzq.length * pasoIzq) / 2));
    filasIzq.slice(0, 3).forEach((fila, i) => {
      textoConCaja(ctx, t.rows.trim() ? 'rows' : 'reference', fila, margen, yIzq + i * pasoIzq);
    });
  }

  // Columna derecha: sede canónica + crédito fotográfico en cursiva (+ paginación si hay carrusel).
  const lineasDerecha: { texto: string; campo?: string; cursiva: boolean; color: string }[] = [
    { texto: t.reference.trim() || SEDE_CANONICA, campo: 'reference', cursiva: true, color: claro ? p.ink : p['on-dark'] },
  ];
  if (foto && pieza.credit.trim()) {
    lineasDerecha.push({ texto: `Fotografía: ${pieza.credit.trim()}`, campo: 'credit', cursiva: true, color: claro ? p.ink : p['on-dark-muted'] });
  }
  if (numero) {
    lineasDerecha.push({ texto: numero, cursiva: false, color: claro ? p.burgundy : p['gold-light'] });
  }
  const anchoColDer = 410;
  let tamDer = historia ? 26 : 24;
  for (;;) {
    ctx.font = `italic 400 ${tamDer}px ${fuentes.editorial}`;
    if (lineasDerecha.every(l => ctx.measureText(l.texto).width <= anchoColDer) || tamDer <= 18) break;
    tamDer -= 1;
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  const pasoDer = Math.round(tamDer * 1.32);
  const yDer = yPieContenido + Math.max(0, Math.round((altoEscudo - lineasDerecha.length * pasoDer) / 2));
  lineasDerecha.forEach((item, i) => {
    ctx.font = `${item.cursiva ? 'italic ' : ''}400 ${tamDer}px ${fuentes.editorial}`;
    if (ctx.measureText(item.texto).width > anchoColDer || yDer + (i + 1) * pasoDer > yFin) {
      avisos.push({ field: item.campo === 'credit' ? 'credit' : 'reference', message: 'El lugar, sede, crédito o paginación no caben en el pie de banda al tamaño mínimo. Acorta los textos antes de descargar.' });
    }
    ctx.fillStyle = item.color;
    textoConCaja(ctx, item.campo, item.texto, 1080 - margen, yDer + i * pasoDer);
  });

  ctx.restore();
  return avisos;
}

/** Dirección A: el grupo crece hacia arriba y su velo acompaña la primera tinta. */
function componerCulto(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, fin: number, foto: ImagenTrabajo | null = null, escudo: ImagenTrabajo | null = null, numero = ''): Problem[] {
  if (pieza.cultoComposicion === 'banda') {
    return componerCultoBanda(ctx, pieza, p, fuentes, foto, escudo, numero);
  }
  const tema = pieza.tema ?? 'oscuro', claro = tema === 'claro';
  const roles = resolverTema(p, tema), segura = safeArea(pieza.format);
  const historia = pieza.format === '9-16';
  const inicio = historia ? 820 : 560, limite = fin - 32, ancho = 900;
  const t = pieza.text;
  const devocion: TextoIdentidad[] = [
    { campo: 'eyebrow', valor: t.eyebrow.toLocaleUpperCase('es'), familia: fuentes.display, peso: '600', tracking: historia ? 2.5 : 2, tamano: historia ? 74 : 64, minimo: historia ? 44 : 40, color: roles.titulo },
    { campo: 'title', valor: t.title, familia: fuentes.editorial, cursiva: true, tamano: historia ? 52 : 46, minimo: historia ? 34 : 32, color: claro ? p.ink : p['gold-light'] },
    { campo: 'body', valor: t.body, familia: fuentes.editorial, cursiva: true, tamano: historia ? 34 : 30, minimo: historia ? 26 : 24, color: claro ? p.ink : p['on-dark-muted'] },
  ];
  const datos: TextoIdentidad[] = [
    { campo: t.details.trim() ? 'details' : 'openingHours', campoSecundario: 'openingHours', valor: [t.details.trim(), t.openingHours.trim()].filter(Boolean).join(' | '), familia: fuentes.text, peso: '700', tamano: historia ? 42 : 38, minimo: historia ? 32 : 30, color: roles.acento, separador: roles.separador },
    { campo: 'rows', valor: t.rows, familia: fuentes.text, tamano: historia ? 34 : 30, minimo: historia ? 26 : 24, color: roles.texto, dia: true },
    { campo: 'reference', valor: t.reference, familia: fuentes.editorial, cursiva: true, tamano: historia ? 34 : 30, minimo: historia ? 26 : 24, color: roles.secundario },
  ];
  // Prioriza una línea antes de aceptar un salto, conservando el tracking.
  const acto = devocion[0];
  while (acto.tamano > acto.minimo && medirIdentidad(ctx, acto, ancho).filas.length > 1) acto.tamano--;
  if (medirIdentidad(ctx, acto, ancho).filas.length > 1) {
    const palabras = acto.valor.trim().split(/\s+/);
    const cortes = palabras.slice(1).flatMap((_, i) => {
      const izquierda = palabras.slice(0, i + 1), derecha = palabras.slice(i + 1);
      if (/^(a|al|ante|bajo|con|contra|de|del|desde|durante|en|entre|hacia|hasta|mediante|para|por|según|sin|sobre|tras|el|la|los|las|un|una|unos|unas)$/i.test(izquierda.at(-1)!) || derecha.length === 1 && derecha[0].length <= 6) return [];
      const valor = izquierda.join(' ') + '\n' + derecha.join(' ');
      const medida = medirIdentidad(ctx, { ...acto, valor }, ancho);
      return medida.filas.length === 2 && !medida.excede ? [{ valor, diferencia: Math.abs(medida.filas[0].ancho - medida.filas[1].ancho) }] : [];
    });
    cortes.sort((a, b) => a.diferencia - b.diferencia);
    if (cortes[0]) acto.valor = cortes[0].valor;
    else return [{ field: 'eyebrow', message: 'El acto no cabe en dos líneas equilibradas al tamaño mínimo. Acorta el texto antes de descargar.' }];
  }
  devocion[1].tamano = Math.min(devocion[1].tamano, acto.tamano - 2);
  function medir(reduccion: number) {
    const superior = devocion.filter(b => b.valor.trim()).map(b => medirIdentidad(ctx, b, ancho, reduccion));
    const inferior = datos.filter(b => b.valor.trim()).map(b => medirIdentidad(ctx, b, ancho, reduccion));
    const bloques = [...superior, ...inferior], hueco = Math.max(12, (historia ? 22 : 18) - reduccion / 2);
    const divisor = superior.length > 0 && inferior.length > 0;
    const aireDivisor = Math.max(26, (historia ? 36 : 32) - Math.round(reduccion / 2));
    const separacion = (grupo: typeof superior, indice: number) => {
      if (indice === grupo.length - 1) return 0;
      const campo = grupo[indice].texto.campo, siguiente = grupo[indice + 1].texto.campo;
      return hueco + (campo === 'eyebrow' && siguiente === 'title' ? -4 : 0)
        + ((campo === 'details' || campo === 'openingHours') && (siguiente === 'rows' || siguiente === 'reference') ? 4 : 0);
    };
    const altoGrupo = (grupo: typeof superior) => grupo.reduce((total, b, i) => total + b.alto + separacion(grupo, i), 0);
    const altoSuperior = altoGrupo(superior);
    const alto = altoSuperior + altoGrupo(inferior) + (divisor ? aireDivisor : 0);
    return { superior, inferior, bloques, divisor, aireDivisor, separacion, altoSuperior, alto };
  }
  // En convocatorias breves se conserva la mitad superior sin velo denso,
  // también si el tracking hace saltar el acto a dos líneas.
  const inicioAjuste = !t.body.trim() && !t.rows.trim() ? Math.max(inicio, alturaLogica(ctx) / 2 + 24) : inicio;
  let plano = medir(0), reduccion = 0;
  while (reduccion < 40 && (plano.alto > limite - inicioAjuste || plano.bloques.some(b => b.excede))) plano = medir(++reduccion);
  const excede = plano.alto > limite - inicio || plano.bloques.some(b => b.excede);
  const yTexto = Math.max(inicio, limite - plano.alto);
  const color = claro ? p.paper : p['burgundy-deep'], pie = claro ? p.wash : p['burgundy-darker'];
  const alfa = parametrosVelo(pieza.nivelVelo).foto;
  const conAlfa = (tinta: string, valor: number) => tinta + Math.round(valor * 255).toString(16).padStart(2, '0');
  const alto = alturaLogica(ctx), y0 = Math.max(historia ? 660 : 420, yTexto - (historia ? 280 : 240));
  const tramo = yTexto - 24 - y0, alfaTexto = claro ? Math.max(alfa, .90) : alfa;
  const velo = ctx.createLinearGradient(0, y0, 0, alto);
  for (const [posicion, factor] of [[0, 0], [.30, .12], [.62, .48], [.85, .84], [1, 1]]) {
    velo.addColorStop(posicion * tramo / (alto - y0), conAlfa(color, alfaTexto * factor));
  }
  // El separador oro también es texto: alcanza AA sobre la foto adversa.
  const yDatos = yTexto + plano.altoSuperior + (plano.divisor ? plano.aireDivisor : 0);
  if (!excede && plano.inferior.length) velo.addColorStop((yDatos - 24 - y0) / (alto - y0), conAlfa(color, Math.max(alfa, claro ? .96 : .92)));
  velo.addColorStop((fin - y0) / (alto - y0), conAlfa(pie, Math.max(alfa, .96)));
  velo.addColorStop(1, conAlfa(pie, Math.max(alfa, .96)));
  ctx.fillStyle = velo; rectanguloNitido(ctx, 0, y0, 1080, alto - y0);
  // El velo nace en el borde y se disuelve sin una banda sobre las potencias.
  const altoCabecera = historia ? 420 : 220;
  const cabecera = ctx.createLinearGradient(0, 0, 0, altoCabecera);
  const paradas = historia
    ? [[0, .65], [.55, 1], [.67, 1], [.80, .38], [.91, .10], [1, 0]]
    : [[0, 1], [.42, 1], [.68, .42], [.86, .12], [1, 0]];
  for (const [posicion, factor] of paradas) cabecera.addColorStop(posicion, conAlfa(color, alfa * factor));
  ctx.fillStyle = cabecera; rectanguloNitido(ctx, 0, 0, 1080, altoCabecera);
  microcabecera(ctx, p, fuentes, tema, segura.top, Number.NaN);
  remateSuperior(ctx, p, tema, true); remateInferior(ctx, p, tema, alto, false);
  if (excede) return [{ field: 'rows', message: 'Los datos del culto no caben al tamaño mínimo en la zona segura. Acorta los textos antes de descargar.' }];
  let y = yTexto;
  for (const [indice, grupo] of [plano.superior, plano.inferior].entries()) {
    if (indice === 1 && plano.divisor) { divisorIdentidad(ctx, p, y + plano.aireDivisor / 2); y += plano.aireDivisor; }
    for (const [i, bloque] of grupo.entries()) { pintarIdentidad(ctx, bloque, 90, y, ancho, true); y += bloque.alto + plano.separacion(grupo, i); }
  }
  return [];
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarCulto(...argumentos: Parameters<typeof componerCulto>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerCulto(...argumentos));
}
