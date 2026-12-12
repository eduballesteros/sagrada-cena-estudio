import { rectanguloNitido } from './remuestreo';
import { textoConCaja } from './cajas';
import { pintarTexto } from './texto-lienzo';
import type { Fonts, Palette, Tema } from './render';
import type { TemplateId } from './model';

/** Conserva la familia luminosa u oscura de cada variante histórica. */
export function temaPlantilla(id: TemplateId, variante = 0): Tema {
  return ['M10', 'M13', 'M15'].includes(id) || id === 'M02B' || id === 'M04' || (id === 'M03' && (variante === 1 || variante === 2)) || (id === 'M05' && variante === 1) ? 'claro' : 'oscuro';
}

/** Roles de tinta y superficies; las fotografías conservan sus velos. */
export function resolverTema(p: Palette, tema: Tema) {
  const claro = tema === 'claro';
  return {
    fondo: claro ? p.paper : p['burgundy-deep'], titulo: claro ? p.burgundy : p.white,
    texto: claro ? p.ink : p['on-dark'], acento: claro ? p.burgundy : p['gold-light'],
    secundario: claro ? p.muted : p['on-dark-muted'], banda: claro ? p.wash : p['dark-2'],
    borde: claro ? p.line : p['line-on-dark'], separador: claro ? p['gold-text'] : p.gold,
    sello: claro ? p['burgundy-band'] : p['burgundy-darker'], textoSello: claro ? p.white : p['gold-light'],
    firma: claro ? p.burgundy : p.white,
  };
}

export function remateSuperior(ctx: CanvasRenderingContext2D, p: Palette, tema: Tema, culto = false) {
  ctx.save();
  ctx.fillStyle = tema === 'claro' ? p['burgundy-band'] : p.gold;
  rectanguloNitido(ctx, 0, 0, 1080, tema === 'claro' ? culto ? 12 : 8 : 4);
  if (tema === 'claro') { ctx.fillStyle = p.gold; rectanguloNitido(ctx, 0, culto ? 12 : 8, 1080, culto ? 2 : 1); }
  ctx.restore();
}

/** El filete puede coincidir con el borde de la foto, evitando duplicar adornos. */
export function microcabecera(ctx: CanvasRenderingContext2D, p: Palette, fuentes: Fonts, tema: Tema, y: number, fileteY = y + 36) {
  ctx.save(); ctx.font = `700 22px ${fuentes.text}`; ctx.letterSpacing = '3.96px';
  ctx.fillStyle = resolverTema(p, tema).acento; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  pintarTexto(ctx, 'SAGRADA CENA · SEVILLA', 80, y + ctx.measureText('SAGRADA CENA · SEVILLA').actualBoundingBoxAscent);
  ctx.save(); ctx.fillStyle = p.gold; ctx.translate(996, y + 10); ctx.rotate(Math.PI / 4); rectanguloNitido(ctx, -4, -4, 8, 8); ctx.restore();
  if (Number.isFinite(fileteY)) { ctx.fillStyle = p.gold; rectanguloNitido(ctx, 80, fileteY, 920, 1); }
  ctx.restore();
}

export function divisorIdentidad(ctx: CanvasRenderingContext2D, p: Palette, y: number, centro = 540) {
  ctx.save(); ctx.fillStyle = p.gold; rectanguloNitido(ctx, centro - 60, y, 120, 1);
  ctx.translate(centro, y); ctx.rotate(Math.PI / 4); rectanguloNitido(ctx, -5, -5, 10, 10); ctx.restore();
}

type Tramo = { texto: string; peso?: string; color?: string };
export type TextoIdentidad = {
  campo?: string; campoSecundario?: string;
  valor: string; familia: string; tamano: number; minimo: number; color: string;
  peso?: string; cursiva?: boolean; tracking?: number; dia?: boolean; separador?: string;
  /** Interlineado relativo al cuerpo; 1,22 por defecto. */
  interlineado?: number;
};

