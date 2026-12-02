import { variantResources, type Problem, type FieldId, agendaGroups, agendaRows, contentWarnings, safeArea, validNumber, type Format, type StudioText, type TemplateId } from './model';
import { parametrosVelo, type NivelVelo } from './velos';
import { bloquesDiarios } from './secciones';

export type Palette = Record<'paper' | 'white' | 'wash' | 'burgundy' | 'burgundy-band' | 'burgundy-deep' | 'gold' | 'gold-light' | 'ink' | 'muted' | 'chapel', string>;
export type Fonts = { display: string; text: string; editorial: string };
export type Composition = {
  template: TemplateId; variant: number; format: Format; text: StudioText;
  zoom: number; positionY: number; opacity: number; credit: string;
  nivelVelo?: NivelVelo;
};
export type Assets = { crest: HTMLImageElement; texture: HTMLImageElement; parish: HTMLImageElement; photo: HTMLImageElement | null };

export function readPalette(element: Element): Palette {
  const css = getComputedStyle(element);
  return Object.fromEntries(['paper', 'white', 'wash', 'burgundy', 'burgundy-band', 'burgundy-deep', 'gold', 'gold-light', 'ink', 'muted', 'chapel'].map(key => [key, css.getPropertyValue(`--color-${key}`).trim()])) as Palette;
}

