import { dibujarRecurso, rectanguloNitido } from './remuestreo';
import { dibujarFoto } from './encuadre';
import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { nombreDescarga, SEDE_CANONICA, emptyText, geometriaPie, safeArea, type FieldId, type Format, type Problem } from './model';
import { divisorIdentidad, medirIdentidad, pintarIdentidad, resolverTema, type TextoIdentidad } from './identidad';
import type { Assets, Composition, Fonts, Palette } from './render';

export const textoExterno = { ...emptyText, eyebrow: 'Archidiócesis de Sevilla', title: 'Vigilia Diocesana de Adoración', details: 'Sábado 12 de diciembre', openingHours: '20:00 h', reference: SEDE_CANONICA, cta: 'Colabora' };
export const camposExterno = { eyebrow: 'Entidad organizadora', title: 'Título del acto', details: 'Fecha del acto (texto)', openingHours: 'Hora del acto externo', reference: 'Lugar', body: 'Nota del acto externo', cta: 'Etiqueta del logotipo' };
export const lugaresExterno = [SEDE_CANONICA, 'Casa Hermandad · Plaza Ponce de León', 'Santa Iglesia Catedral'];
export function nombreExterno(fecha: string, formato: Format) {
  return nombreDescarga('evento-externo', formato, fecha);
}

/** Firma común intacta; el colaborador ocupa como máximo x=720–1000. */
export function geometriaLogotipo(ancho: number, alto: number, pie: number, blanco: boolean, etiqueta: boolean) {
  const relleno = blanco ? 12 : 0, maximoAlto = etiqueta ? 60 : 84;
  const escala = Math.min((280 - relleno * 2) / ancho, (maximoAlto - relleno * 2) / alto);
  const w = ancho * escala, h = alto * escala;
  return { x: 1000 - w - relleno * 2, y: pie + 56 - (h + relleno * 2) / 2, ancho: w + relleno * 2, alto: h + relleno * 2, relleno, imagenAncho: w, imagenAlto: h };
}

/**
 * Foto grande: se muestra entera, con su proporción natural, centrada bajo la microcabecera
 * y con los cuatro bordes fundidos con el fondo. Los títulos empiezan sobre el fundido inferior.
 */
function pintarFotoGrande(ctx: CanvasRenderingContext2D, c: Composition, assets: Assets, superior: number) {
  const imagen = assets.photo!, historia = c.format === '9-16';
  const proporcion = imagen.naturalWidth / imagen.naturalHeight;
  const maximo = historia ? 600 : 480;
  let ancho = 1000, alto = Math.round(ancho / proporcion);
  if (alto > maximo) { alto = maximo; ancho = Math.round(alto * proporcion); }
  const x = Math.round((1080 - ancho) / 2), y = superior + 52;
  const capa = document.createElement('canvas'); capa.width = ancho; capa.height = alto;
  const cc = capa.getContext('2d')!;
  dibujarFoto(cc, imagen, c, 0, 0, ancho, alto);
  // Máscaras de fundido en los cuatro bordes, más amplio abajo para apoyar el título.
  const borde = (gradiente: CanvasGradient, total: number, inicio: number, fin: number) => {
    gradiente.addColorStop(0, 'rgba(0,0,0,0)'); gradiente.addColorStop(inicio / total, 'rgba(0,0,0,1)');
    gradiente.addColorStop(1 - fin / total, 'rgba(0,0,0,1)'); gradiente.addColorStop(1, 'rgba(0,0,0,0)');
    return gradiente;
  };
  const fundidoBajo = Math.round(alto * .22);
  cc.globalCompositeOperation = 'destination-in';
  cc.fillStyle = borde(cc.createLinearGradient(0, 0, ancho, 0), ancho, 40, 40); cc.fillRect(0, 0, ancho, alto);
  cc.fillStyle = borde(cc.createLinearGradient(0, 0, 0, alto), alto, 28, fundidoBajo); cc.fillRect(0, 0, ancho, alto);
  ctx.drawImage(capa, x, y);
  return { y, alto, textos: y + alto - Math.round(fundidoBajo * .35) };
}

