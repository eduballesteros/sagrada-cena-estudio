import { dibujarRecurso, rectanguloNitido } from './remuestreo';
import { iniciarCajas, resultadoDibujo, textoConCaja, type ResultadoDibujo } from './cajas';
import { enlaceCulto } from './culto-titular';
import type { ImagenTrabajo } from './imagenes-locales';
import type { Problem } from './model';
import type { Composition, Fonts, Palette } from './render';

export type DiaPrograma = { id: string; dia: string; actos: string };
export type ProgramaCulto = { dias: DiaPrograma[]; lema: string };
export const programaInicial = (): ProgramaCulto => ({ dias: [{ id: 'dia-1', dia: '', actos: '' }], lema: '' });

/** Horas y franjas sin sufijo forzado; una línea sin hora conserva su texto. */
export function separarActo(linea: string) {
  const partes = linea.trim().match(/^(\d{1,2}[:.]\d{2})(?:\s*[-–—]\s*(\d{1,2}[:.]\d{2}))?\s*(?:h\.?(?=\s|[·|\-–—:]|$))?\s*[·|\-–—:]?\s*(.*)$/i);
  return partes
    ? { hora: [partes[1], partes[2]].filter(Boolean).map(h => h.replace('.', ':')).join('–'), texto: partes[3].trim() }
    : { hora: '', texto: linea.trim() };
}

