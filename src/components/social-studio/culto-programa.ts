import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, microcabecera, pintarIdentidad, remateSuperior, resolverTema, type TextoIdentidad } from './identidad';
import { safeArea, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';

export type DiaPrograma = { id: string; dia: string; actos: string };
export type ProgramaCulto = { dias: DiaPrograma[]; lema: string };
export const programaInicial = (): ProgramaCulto => ({ dias: [{ id: 'dia-1', dia: '', actos: '' }], lema: '' });

/** Acepta «19:30 Misa…», «19.30 h · Misa…» o una línea sin hora (se pinta a todo el ancho). */
export function separarActo(linea: string) {
  const partes = linea.trim().match(/^(\d{1,2})[:.](\d{2})\s*(?:h\.?)?\s*[·\-–—:]?\s*(.*)$/i);
  return partes ? { hora: `${partes[1]}:${partes[2]} h`, texto: partes[3].trim() } : { hora: '', texto: linea.trim() };
}

/** Lámina 2 de Culto con Titular: el día encabeza su grupo una sola vez y cada acto ocupa su fila,
 *  con hora y descripción en Cormorant Garamond (redonda, sin cursiva fina en los bloques densos). */
function componerPrograma(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, fin: number): Problem[] {
  const programa = pieza.programaCulto!;
  const tema = pieza.tema ?? 'oscuro', roles = resolverTema(p, tema), claro = tema === 'claro';
  const historia = pieza.format === '9-16', segura = safeArea(pieza.format);
  remateSuperior(ctx, p, tema);
  microcabecera(ctx, p, fuentes, tema, segura.top);
  const inicio = segura.top + 70, limite = fin - 24, t = pieza.text;
  const dias = programa.dias
    .map((d, indiceOriginal) => ({ indiceOriginal, dia: d.dia.trim(), actos: d.actos.split('\n').map(linea => linea.trim()).filter(Boolean).map(separarActo) }))
    .filter(d => d.dia || d.actos.length);
  if (!dias.length) return [{ field: 'rows', message: 'Añade al menos un día con sus actos para la lámina de programa.' }];
  const anchoHora = historia ? 176 : 156, xTexto = 90 + anchoHora + 18, anchoTexto = 990 - xTexto;

  function planificar(reduccion: number) {
    const medir = (texto: TextoIdentidad, ancho = 900) => medirIdentidad(ctx, texto, ancho, reduccion);
    const cabecera = ([
      { campo: 'programa-antetitulo', valor: 'PROGRAMA', familia: fuentes.text, peso: '700', tracking: 4, tamano: historia ? 26 : 24, minimo: 22, color: roles.acento },
      { campo: 'eyebrow', valor: t.eyebrow.toLocaleUpperCase('es'), familia: fuentes.display, peso: '600', tracking: 2, tamano: historia ? 60 : 52, minimo: 34, color: roles.titulo },
      { campo: 'title', valor: t.title, familia: fuentes.editorial, cursiva: true, tamano: historia ? 44 : 38, minimo: 28, color: claro ? p.ink : p['gold-light'] },
    ] as TextoIdentidad[]).filter(b => b.valor.trim()).map(b => medir(b));
    const bloques = dias.map(d => {
      const campo = `programa-dia-${d.indiceOriginal}`;
      return {
        dia: d.dia ? medir({ campo, valor: d.dia, familia: fuentes.editorial, peso: '700', tamano: historia ? 48 : 42, minimo: 30, color: roles.acento }) : null,
        actos: d.actos.map(a => ({
          hora: a.hora ? medir({ campo: `programa-actos-${d.indiceOriginal}`, valor: a.hora, familia: fuentes.editorial, peso: '700', tamano: historia ? 38 : 34, minimo: 26, color: roles.texto }, anchoHora + 12) : null,
          texto: medir({ campo: `programa-actos-${d.indiceOriginal}`, valor: a.texto, familia: fuentes.editorial, tamano: historia ? 38 : 34, minimo: 26, color: roles.texto }, a.hora ? anchoTexto : 900),
        })),
      };
    });
    const lema = programa.lema.trim() ? medir({ campo: 'programa-lema', valor: programa.lema, familia: fuentes.editorial, cursiva: true, tamano: historia ? 38 : 34, minimo: 26, color: roles.secundario }) : null;
    const hueco = Math.max(10, (historia ? 20 : 16) - reduccion / 2), aireDia = Math.max(16, (historia ? 40 : 30) - reduccion);
    let alto = cabecera.reduce((suma, b) => suma + b.alto + hueco, 0) + 40;
    for (const b of bloques) {
      alto += b.dia ? b.dia.alto + 16 : 0;
      for (const a of b.actos) alto += Math.max(a.hora?.alto ?? 0, a.texto.alto) + hueco;
      alto += aireDia;
    }
    if (lema) alto += 24 + lema.alto;
    const excede = [...cabecera, lema, ...bloques.flatMap(b => [b.dia, ...b.actos.flatMap(a => [a.hora, a.texto])])].some(b => b?.excede);
    return { cabecera, bloques, lema, hueco, aireDia, alto, excede };
  }

  let reduccion = 0, plan = planificar(0);
  while (reduccion < 30 && (plan.excede || plan.alto > limite - inicio)) plan = planificar(++reduccion);
  if (plan.excede || plan.alto > limite - inicio) return [{ field: 'rows', message: 'El programa no cabe en la lámina al tamaño mínimo legible. Acorta las descripciones o reparte los días en otra pieza antes de descargar.' }];

  let y = inicio + Math.min(56, (limite - inicio - plan.alto) / 3);
  for (const b of plan.cabecera) { pintarIdentidad(ctx, b, 90, y, 900, true); y += b.alto + plan.hueco; }
  divisorIdentidad(ctx, p, y + 14); y += 40;
  for (const b of plan.bloques) {
    if (b.dia) {
      pintarIdentidad(ctx, b.dia, 90, y, 900); y += b.dia.alto + 8;
      ctx.fillStyle = p.gold; ctx.fillRect(96, y, 120, 1); y += 8;
    }
    for (const a of b.actos) {
      if (a.hora) { pintarIdentidad(ctx, a.hora, 90, y, anchoHora + 12); pintarIdentidad(ctx, a.texto, xTexto - 6, y, anchoTexto); }
      else pintarIdentidad(ctx, a.texto, 90, y, 900);
      y += Math.max(a.hora?.alto ?? 0, a.texto.alto) + plan.hueco;
    }
    y += plan.aireDia;
  }
  // El lema cierra la lámina junto al pie, sin montarse sobre el último día.
  if (plan.lema) pintarIdentidad(ctx, plan.lema, 90, Math.max(y, limite - plan.lema.alto), 900, true);
  return [];
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarProgramaCulto(...argumentos: Parameters<typeof componerPrograma>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerPrograma(...argumentos));
}
