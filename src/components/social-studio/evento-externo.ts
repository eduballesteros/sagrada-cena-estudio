import { emptyText, safeArea, type FieldId, type Format, type Problem } from './model';
import { divisorIdentidad, medirIdentidad, pintarIdentidad, resolverTema, type TextoIdentidad } from './identidad';
import type { Assets, Composition, Fonts, Palette } from './render';

export const textoExterno = { ...emptyText, eyebrow: 'Archidiócesis de Sevilla', title: 'Vigilia Diocesana de Adoración', details: 'Sábado 12 de diciembre', openingHours: '20:00 h', reference: 'Iglesia de Nuestra Señora de Consolación · Los Terceros', cta: 'Colabora' };
export const camposExterno = { eyebrow: 'Entidad organizadora', title: 'Título del acto', details: 'Fecha del acto (texto)', openingHours: 'Hora', reference: 'Lugar', body: 'Texto breve', cta: 'Etiqueta del logotipo' };
export const lugaresExterno = ['Iglesia de Nuestra Señora de Consolación · Los Terceros', 'Casa Hermandad · Plaza Ponce de León', 'Santa Iglesia Catedral'];
export function nombreExterno(fecha: string, formato: Format) {
  return `${fecha}_Evento-externo_${formato === '4-5' ? '01-publicacion' : '02-historia'}.png`;
}

/** Firma común intacta; el colaborador ocupa como máximo x=720–1000. */
export function geometriaLogotipo(ancho: number, alto: number, pie: number, blanco: boolean, etiqueta: boolean) {
  const relleno = blanco ? 12 : 0, maximoAlto = etiqueta ? 60 : 84;
  const escala = Math.min((280 - relleno * 2) / ancho, (maximoAlto - relleno * 2) / alto);
  const w = ancho * escala, h = alto * escala;
  return { x: 1000 - w - relleno * 2, y: pie + 56 - (h + relleno * 2) / 2, ancho: w + relleno * 2, alto: h + relleno * 2, relleno, imagenAncho: w, imagenAlto: h };
}

/** Foto rectangular sin textos; patrimonio con el velo continuo del motor común. */
export function dibujarExterno(ctx: CanvasRenderingContext2D, c: Composition, assets: Assets, p: Palette, fuentes: Fonts): Problem[] {
  const segura = safeArea(c.format), roles = resolverTema(p, c.tema ?? 'claro');
  const inicio = segura.top + 84, fin = segura.bottom - 200;
  const altoFoto = assets.photo ? 240 : 0;
  const definir = (campo: FieldId, tamano: number, minimo: number, color = roles.texto, familia = fuentes.text, peso = '400'): TextoIdentidad => ({ campo, valor: campo === 'eyebrow' ? c.text[campo].toLocaleUpperCase('es') : c.text[campo], tamano, minimo, color, familia, peso, ...(campo === 'eyebrow' ? { tracking: 3 } : {}) });
  const cabecera = [definir('eyebrow', 28, 24, roles.acento, fuentes.text, '700'), definir('title', 68, 42, roles.titulo, fuentes.display, '600')].filter(item => item.valor.trim());
  const datos = [definir('details', 40, 32, roles.acento, fuentes.display, '600'), definir('openingHours', 38, 30, roles.acento, fuentes.text, '700'), definir('reference', 34, 28), definir('body', 32, 28)].filter(item => item.valor.trim());
  const textos = [...cabecera, ...datos];
  let reduccion = 0;
  const medir = () => textos.map(item => medirIdentidad(ctx, item, 920, reduccion));
  let bloques = medir();
  const fijo = (altoFoto ? altoFoto + 24 : 0) + (datos.length ? 48 : 0);
  const altura = () => fijo + bloques.reduce((suma, item) => suma + item.alto, 0) + Math.max(0, bloques.length - 1) * 22;
  while ((altura() > fin - inicio || bloques.some(item => item.excede)) && reduccion < 40) { reduccion++; bloques = medir(); }
  const avisos: Problem[] = [];
  if (altura() > fin - inicio || bloques.some(item => item.excede)) avisos.push({ field: 'title', message: 'El evento externo no cabe al tamaño mínimo legible. Acorta los textos o divídelos en otra pieza; la descarga está bloqueada.' });
  else {
    const aire = Math.min(36, Math.max(0, (fin - inicio - altura()) / (bloques.length + 2)));
    let y = inicio + aire;
    bloques.slice(0, cabecera.length).forEach(item => { pintarIdentidad(ctx, item, 80, y, 920, true); y += item.alto + 22 + aire; });
    if (assets.photo) {
      const imagen = assets.photo, escala = Math.max(920 / imagen.naturalWidth, altoFoto / imagen.naturalHeight) * c.zoom;
      const w = imagen.naturalWidth * escala, h = imagen.naturalHeight * escala;
      ctx.save(); ctx.beginPath(); ctx.rect(80, y, 920, altoFoto); ctx.clip();
      ctx.drawImage(imagen, 80 + (920 - w) / 2, y + (altoFoto - h) * c.positionY / 100, w, h); ctx.restore(); y += altoFoto + 24;
    }
    if (datos.length) { divisorIdentidad(ctx, p, y + 6); y += 48; }
    bloques.slice(cabecera.length).forEach((item, i, lista) => { pintarIdentidad(ctx, item, 80, y, 920, true); y += item.alto + (i < lista.length - 1 ? 22 + aire : 0); });
  }
  const logo = assets.colaborador;
  if (logo) {
    const etiqueta = c.text.cta.trim(), blanco = c.tema === 'oscuro' && !!c.externo?.blanco;
    const pie = segura.bottom - 152;
    const caja = geometriaLogotipo(logo.naturalWidth, logo.naturalHeight, pie, blanco, !!etiqueta);
    if (etiqueta) {
      const texto = definir('cta', 18, 16, roles.secundario);
      let bloque = medirIdentidad(ctx, texto, 280);
      if (bloque.filas.length > 1) bloque = medirIdentidad(ctx, texto, 280, 2);
      if (bloque.excede || bloque.filas.length > 1) avisos.push({ field: 'cta', message: 'La etiqueta del logotipo no cabe. Acórtala o déjala vacía.' });
      else pintarIdentidad(ctx, bloque, 720, caja.y - 24 - bloque.alto, 280, true);
    }
    if (blanco) { ctx.fillStyle = p.white; ctx.fillRect(caja.x, caja.y, caja.ancho, caja.alto); }
    ctx.drawImage(logo, caja.x + caja.relleno, caja.y + caja.relleno, caja.imagenAncho, caja.imagenAlto);
  }
  return avisos;
}