/** Foto rectangular sin textos; patrimonio con el velo continuo del motor común. */
function componerExterno(ctx: CanvasRenderingContext2D, c: Composition, assets: Assets, p: Palette, fuentes: Fonts): Problem[] {
  const segura = safeArea(c.format), roles = resolverTema(p, c.tema ?? 'claro');
  const historia = c.format === '9-16';
  const grande = !!(c.externo?.fotoGrande && assets.photo);
  const fotoGrande = grande ? pintarFotoGrande(ctx, c, assets, segura.top) : null;
  const inicio = fotoGrande ? fotoGrande.textos : segura.top + (historia ? 110 : 84), fin = geometriaPie(c.format).contentEnd;
  const altoFoto = assets.photo && !grande ? (historia ? 300 : 240) : 0;
  const definir = (campo: FieldId, tamano: number, minimo: number, color = roles.texto, familia = fuentes.text, peso = '400'): TextoIdentidad => ({ campo, valor: campo === 'eyebrow' ? c.text[campo].toLocaleUpperCase('es') : c.text[campo], tamano, minimo, color, familia, peso, ...(campo === 'eyebrow' ? { tracking: 3 } : {}) });
  const cabecera = [definir('eyebrow', historia ? 32 : 28, historia ? 28 : 24, roles.acento, fuentes.text, '700'), definir('title', historia ? 80 : 68, historia ? 48 : 42, roles.titulo, fuentes.display, '600')].filter(item => item.valor.trim());
  const datos = [definir('details', historia ? 46 : 40, historia ? 36 : 32, roles.acento, fuentes.display, '600'), definir('openingHours', historia ? 44 : 38, historia ? 34 : 30, roles.acento, fuentes.text, '700'), definir('reference', historia ? 38 : 34, historia ? 32 : 28, roles.texto, fuentes.text, grande ? '700' : '400'),
    // Con foto grande, la nota se lee como información práctica: más pequeña, en tono secundario y separada.
    grande ? { ...definir('body', historia ? 32 : 28, historia ? 28 : 24, roles.secundario), dia: true, interlineado: 1.5 } : definir('body', historia ? 36 : 32, historia ? 32 : 28)].filter(item => item.valor.trim());
  const textos = [...cabecera, ...datos];
  let reduccion = 0;
  const medir = () => textos.map(item => medirIdentidad(ctx, item, 920, reduccion));
  let bloques = medir();
  const separacionNota = grande && datos.length > 1 && datos.at(-1)?.campo === 'body' ? 28 : 0;
  const fijo = (altoFoto ? altoFoto + 24 : 0) + (datos.length ? 48 : 0) + separacionNota;
  const altura = () => fijo + bloques.reduce((suma, item) => suma + item.alto, 0) + Math.max(0, bloques.length - 1) * 22;
  while ((altura() > fin - inicio || bloques.some(item => item.excede)) && reduccion < 40) { reduccion++; bloques = medir(); }
  const avisos: Problem[] = [];
  if (altura() > fin - inicio || bloques.some(item => item.excede)) avisos.push({ field: 'title', message: 'El evento externo no cabe al tamaño mínimo legible. Acorta los textos o divídelos en otra pieza; la descarga está bloqueada.' });
  else {
    const aire = Math.min(36, Math.max(0, (fin - inicio - altura()) / (bloques.length + 2)));
    let y = inicio + aire;
    bloques.slice(0, cabecera.length).forEach(item => { pintarIdentidad(ctx, item, 80, y, 920, true); y += item.alto + 22 + aire; });
    if (assets.photo && !grande) {
      const imagen = assets.photo;
      ctx.save(); ctx.beginPath(); ctx.rect(80, y, 920, altoFoto); ctx.clip();
      dibujarFoto(ctx, imagen, c, 80, y, 920, altoFoto); ctx.restore(); y += altoFoto + 24;
    }
    if (datos.length) { divisorIdentidad(ctx, p, y + 6); y += 48; }
    bloques.slice(cabecera.length).forEach((item, i, lista) => { pintarIdentidad(ctx, item, 80, y, 920, true); y += item.alto + (i < lista.length - 1 ? 22 + aire + (i === lista.length - 2 ? separacionNota : 0) : 0); });
  }
  const logo = assets.colaborador;
  if (logo) {
    const etiqueta = c.text.cta.trim(), blanco = c.tema === 'oscuro' && !!c.externo?.blanco;
    const pie = geometriaPie(c.format).footerY;
    const caja = geometriaLogotipo(logo.naturalWidth, logo.naturalHeight, pie, blanco, !!etiqueta);
    // Con el emblema parroquial en el pie, el logotipo se coloca a su izquierda sin solaparse.
    if (c.emblemaParroquial === 'pie' && assets.parish) caja.x -= Math.round((historia ? 78 : 72) * assets.parish.naturalWidth / assets.parish.naturalHeight) + 32;
    if (etiqueta) {
      const texto = definir('cta', 18, 16, roles.secundario);
      let bloque = medirIdentidad(ctx, texto, 280);
      if (bloque.filas.length > 1) bloque = medirIdentidad(ctx, texto, 280, 2);
      if (bloque.excede || bloque.filas.length > 1) avisos.push({ field: 'cta', message: 'La etiqueta del logotipo no cabe. Acórtala o déjala vacía.' });
      else pintarIdentidad(ctx, bloque, 720, caja.y - 24 - bloque.alto, 280, true);
    }
    if (blanco) { ctx.fillStyle = p.white; rectanguloNitido(ctx, caja.x, caja.y, caja.ancho, caja.alto); }
    dibujarRecurso(ctx, logo, caja.x + caja.relleno, caja.y + caja.relleno, caja.imagenAncho, caja.imagenAlto, 'logotipo');
  }
  return avisos;
}

/** Entrega las cajas de tinta del mismo paso de dibujo, como los demás modelos. */
export function dibujarExterno(...argumentos: Parameters<typeof componerExterno>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerExterno(...argumentos));
}
