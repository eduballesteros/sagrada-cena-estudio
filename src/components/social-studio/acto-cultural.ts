import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { dibujarFoto } from './encuadre';
import { medirIdentidad, pintarIdentidad, resolverTema, microcabecera, remateSuperior } from './identidad';
import { geometriaPie, nombreDescarga, SEDE_CANONICA, type Format, type Problem } from './model';
import { dibujarRecurso } from './remuestreo';
import { parametrosVelo } from './velos';
import type { Assets, Composition, Fonts, Palette } from './render';

export type PuntoVenta = { id: string; titulo: string; detalle: string };
export type LogoColaborador = { etiqueta: string; placaOscuro: 'ninguna' | 'blanca' | 'papel'; multiplicarClaro: boolean };
export type ActoCulturalDatos = {
  composicion: 'velo' | 'marco' | 'cartel'; carrusel: boolean;
  ciclo: string; titulo: string; interpretes: string; director: string; programa: string;
  fecha: string; fechaTexto: string; hora: string; lugar: string; omitirSede: boolean;
  donativoEtiqueta: string; donativo: string; beneficio: string;
  puntosVenta: PuntoVenta[]; filaCeroEtiqueta: string; filaCero: string;
  modoFoto: 'cubrir' | 'entera'; vincularEmblema: boolean; colaboradores: LogoColaborador[];
};
export const logoCulturalInicial = (): LogoColaborador => ({ etiqueta: '', placaOscuro: 'ninguna', multiplicarClaro: true });
export function actoCulturalInicial(): ActoCulturalDatos {
  return { composicion: 'velo', carrusel: false, ciclo: '', titulo: '', interpretes: '', director: '', programa: '', fecha: '', fechaTexto: '', hora: '', lugar: SEDE_CANONICA, omitirSede: true, donativoEtiqueta: 'Donativo', donativo: '', beneficio: '', puntosVenta: [], filaCeroEtiqueta: 'Fila cero', filaCero: '', modoFoto: 'entera', vincularEmblema: false, colaboradores: [] };
}
/** Solo se utiliza en la galería y en la verificación; el editor comienza vacío. */
export const muestraActoCultural: ActoCulturalDatos = { ...actoCulturalInicial(), ciclo: 'Navidad en los Terceros · 2026', titulo: 'Concierto de Navidad', interpretes: 'Orquesta de Cámara de Sevilla', director: 'Dirige: Archil Pochkua', fecha: '2026-12-18', fechaTexto: 'Viernes 18 de diciembre', hora: '20:30 h', donativo: '7 €', beneficio: 'A beneficio del Templo' };
export const nombreActoCultural = (fecha: string, formato: Format, pagina: number, carrusel: boolean) => nombreDescarga('acto-cultural', formato, fecha, carrusel ? `${String(pagina + 1).padStart(2, '0')}-lamina` : '');
export const lugarEnCuerpo = (d: ActoCulturalDatos) => d.omitirSede && (/terceros/i.test(d.lugar) || d.lugar === SEDE_CANONICA) ? '' : d.lugar;
export const accesoCultural = (d: ActoCulturalDatos) => d.donativo.trim() ? [d.donativoEtiqueta, d.donativo].filter(Boolean).join(': ') : /^entrada libre$/i.test(d.donativoEtiqueta.trim()) ? d.donativoEtiqueta : '';