/** Mide y pinta los mismos tramos, incluidos días en negrita y separadores. */
export function medirIdentidad(ctx: CanvasRenderingContext2D, texto: TextoIdentidad, ancho: number, reduccion = 0) {
  const tamano = Math.max(texto.minimo, texto.tamano - reduccion);
  const fuente = (peso = texto.peso ?? '400') => `${texto.cursiva ? 'italic ' : ''}${peso} ${tamano}px ${texto.familia}`;
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = `${texto.tracking ?? 0}px`;
  let excede = false;
  const filas: { tramos: Tramo[]; ancho: number; ascenso: number; descenso: number }[] = [];
  for (const parrafo of texto.valor.trim().split('\n').filter(Boolean)) {
    const limiteDia = texto.dia ? parrafo.indexOf(':') : -1;
    let posicion = 0;
    let tramos: Tramo[] = [];
    let anchura = 0;
    const guardar = () => {
      let ascenso = 0, descenso = 0;
      for (const tramo of tramos) {
        ctx.font = fuente(tramo.peso); const m = ctx.measureText(tramo.texto);
        ascenso = Math.max(ascenso, m.actualBoundingBoxAscent); descenso = Math.max(descenso, m.actualBoundingBoxDescent);
      }
      if (tramos.length) filas.push({ tramos, ancho: anchura, ascenso, descenso });
    };
    for (const palabra of parrafo.trim().split(/\s+/)) {
      const peso = palabra === '|' && texto.separador ? '400' : limiteDia >= 0 && posicion <= limiteDia ? '700' : texto.peso;
      const color = palabra === '|' ? texto.separador : undefined;
      ctx.font = fuente(peso);
      const prefijo = tramos.length ? ' ' : '';
      const medida = ctx.measureText(prefijo + palabra);
      if (anchura + medida.width > ancho - 12 && tramos.length) { guardar(); tramos = []; anchura = 0; }
      const valor = (tramos.length ? ' ' : '') + palabra;
      const m = ctx.measureText(valor);
      if (Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) > ancho - 12) excede = true;
      tramos.push({ texto: valor, peso, color }); anchura += m.width;
      posicion += palabra.length + 1;
    }
    guardar();
  }
  const alto = filas.reduce((suma, fila, i) => suma + (i ? tamano * (texto.interlineado ?? 1.22) : fila.ascenso) + (i === filas.length - 1 ? fila.descenso : 0), 0);
  ctx.restore();
  return { texto, tamano, fuente, filas, alto, excede };
}

export function pintarIdentidad(ctx: CanvasRenderingContext2D, bloque: ReturnType<typeof medirIdentidad>, x: number, y: number, ancho: number, centrado = false) {
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = `${bloque.texto.tracking ?? 0}px`;
  let secundario = false;
  bloque.filas.forEach((fila, i) => {
    let cursor = centrado ? x + (ancho - fila.ancho) / 2 : x + 6;
    const base = y + (bloque.filas[0]?.ascenso ?? 0) + i * bloque.tamano * (bloque.texto.interlineado ?? 1.22);
    for (const tramo of fila.tramos) {
      ctx.font = bloque.fuente(tramo.peso); ctx.fillStyle = tramo.color ?? bloque.texto.color;
      if (tramo.texto.trim() === '|' && bloque.texto.campoSecundario) secundario = true;
      textoConCaja(ctx, secundario ? bloque.texto.campoSecundario : bloque.texto.campo, tramo.texto, cursor, base); cursor += ctx.measureText(tramo.texto).width;
    }
  });
  ctx.restore();
}

/** Arco elíptico real, exclusivo de retratos de los Titulares. */
export function trazadoHornacina(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const rx = w / 2, ry = h * .42;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + ry);
  ctx.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, 2 * Math.PI);
  ctx.lineTo(x + w, y + h); ctx.closePath();
}

/** Cierre fuera de zona segura; perímetro exclusivo de historias sin foto a sangre. */
export function remateInferior(ctx: CanvasRenderingContext2D, p: Palette, tema: Tema, alto: number, perimetro: boolean) {
  ctx.save(); ctx.fillStyle = tema === 'claro' ? p['burgundy-band'] : p.gold;
  rectanguloNitido(ctx, 0, alto - (tema === 'claro' ? 8 : 4), 1080, tema === 'claro' ? 8 : 4);
  if (tema === 'claro') { ctx.fillStyle = p.gold; rectanguloNitido(ctx, 0, alto - 9, 1080, 1); }
  if (perimetro) { ctx.strokeStyle = resolverTema(p, tema).borde; ctx.lineWidth = 1; ctx.strokeRect(40.5, 40.5, 999, alto - 81); }
  ctx.restore();
}