/** Un único renderizado a resolución de entrega: la interfaz solo escala el bitmap. */
export function renderComposition(canvas: HTMLCanvasElement, composition: Composition, assets: Assets, palette: Palette, fonts: Fonts): Problem[] {
  const { template: id, variant: v, format, text: t } = composition;
  const height = format === '4-5' ? 1350 : 1920;
  canvas.width = 1080; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Este navegador no permite dibujar el lienzo. Prueba con Chrome, Edge o Firefox actualizado.');
  const warnings = contentWarnings(id, v, t);
  const safe = safeArea(format, id === 'M06');
  const footerY = safe.bottom - 152;
  const footerLineY = footerY - 24;
  const number = id === 'M03' && validNumber(t.number) ? t.number.trim() : '';
  const contentEnd = safe.bottom - 200;
  const light = id === 'M02B' || id === 'M04' || (id === 'M03' && (v === 1 || v === 2)) || (id === 'M05' && v === 1);
  const ink = light ? palette.ink : palette.white;
  const heading = light ? palette.burgundy : palette.white;
  ctx.fillStyle = light ? palette.paper : palette['burgundy-band'];
  ctx.fillRect(0, 0, 1080, height);

  function cover(image: HTMLImageElement, x: number, y: number, width: number, h: number, framing = false) {
    const scale = Math.max(width / image.naturalWidth, h / image.naturalHeight) * (framing ? composition.zoom : 1);
    const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale;
    ctx!.save(); ctx!.beginPath(); ctx!.rect(x, y, width, h); ctx!.clip();
    ctx!.drawImage(image, x + (width - dw) / 2, y + (h - dh) * (framing ? composition.positionY / 100 : .5), dw, dh);
    ctx!.restore();
  }
  const resources = variantResources[id][v];
  const usesTexture = resources.texture;
  if (usesTexture) {
    const parametros = parametrosVelo(composition.nivelVelo);
    ctx.save(); ctx.globalAlpha = parametros.imagenPatrimonial; ctx.filter = 'grayscale(1)'; cover(assets.texture, 0, 0, 1080, height); ctx.restore();
    const veil = ctx.createLinearGradient(0, 0, 0, height);
    veil.addColorStop(0, palette['burgundy-band']); veil.addColorStop(1, palette['burgundy-deep']);
    ctx.save(); ctx.globalAlpha = parametros.veloPatrimonial; ctx.fillStyle = veil; ctx.fillRect(0, 0, 1080, height); ctx.restore();
  }
  function photograph(x: number, y: number, w: number, h: number, niche = false) {
    ctx!.save();
    if (niche) {
      ctx!.beginPath();
      // Canvas normaliza los radios que exceden el ancho, igual que el CSS
      // «999px 999px 0 0 / 42% 42% 0 0» del sistema de diseño.
      ctx!.roundRect(x, y, w, h, [{ x: 999, y: h * .42 }, { x: 999, y: h * .42 }, 0, 0]);
      ctx!.clip();
    }
    ctx!.fillStyle = palette.chapel; ctx!.fillRect(x, y, w, h);
    if (assets.photo) cover(assets.photo, x, y, w, h, true);
    ctx!.restore();
    if (niche) {
      ctx!.strokeStyle = palette.gold; ctx!.lineWidth = 1; ctx!.beginPath();
      ctx!.roundRect(x - 5, y - 5, w + 10, h + 10, [{ x: 999, y: (h + 10) * .42 }, { x: 999, y: (h + 10) * .42 }, 0, 0]); ctx!.stroke();
    }
  }
  const fullPhoto = resources.veil;
  const usesPhoto = resources.photo;
  if (fullPhoto) {
    photograph(0, 0, 1080, height);
    const veil = ctx.createLinearGradient(0, 0, 0, height);
    // El texto empieza en el 42% de altura; desde el 30% el velo cubre al menos el 80%.
    veil.addColorStop(0, `${palette['burgundy-deep']}22`);
    veil.addColorStop(.3, `${palette['burgundy-deep']}${Math.round(composition.opacity * 255).toString(16).padStart(2, '0')}`);
    veil.addColorStop(.62, palette['burgundy-deep']); veil.addColorStop(1, palette['burgundy-deep']);
    ctx.fillStyle = veil; ctx.fillRect(0, 0, 1080, height);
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
    ctx!.letterSpacing = `${options.tracking ?? 0}px`;
    for (;;) {
      font(actual, family, options.weight, options.italic); rows = lines(content, width);
      if (rows.length * actual * leading <= maxHeight || actual <= minimum) break;
      actual = Math.max(minimum, actual - 2);
    }
    const limit = Math.max(0, Math.floor(maxHeight / (actual * leading)));
    if (rows.length > limit) warnings.push({ field: options.field ?? 'eyebrow', message: `${options.label ?? 'Un texto'} no cabe. Acórtalo o divídelo en otra lámina.` });
    ctx!.fillStyle = options.color ?? ink; ctx!.textAlign = options.center ? 'center' : 'left'; ctx!.textBaseline = 'top';
    if (!options.medir) rows.slice(0, limit).forEach((line, i) => ctx!.fillText(line, options.center ? x + width / 2 : x, y + i * actual * leading));
    ctx!.letterSpacing = '0px';
    return Math.min(rows.length, limit) * actual * leading;
  }
  function line(x: number, y: number, width: number) { ctx!.fillStyle = palette.gold; ctx!.fillRect(x, y, width, 1); }
  function crest(x: number, y: number, h: number) {
    const w = h * assets.crest.naturalWidth / assets.crest.naturalHeight;
    ctx!.drawImage(assets.crest, x - w / 2, y, w, h);
  }
  function diamond(y: number) {
    ctx!.save(); ctx!.translate(540, y); ctx!.rotate(Math.PI / 4); ctx!.fillStyle = palette.gold; ctx!.fillRect(-7, -7, 14, 14); ctx!.restore();
  }
  if (id === 'M07') {
    const altoSigno = 110;
    const anchoEscudo = altoSigno * assets.crest.naturalWidth / assets.crest.naturalHeight;
    const anchoParroquia = altoSigno * assets.parish.naturalWidth / assets.parish.naturalHeight;
    crest(80 + anchoEscudo / 2, 250, altoSigno);
    ctx.drawImage(assets.parish, 1000 - anchoParroquia, 250, anchoParroquia, altoSigno);
    const margen = Math.max(anchoEscudo, anchoParroquia) + 12;
    text(t.title.trim(), 80 + margen, 276, 920 - margen * 2, 102, 80, { family: fonts.display, center: true, caps: true, leading: 1.12, min: 32, field: 'title', label: 'El titular' });
    text(t.details.trim(), 80, 402, 920, 144, 62, { family: fonts.display, center: true, caps: true, color: palette['gold-light'], leading: 1.12, min: 32, field: 'details', label: 'La fecha' });
    const fuentes = (t.secciones ? bloquesDiarios(t.secciones) : [
      { titulo: t.eyebrow, valor: t.openingHours, campo: 'openingHours' as const },
      { titulo: t.reference, valor: t.body, campo: 'body' as const },
      { titulo: t.cta, valor: t.rows, campo: 'rows' as const },
    ]).filter(bloque => bloque.valor.trim());
    function medirDiaria(tamano: number) {
      return fuentes.map(bloque => {
        const titulo = tamano * 50 / 44;
        font(titulo, fonts.display);
        const cabecera = bloque.titulo.trim() ? lines(bloque.titulo.trim().toLocaleUpperCase('es'), 920) : [];
        const actos = bloque.valor.trim().split('\n').filter(valor => valor.trim()).map(valor => {
          const destacado = valor.trim().startsWith('*');
          font(tamano, fonts.text, destacado ? '700' : '400');
          return { destacado, filas: lines(valor.trim().replace(/^\*/, ''), 900) };
        });
        return { ...bloque, titulo, cabecera, actos, alto: cabecera.length * titulo * 1.2 + (cabecera.length ? 12 : 0) + actos.reduce((total, acto) => total + acto.filas.length * tamano * 1.3, 0) };
      });
    }
    // Primero se comprimen los espacios; solo después se reduce toda la tipografía.
    const inicio = 570, disponible = 640;
    let tamano = 44, separacion = 88, bloques = medirDiaria(tamano);
    const altoTotal = () => bloques.reduce((total, bloque) => total + bloque.alto, 0) + Math.max(0, bloques.length - 1) * separacion;
    while (separacion > 16 && altoTotal() > disponible) separacion -= 2;
    while (tamano > 32 && altoTotal() > disponible) bloques = medirDiaria(--tamano);
    if (altoTotal() > disponible) {
      const mayor = bloques.reduce((a, b) => a.alto >= b.alto ? a : b);
      warnings.push({ field: mayor.campo, day: t.details, message: `${t.details}: la agenda diaria no cabe en la zona segura. Acorta «${mayor.titulo}» o divide las secciones en otra historia.` });
    } else {
      let posicion = inicio + (disponible - altoTotal()) / 2;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (const bloque of bloques) {
        font(bloque.titulo, fonts.display); ctx.fillStyle = palette['gold-light'];
        for (const fila of bloque.cabecera) { ctx.fillText(fila, 540, posicion); posicion += bloque.titulo * 1.2; }
        if (bloque.cabecera.length) posicion += 12;
        ctx.fillStyle = palette.white;
        for (const acto of bloque.actos) {
          font(tamano, fonts.text, acto.destacado ? '700' : '400');
          for (const fila of acto.filas) { ctx.fillText(fila, 540, posicion); posicion += tamano * 1.3; }
        }
        posicion += separacion;
      }
    }
    crest(540, 1240, 240);
    line(80, 1490, 920);
    text('SAGRADA CENA | SEVILLA', 80, 1510, 920, 52, 28, { family: fonts.display, center: true, color: palette.white, min: 28 });
    return warnings;
  }
  let y = safe.top;
  const title = t.title.trim();
  const center = id === 'M02' && v === 0 || id === 'M05' || id === 'M06';

  const semanal = id === 'M02' && v === 2;
  const heraldica = id === 'M02' && v === 0;
  if (heraldica) {
    // La medición y el dibujo comparten reglas; el pie conserva su posición.
    const opcionesTitulo = { family: fonts.display, color: heading, center: true, leading: 1.12, field: 'title' as const, label: 'El titular', caps: true, min: 36 };
    const opcionesReferencia = { family: fonts.editorial, italic: true, center: true, field: 'reference' as const, label: 'La referencia', min: 28 };
    const opcionesEtiqueta = { weight: '700', color: palette['gold-light'], center: true, caps: true, tracking: 4, min: 22 };
    const altoTitulo = title ? text(title, 80, 0, 920, 250, 78, { ...opcionesTitulo, medir: true }) : 0;
    const altoReferencia = t.reference ? text(t.reference, 80, 0, 920, 180, 32, { ...opcionesReferencia, medir: true }) : 0;
    const altoEtiqueta = t.eyebrow ? text(t.eyebrow, 80, 0, 920, 70, 26, { ...opcionesEtiqueta, medir: true }) + 26 : 0;
    const separacion = 48 + (altoReferencia ? 30 : 0);
    const altoEscudo = Math.min(460, 920 * assets.crest.naturalHeight / assets.crest.naturalWidth, footerLineY - safe.top - altoTitulo - altoReferencia - altoEtiqueta - separacion);
    const altoGrupo = altoEscudo + altoTitulo + altoReferencia + altoEtiqueta + separacion;
    y = safe.top + (footerLineY - safe.top - altoGrupo) / 2;
    crest(540, y, altoEscudo); y += altoEscudo + 48;
    if (t.eyebrow) { text(t.eyebrow, 80, y, 920, 70, 26, opcionesEtiqueta); y += altoEtiqueta; }
    if (title) text(title, 80, y, 920, 250, 78, opcionesTitulo);
    y += altoTitulo + (altoReferencia ? 30 : 0);
    if (t.reference) text(t.reference, 80, y, 920, 180, 32, opcionesReferencia);
  } else if (id === 'M06') {
    crest(540, y, 205); y += 260;
  } else if (id === 'M01' && v === 1) {
    const h = Math.min(540, (contentEnd - y) * .55), w = h * .8;
    photograph(540 - w / 2, y, w, h, true); y += h + 40;
  } else if (id === 'M04' || id === 'M03' && v === 1) {
    const photoHeight = Math.min(480, (contentEnd - y) * (id === 'M04' ? .28 : .42));
    photograph(0, 0, 1080, y + photoHeight); y += photoHeight + 40;
  } else if (fullPhoto) {
    y = Math.max(safe.top, height * .42);
  }

  if (t.eyebrow && !heraldica && !semanal) {
    if (id === 'M04') {
      ctx.fillStyle = palette['burgundy-band']; ctx.fillRect(80, y, 920, 52);
      text(t.eyebrow, 100, y + 11, 880, 34, 24, { color: palette.white, weight: '700', caps: true, min: 20, tracking: 3 }); y += 84;
    } else y += text(t.eyebrow, 80, y, 920, 70, 26, { weight: '700', color: light ? palette.burgundy : palette['gold-light'], center, caps: true, tracking: 4, min: 22 }) + 26;
  }
  if (id === 'M05' && v === 1) { diamond(y + 8); y += 52; }
  const titleHeight = Math.min(id === 'M05' ? 140 : 250, (contentEnd - y) * .42);
  if (!heraldica && !semanal) y += text(title, 80, y, 920, titleHeight, id === 'M06' ? 92 : 78, { family: fonts.display, color: heading, center, leading: 1.12, field: 'title' as const, label: 'El titular', caps: true, min: 36 }) + 30;

  if (semanal) {
    // Ambos signos conservan su proporción natural y el mismo alto visible.
    const altoSigno = 78;
    const anchoEscudo = altoSigno * assets.crest.naturalWidth / assets.crest.naturalHeight;
    crest(80 + anchoEscudo / 2, safe.top, altoSigno);
    const anchoEmblema = altoSigno * assets.parish.naturalWidth / assets.parish.naturalHeight;
    ctx.drawImage(assets.parish, 1000 - anchoEmblema, safe.top, anchoEmblema, altoSigno);
    const margenTitulo = Math.max(anchoEscudo, anchoEmblema) + 22;
    text(title, 80 + margenTitulo, safe.top + 16, 920 - 2 * margenTitulo, 62, 46, { family: fonts.display, center: true, caps: true, min: 32, leading: 1.12, field: 'title' as const, label: 'El titular' });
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
      return grupos.map(grupo => {
        font(cabecera, fonts.editorial, '700');
        const dias = equilibradas(grupo.day, 920);
        const actos = grupo.descriptions.map(descripcion => {
          const destacada = descripcion.startsWith('*');
          font(cuerpo, fonts.text, destacada ? '700' : '400', true);
          return { destacada, filas: equilibradas(descripcion.replace(/^\*/, '').trim(), 900) };
        });
        return { ...grupo, dias, actos, alto: dias.length * cabecera * 1.08 + actos.reduce((total, acto) => total + acto.filas.length * cuerpo * 1.12, 0) + separacion };
      });
    }
    let cuerpo = 32, bloques = medir(cuerpo);
    // Las láminas históricas conservan exactamente su ajuste; las nuevas agotan primero los espacios.
    const nuevas = t.seccionesDias?.some(dia => dia.some(seccion => !seccion.historica || seccion.titulo !== seccion.historica.titulo || seccion.texto !== seccion.historica.texto));
    while (nuevas && separacion > 0 && bloques.reduce((alto, bloque) => alto + bloque.alto, 0) > limite - inicio) { separacion--; bloques = medir(cuerpo); }
    while (cuerpo > 24 && bloques.reduce((alto, bloque) => alto + bloque.alto, 0) > limite - inicio) bloques = medir(--cuerpo);
    const alto = bloques.reduce((total, bloque) => total + bloque.alto, 0);
    if (alto > limite - inicio) {
      const mayor = bloques.reduce((a, b) => a.alto >= b.alto ? a : b);
      const sobran = Math.ceil((alto - (limite - inicio)) / (cuerpo * 1.12));
      warnings.push({ field: 'rows', day: mayor.day, message: 'La semana no cabe. Acorta las líneas de ' + mayor.day + ' o divide la agenda en dos láminas. Sobran ' + sobran + ' renglones al tamaño mínimo.' });
    } else {
      y = inicio;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = ink;
      for (const bloque of bloques) {
        font(cuerpo * 1.25, fonts.editorial, '700');
        for (const dia of bloque.dias) { ctx.fillText(dia, 80 + Math.max(0, ctx.measureText(dia).actualBoundingBoxLeft), y); y += cuerpo * 1.25 * 1.08; }
        for (const acto of bloque.actos) {
          font(cuerpo, fonts.text, acto.destacada ? '700' : '400', true);
          for (const fila of acto.filas) { ctx.fillText(fila, 100, y); y += cuerpo * 1.12; }
        }
        y += separacion;
      }
    }
    if (t.openingHours.trim()) {
      font(18, fonts.text, '400', true);
      const horario = t.openingHours.trim().split('\n').flatMap(fila => equilibradas(fila, 460));
      const altoHorario = 28 + horario.length * 19;
      if (altoHorario > 124) warnings.push({ field: 'openingHours', message: 'El horario de apertura no cabe junto a la firma. Acorta el horario a cinco renglones.' });
      else {
        ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = ink;
        font(24, fonts.editorial, '700'); ctx.fillText('Horario de apertura', 1000, footerY);
        font(18, fonts.text, '400', true);
        horario.forEach((fila, i) => ctx!.fillText(fila, 1000, footerY + 28 + i * 19));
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
  } else if (t.body && (id === 'M02B' || id === 'M03' || id === 'M04' || id === 'M05')) {
    const reserved = (t.details ? id === 'M04' ? 132 : 100 : 0) + (t.reference ? 90 : 0) + (id === 'M03' && v === 3 ? 120 : 0);
    const room = Math.max(0, contentEnd - y - reserved);
    y += text(t.body, 80, y, 920, room, id === 'M05' ? 54 : 37, { family: id === 'M05' ? fonts.editorial : fonts.text, italic: id === 'M05', center: id === 'M05', leading: id === 'M05' ? 1.25 : 1.48, field: 'body' as const, label: 'El texto', min: 30 }) + 24;
  }

  if (t.details && (id === 'M01' || id === 'M04')) {
    if (id === 'M04') {
      ctx.fillStyle = palette.wash; ctx.fillRect(80, y, 920, 112); ctx.fillStyle = palette.gold; ctx.fillRect(80, y, 2, 112);
      text(t.details, 108, y + 20, 864, 80, 36, { italic: true, field: 'details' as const, label: 'Los datos prácticos', color: palette.ink }); y += 132;
    } else y += text(t.details, 80, y, 920, 100, 40, { italic: true, weight: '300', field: 'details' as const, label: 'La fecha y hora' }) + 22;
  }
  if (t.reference && !heraldica && !semanal) text(t.reference, 80, y, 920, Math.max(0, contentEnd - y), 32, { family: fonts.editorial, italic: true, color: light ? palette.muted : palette.white, center, field: 'reference' as const, label: 'La referencia', min: 28 });
  if (id === 'M03' && v === 3 && t.cta.trim()) {
    const buttonY = contentEnd - 80;
    ctx.strokeStyle = light ? palette.burgundy : palette['gold-light']; ctx.lineWidth = 1; ctx.strokeRect(80, buttonY, 920, 72);
    text(t.cta.trim(), 104, buttonY + 18, 872, 40, 28, { center: true, weight: '700', min: 24, field: 'cta' as const, label: 'La dirección web' });
  }
  if (id === 'M02B') line(80, safe.top - 20, 920);
  // Firma inalterable: ni el contenido ni los controles del editor pueden desplazarla.
  line(80, footerLineY, 920);
  if ((id === 'M02' && v === 0) || id === 'M06') {
    text('SAGRADA CENA | SEVILLA', 80, footerY + 24, 920, 42, 28, { center: true, color: heading, weight: '700', tracking: 3 });
  } else {
    crest(126, footerY, 112);
    ctx.fillStyle = palette.gold; ctx.fillRect(198, footerY + 8, 1, 96);
    text('Sagrada\nCena\nSevilla', 225, footerY, 300, 120, 35, { family: fonts.editorial, italic: true, leading: 1.05, min: 35, color: heading });
  }
  if (number) {
    font(26); ctx.fillStyle = heading; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const metrics = ctx.measureText(number);
    // Alineamos la tinta al margen derecho y su centro al escudo de 112 px del pie.
    const baseline = footerY + 56 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
    ctx.fillText(number, safe.right - metrics.actualBoundingBoxRight, baseline);
  }
  const credits = usesPhoto && assets.photo && composition.credit ? `Foto: ${composition.credit}` : '';
  if (credits) text(credits, 80, safe.bottom - 28, 920, 28, 20, { color: light ? palette.muted : palette.white, min: 16, field: 'credit' as const, label: 'El crédito fotográfico' });
  return warnings.filter((item, index) => warnings.findIndex(other => other.field === item.field && other.message === item.message && other.day === item.day) === index);
}