function componer(ctx: CanvasRenderingContext2D, c: Composition, assets: Assets, p: Palette, f: Fonts): Problem[] {
  const { datos: d, pagina } = c.actoCultural!;
  const historia = c.format === '9-16', segunda = d.carrusel && pagina === 1;
  const r = resolverTema(p, c.tema ?? 'oscuro'), fin = geometriaPie(c.format).contentEnd;
  const avisos: Problem[] = [];
  const fallo = (campo: string) => {
    const field = campo === 'titulo' ? 'title' : 'body';
    const etiqueta = ({ titulo: 'Título', puntosVenta: 'Puntos de venta', fechaTexto: 'Fecha y hora', donativo: 'Donativo y lugar', filaCero: 'Fila cero', beneficio: 'Fin benéfico', ciclo: 'Ciclo', interpretes: 'Intérpretes', director: 'Director', programa: 'Programa' } as Record<string, string>)[campo] ?? 'Contenido';
    if (!avisos.some(a => a.message.startsWith(etiqueta + ':'))) avisos.push({ field, message: etiqueta + ': ' + ( d.carrusel ? 'El contenido no cabe a 28 px. Acorta o redistribuye los datos antes de descargar.' : 'La venta o el contenido no caben a 28 px. Activa el carrusel de dos láminas (01 | 02).') });
  };
  function texto(valor: string, x: number, y: number, ancho: number, alto: number, campo: string, tamano = 30, peso = '400', familia = f.text, color = r.texto, centrado = false) {
    if (!valor.trim()) return y;
    const minimo = campo === 'titulo' ? 46 : 28;
    const medir = (cuerpo: number) => medirIdentidad(ctx, { campo, valor, familia, tamano: cuerpo, minimo, color, peso, interlineado: campo === 'titulo' ? 1.14 : 1.34, tracking: campo === 'titulo' ? -cuerpo * .005 : 0 }, ancho);
    let b = medir(tamano);
    while ((b.alto > alto || b.excede) && b.tamano > minimo) b = medir(b.tamano - 1);
    if (b.alto > alto || b.excede) { fallo(campo); return y; }
    pintarIdentidad(ctx, b, x, y, ancho, centrado);
    return y + b.alto + 12;
  }
  function foto(x: number, y: number, w: number, h: number, velo = false) {
    ctx.save(); ctx.fillStyle = c.tema === 'claro' ? p.wash : p['burgundy-darker']; ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const img = assets.photo;
    if (img) {
      if (d.modoFoto === 'entera') {
        const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        dibujarRecurso(ctx, img, x + (w - img.naturalWidth * k) / 2, y + (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k, 'fotografía');
      } else dibujarFoto(ctx, img, c, x, y, w, h);
    }
    ctx.restore();
    if (!velo) { ctx.strokeStyle = p.gold; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h); }
  }
  function logos(x: number, y: number, ancho = 332, alto = 100) {
    const total = d.colaboradores.length;
    if (total === 2) { ctx.fillStyle = r.borde; ctx.fillRect(x + ancho / 2 - 6, y, 1, Math.min(alto, 84)); }
    d.colaboradores.forEach((opcion, i) => {
      const img = assets.colaboradores?.[i]; if (!img) return;
      const w = Math.min(total === 1 ? (d.composicion === 'cartel' && !segunda ? 220 : 180) : 150, ancho / total - 12), h = Math.min(alto, total === 1 ? 104 : 84);
      const xx = x + i * (ancho / total), placa = c.tema === 'oscuro' && opcion.placaOscuro !== 'ninguna', pad = placa ? 14 : 0;
      const k = Math.min((w - pad * 2) / img.naturalWidth, (h - pad * 2) / img.naturalHeight);
      const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
      ctx.save();
      if (placa) { ctx.fillStyle = opcion.placaOscuro === 'blanca' ? p.white : p.paper; ctx.fillRect(xx, y, iw + pad * 2, ih + pad * 2); ctx.strokeStyle = p.gold; ctx.lineWidth = 1; ctx.strokeRect(xx, y, iw + pad * 2, ih + pad * 2); }
      if (c.tema === 'claro' && opcion.multiplicarClaro) ctx.globalCompositeOperation = 'multiply';
      dibujarRecurso(ctx, img, xx + pad, y + pad, iw, ih, 'logotipo colaborador');
      ctx.restore();
    });
  }
  function beneficio(x: number, y: number, w: number, h: number) {
    if (!d.beneficio.trim()) return y;
    const emblema = d.vincularEmblema && assets.parish;
    if (emblema) {
      const alto = historia ? 92 : 84;
      if (h < alto || y + alto > fin) { fallo('beneficio'); return y; }
      const ancho = alto * emblema.naturalWidth / emblema.naturalHeight;
      dibujarRecurso(ctx, emblema, x, y, ancho, alto, 'emblema parroquial');
      return Math.max(y + alto + 12, texto(d.beneficio, x + ancho + 12, y, w - ancho - 12, h, 'beneficio', 28, '700', f.text, r.acento));
    }
    return texto(d.beneficio, x, y, w, h, 'beneficio', 28, '700', f.text, r.acento);
  }
  function venta(x: number, y: number, ancho: number, hasta: number) {
    for (const punto of d.puntosVenta) {
      y = texto(punto.titulo, x, y, ancho, hasta - y, 'puntosVenta', 30, '700', f.text, r.acento);
      y = texto(punto.detalle, x, y, ancho, hasta - y, 'puntosVenta', 30);
      y += 8;
    }
    return y;
  }
  function banda(y: number, alto: number) {
    ctx.fillStyle = r.banda; ctx.fillRect(80, y, 920, alto); ctx.fillStyle = p.gold; ctx.fillRect(80, y, 3, alto);
    let yy = texto([d.fechaTexto, d.hora].filter(Boolean).join(' | '), 96, y + 12, 888, alto - 24, 'fechaTexto', historia ? 36 : 32, '700');
    yy = texto([accesoCultural(d), lugarEnCuerpo(d)].filter(Boolean).join(' · '), 96, yy, 888, y + alto - yy - 8, 'donativo', 28);
    return yy;
  }
  const top = historia ? 250 : 72;
  if (segunda) {
    let y = texto(d.titulo, 80, top + 64, 920, 120, 'titulo', 50, '600', f.display, r.titulo);
    y = texto([d.fechaTexto, d.hora].filter(Boolean).join(' | '), 80, y, 920, 80, 'fechaTexto', 30, '700');
    y = venta(80, y + 24, 920, fin - 300);
    ctx.fillStyle = r.banda; ctx.fillRect(80, y, 920, 170);
    texto([accesoCultural(d), d.filaCero && `${d.filaCeroEtiqueta}: ${d.filaCero}`].filter(Boolean).join('\n'), 96, y + 18, 430, 135, 'filaCero', 30, '700');
    beneficio(550, y + 18, 430, 135); y += 192;
    if (d.programa.trim()) y = texto(d.programa, 80, y, 570, fin - y, 'programa', 30);
    logos(668, Math.min(fin - 104, y), 332, 104);
    return avisos;
  }
  const extra = d.carrusel ? (d.composicion === 'cartel' ? 180 : 80) : 0;
  let artistico: number, bandaY: number, logistica: number;
  const centrado = d.composicion === 'marco';
  if (d.composicion === 'velo') {
    const inicioTexto = (historia ? 944 : 560) + extra;
    const altoFoto = inicioTexto + 40;
    foto(0, 0, 1080, altoFoto, true);
    const color = r.fondo, grad = ctx.createLinearGradient(0, inicioTexto - 200, 0, inicioTexto - 24);
    const intensidad = parametrosVelo(c.nivelVelo).foto;
    for (const [pos, alfa] of [[0, '00'], [.3, Math.round(68 * intensidad).toString(16).padStart(2, '0')], [.6, '99'], [.8, 'dd'], [1, 'ff']] as const) grad.addColorStop(pos, color + alfa);
    ctx.fillStyle = grad; ctx.fillRect(0, inicioTexto - 200, 1080, 176);
    ctx.fillStyle = color; ctx.fillRect(0, inicioTexto - 24, 1080, altoFoto - inicioTexto + 24);
    // Velo superior continuo: la microcabecera siempre se apoya en una superficie opaca.
    const superior = ctx.createLinearGradient(0, top, 0, top + 130); superior.addColorStop(0, color); superior.addColorStop(.38, color); superior.addColorStop(1, color + '00');
    ctx.fillStyle = superior; ctx.fillRect(0, 0, 1080, top); ctx.fillRect(0, top, 1080, 130);
    remateSuperior(ctx, p, c.tema ?? 'oscuro');
    microcabecera(ctx, p, f, c.tema ?? 'oscuro', top);
    artistico = inicioTexto; bandaY = (historia ? 1244 : 812) + extra; logistica = bandaY + (historia ? 160 : 132);
  } else if (d.composicion === 'marco') {
    foto(80, historia ? 308 : 128, 920, (historia ? 540 : 410) + extra);
    artistico = (historia ? 880 : 562) + extra; bandaY = (historia ? 1168 : 792) + extra; logistica = bandaY + (historia ? 144 : 112);
  } else {
    const y = historia ? 312 : 132;
    foto(464, y, 536, (historia ? 480 : 380) + extra);
    logos(80, y, 360, 104);
    let yy = texto(d.ciclo.toLocaleUpperCase('es'), 80, y + 132, 352, 110, 'ciclo', 28, '700', f.text, r.acento);
    texto(d.interpretes, 80, yy, 352, (historia ? 480 : 380) + extra - (yy - y), 'interpretes', 36, '600', f.editorial);
    artistico = (historia ? 824 : 548) + extra; bandaY = (historia ? 1004 : 680) + extra; logistica = (historia ? 1168 : 812) + extra;
  }
  if (d.carrusel && !historia) bandaY = d.composicion === 'cartel' ? 840 : 830;
  let y = artistico;
  if (d.composicion !== 'cartel') y = texto(d.ciclo.toLocaleUpperCase('es'), 80, y, 920, 40, 'ciclo', 28, '700', f.text, r.acento, centrado);
  y = texto(d.titulo, 80, y, 920, d.composicion === 'cartel' ? 78 : 92, 'titulo', historia ? 68 : 60, '600', f.display, r.titulo, centrado);
  if (d.composicion !== 'cartel') y = texto(d.interpretes, 80, y, 920, 70, 'interpretes', 36, '600', f.editorial, r.texto, centrado);
  texto(d.director, 80, y, 920, bandaY - y - 12, 'director', 28, '400', f.text, r.secundario, centrado);
  banda(bandaY, historia ? 132 : 108);
  if (d.carrusel) {
    if (d.composicion !== 'cartel') logos(668, fin - 100, 332);
    beneficio(80, fin - 100, 560, 100);
  } else {
    ctx.fillStyle = r.borde; ctx.fillRect(644, logistica, 1, fin - logistica);
    const logosAbajo = d.composicion !== 'cartel' && d.colaboradores.length > 0;
    venta(80, logistica, 560, fin);
    let yy = texto(d.filaCero ? `${d.filaCeroEtiqueta}: ${d.filaCero}` : '', 668, logistica, 332, logosAbajo ? fin - logistica - 112 : fin - logistica, 'filaCero', 28, '700');
    beneficio(668, yy, 332, fin - yy - (logosAbajo ? 112 : 0));
    if (logosAbajo) logos(668, fin - 100, 332);
  }
  return avisos;
}
export function dibujarActoCultural(...args: Parameters<typeof componer>): ResultadoDibujo {
  iniciarCajas(args[0]); return resultadoDibujo(args[0], componer(...args));
}