/** Retícula editorial: pie reservado, tres columnas y medición idéntica al dibujo. */
function componerPrograma(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, escudo: ImagenTrabajo, numero = ''): Problem[] {
  const programa = pieza.programaCulto!, historia = pieza.format === '9-16', oscuro = pieza.tema !== 'claro';
  const inicio = historia ? 250 : 84, fin = historia ? 1776 : 1304;
  const tinta = oscuro ? p['on-dark'] : p.ink, acento = oscuro ? p['gold-light'] : p.burgundy;
  const secundario = oscuro ? p['on-dark-muted'] : p.muted, filete = oscuro ? p['line-on-dark'] : p['line-strong'];
  const acto = pieza.text.eyebrow.trim(), titular = pieza.text.title.trim();
  const titulo = [acto, titular ? enlaceCulto(acto, titular).trimStart() + titular : ''].filter(Boolean).join('\n');
  const dias = programa.dias.map((d, i) => ({ i, dia: d.dia.trim(), actos: d.actos.split('\n').map(l => l.trim()).filter(Boolean).map(separarActo) })).filter(d => d.dia || d.actos.length);
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  function medir(valor: string, tamano: number, ancho: number, campo = '', color = tinta, cursiva = false, interlineado = 1.24, tracking = 0, indivisible = false) {
    const fuente = `${cursiva ? 'italic ' : ''}400 ${tamano}px ${fuentes.editorial}`;
    ctx.font = fuente; ctx.letterSpacing = `${tracking}px`;
    const filas: string[] = [];
    for (const parrafo of valor.trim().split('\n').filter(Boolean)) {
      let fila = '';
      for (const palabra of indivisible ? [parrafo] : parrafo.split(/\s+/)) {
        const prueba = fila ? `${fila} ${palabra}` : palabra;
        if (fila && ctx.measureText(prueba).width > ancho) { filas.push(fila); fila = palabra; } else fila = prueba;
      }
      if (fila) filas.push(fila);
    }
    const medidas = filas.map(l => ctx.measureText(l));
    const ascenso = Math.max(0, ...medidas.map(m => m.actualBoundingBoxAscent));
    const descenso = Math.max(0, ...medidas.map(m => m.actualBoundingBoxDescent));
    const paso = tamano * interlineado;
    return { filas, fuente, campo, color, tracking, ascenso, descenso, paso, alto: filas.length ? ascenso + descenso + (filas.length - 1) * paso : 0,
      excede: medidas.some(m => Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) > ancho) };
  }
  type Bloque = ReturnType<typeof medir>;
  function pintar(b: Bloque, x: number, y: number, centrado = false, lineasActo = 0) {
    ctx.font = b.fuente; ctx.fillStyle = b.color; ctx.letterSpacing = `${b.tracking}px`; ctx.textAlign = centrado ? 'center' : 'left';
    b.filas.forEach((fila, i) => textoConCaja(ctx, i < lineasActo ? 'eyebrow' : b.campo || undefined, fila, x, y + b.ascenso + i * b.paso));
  }
  function planificar(r: number) {
    const cabecera = medir(titulo, Math.max(historia ? 46 : 42, (historia ? 68 : 62) - r), 920, 'title', tinta, false, 1.14);
    const lema = medir(programa.lema.toLocaleUpperCase('es'), Math.max(20, (historia ? 26 : 24) - r), 920, 'programa-lema', secundario, false, 1.24, 2);
    const escudoH = historia ? 108 : 96, escudoW = escudoH * escudo.naturalWidth / escudo.naturalHeight;
    const identidad = medir('Hermandad Sacramental\nde la Sagrada Cena', historia ? 40 : 36, 1000 - (80 + escudoW + 24) - (numero ? 130 : 0));
    // El lema añade solo su altura real y 26 px bajo la identidad.
    const altoLema = Math.min(lema.alto, lema.ascenso + lema.descenso + lema.paso);
    const pieY = fin - 24 - Math.max(escudoH, identidad.alto) - (altoLema ? 26 + altoLema : 0);
    const tamano = Math.max(26, (historia ? 40 : 36) - r), tamDia = Math.max(26, (historia ? 38 : 34) - r);
    const hueco = Math.max(10, (historia ? 28 : 20) - r), aireDia = Math.max(14, (historia ? 36 : 28) - r);
    const bloques = dias.map(d => {
      const dia = medir(d.dia, tamDia, 180, `programa-dia-${d.i}`, acento, true);
      const actos = d.actos.map(a => {
        const hora = medir(a.hora, tamano, 210, `programa-actos-${d.i}`, tinta, false, 1.24, 0, true);
        const texto = medir(a.texto, tamano, a.hora ? 486 : 720, `programa-actos-${d.i}`);
        const ascenso = Math.max(hora.ascenso, texto.ascenso);
        return { hora, texto, ascenso, alto: Math.max(hora.alto + ascenso - hora.ascenso, texto.alto + ascenso - texto.ascenso) };
      });
      const ascenso = Math.max(dia.ascenso, actos[0]?.ascenso ?? 0);
      const altoActos = actos.reduce((s, a, i) => s + a.alto + (i ? hueco : ascenso - a.ascenso), 0);
      return { dia, actos, ascenso, alto: Math.max(dia.alto + ascenso - dia.ascenso, altoActos) };
    });
    const fileteY = inicio + cabecera.alto + (historia ? 36 : 30);
    const tablaY = fileteY + 1.5 + aireDia;
    const alto = bloques.reduce((s, b, i) => s + b.alto + (i ? aireDia * 2 + 1.5 : 0), 0);
    const excede = cabecera.excede || cabecera.filas.length > 3 || lema.excede || lema.filas.length > 2 || identidad.excede || bloques.some(b => b.dia.excede || b.actos.some(a => a.hora.excede || a.texto.excede));
    return { cabecera, lema, escudoH, escudoW, identidad, pieY, hueco, aireDia, bloques, fileteY, tablaY, alto, excede };
  }
  let r = 0, plan = planificar(r);
  while (r < 26 && (plan.excede || plan.tablaY + plan.alto > plan.pieY - 28)) plan = planificar(++r);
  const avisos: Problem[] = [];
  const excede = plan.excede || plan.tablaY + plan.alto > plan.pieY - 28;
  if (!dias.length) avisos.push({ field: 'rows', message: 'Añade al menos un día con sus actos para la lámina de programa.' });
  if (excede) avisos.push({ field: 'rows', message: 'El programa no cabe en la lámina al tamaño mínimo legible. Acorta las descripciones o reparte los días en otra pieza antes de descargar.' });
  const linea = (y: number) => { ctx.fillStyle = filete; rectanguloNitido(ctx, 80, y, 920, 1.5); };
  // En exceso no se dibuja contenido parcial ni se permite invadir el pie.
  if (!excede) {
    const lineasActo = medir(acto, Math.max(historia ? 46 : 42, (historia ? 68 : 62) - r), 920).filas.length;
    pintar(plan.cabecera, 80, inicio, false, lineasActo); linea(plan.fileteY);
    const extra = Math.max(0, plan.pieY - 28 - plan.tablaY - plan.alto);
    const aire = Math.min(36, plan.aireDia + Math.min(8, extra / Math.max(1, plan.bloques.length * 2)));
    let y = plan.tablaY;
    plan.bloques.forEach((b, i) => {
      if (i) { y += aire; linea(y); y += 1.5 + aire; }
      pintar(b.dia, 80, y + b.ascenso - b.dia.ascenso);
      let cursor = y;
      b.actos.forEach((a, j) => {
        const ascenso = j ? a.ascenso : b.ascenso;
        pintar(a.hora, 280, cursor + ascenso - a.hora.ascenso);
        pintar(a.texto, a.hora.filas.length ? 514 : 280, cursor + ascenso - a.texto.ascenso);
        cursor += a.alto + (j ? 0 : b.ascenso - a.ascenso) + plan.hueco;
      });
      y += b.alto;
    });
  }
  linea(plan.pieY);
  const yEscudo = plan.pieY + 24;
  dibujarRecurso(ctx, escudo, 80, yEscudo, plan.escudoW, plan.escudoH);
  pintar(plan.identidad, 80 + plan.escudoW + 24, yEscudo + (plan.escudoH - plan.identidad.alto) / 2);
  if (numero) { const paginacion = medir(numero, 24, 120, '', secundario); pintar(paginacion, 1000 - ctx.measureText(numero).width, yEscudo + (plan.escudoH - paginacion.alto) / 2); }
  if (!plan.lema.excede && plan.lema.filas.length <= 2) pintar(plan.lema, 540, yEscudo + plan.escudoH + 26, true);
  ctx.restore();
  return avisos;
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarProgramaCulto(...argumentos: Parameters<typeof componerPrograma>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerPrograma(...argumentos));
}
