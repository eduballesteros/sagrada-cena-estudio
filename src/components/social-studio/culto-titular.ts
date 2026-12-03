import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, microcabecera, pintarIdentidad, remateInferior, remateSuperior, resolverTema, type TextoIdentidad } from './identidad';
import { safeArea, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';
import { parametrosVelo } from './velos';

/** Dirección A: el grupo crece hacia arriba y su velo acompaña la primera tinta. */
function componerCulto(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, fin: number): Problem[] {
  const tema = pieza.tema ?? 'oscuro', claro = tema === 'claro';
  const roles = resolverTema(p, tema), segura = safeArea(pieza.format);
  const historia = pieza.format === '9-16';
  const inicio = historia ? 820 : 560, limite = fin - 24, ancho = 900;
  const t = pieza.text;
  const devocion: TextoIdentidad[] = [
    { campo: 'eyebrow', valor: t.eyebrow.toLocaleUpperCase('es'), familia: fuentes.display, peso: '600', tamano: historia ? 74 : 64, minimo: historia ? 44 : 40, color: roles.titulo },
    { campo: 'title', valor: t.title, familia: fuentes.editorial, cursiva: true, tamano: historia ? 52 : 46, minimo: historia ? 34 : 32, color: claro ? p.ink : p['gold-light'] },
    { campo: 'body', valor: t.body, familia: fuentes.editorial, cursiva: true, tamano: historia ? 36 : 32, minimo: historia ? 28 : 26, color: roles.texto },
  ];
  const datos: TextoIdentidad[] = [
    { campo: t.details.trim() ? 'details' : 'openingHours', campoSecundario: 'openingHours', valor: [t.details.trim(), t.openingHours.trim()].filter(Boolean).join(' | '), familia: fuentes.text, peso: '700', tamano: historia ? 42 : 38, minimo: historia ? 32 : 30, color: roles.acento, separador: roles.separador },
    { campo: 'rows', valor: t.rows, familia: fuentes.text, tamano: historia ? 36 : 32, minimo: historia ? 28 : 26, color: roles.texto, dia: true },
    { campo: 'reference', valor: t.reference, familia: fuentes.editorial, cursiva: true, tamano: historia ? 36 : 32, minimo: historia ? 28 : 26, color: claro ? p.ink : roles.texto },
  ];
  function medir(reduccion: number) {
    const superior = devocion.filter(b => b.valor.trim()).map(b => medirIdentidad(ctx, b, ancho, reduccion));
    const inferior = datos.filter(b => b.valor.trim()).map(b => medirIdentidad(ctx, b, ancho, reduccion));
    const bloques = [...superior, ...inferior], hueco = Math.max(12, (historia ? 22 : 18) - reduccion / 2);
    const divisor = superior.length > 0 && inferior.length > 0;
    const alto = bloques.reduce((total, b) => total + b.alto, 0) + Math.max(0, bloques.length - 1) * hueco + (divisor ? 28 : 0);
    return { superior, inferior, bloques, hueco, divisor, alto };
  }
  let plano = medir(0), reduccion = 0;
  while (reduccion < 40 && (plano.alto > limite - inicio || plano.bloques.some(b => b.excede))) plano = medir(++reduccion);
  const excede = plano.alto > limite - inicio || plano.bloques.some(b => b.excede);
  const yTexto = Math.max(inicio, limite - plano.alto);
  const color = claro ? p.paper : p['burgundy-deep'], pie = claro ? p.wash : p['burgundy-darker'];
  const alfa = parametrosVelo(pieza.nivelVelo).foto;
  const conAlfa = (tinta: string, valor: number) => tinta + Math.round(valor * 255).toString(16).padStart(2, '0');
  const alto = ctx.canvas.height, y0 = Math.max(historia ? 660 : 420, yTexto - (historia ? 280 : 240));
  const tramo = yTexto - 24 - y0, alfaTexto = claro ? Math.max(alfa, .90) : alfa;
  const velo = ctx.createLinearGradient(0, y0, 0, alto);
  for (const [posicion, factor] of [[0, 0], [.30, .12], [.62, .48], [.85, .84], [1, 1]]) {
    velo.addColorStop(posicion * tramo / (alto - y0), conAlfa(color, alfaTexto * factor));
  }
  // El separador oro también es texto: alcanza AA sobre la foto adversa.
  const yDatos = yTexto + plano.superior.reduce((suma, b) => suma + b.alto + plano.hueco, 0) + (plano.divisor ? 28 : 0);
  if (!excede && plano.inferior.length) velo.addColorStop((yDatos - 24 - y0) / (alto - y0), conAlfa(color, Math.max(alfa, claro ? .96 : .92)));
  velo.addColorStop((segura.bottom - 200 - y0) / (alto - y0), conAlfa(pie, Math.max(alfa, .96)));
  velo.addColorStop(1, conAlfa(pie, Math.max(alfa, .96)));
  ctx.fillStyle = velo; ctx.fillRect(0, y0, 1080, alto - y0);
  // El velo nace en el borde y se disuelve sin una banda sobre las potencias.
  const altoCabecera = historia ? 420 : 220;
  const cabecera = ctx.createLinearGradient(0, 0, 0, altoCabecera);
  const paradas = historia
    ? [[0, .65], [.55, 1], [.67, 1], [.80, .38], [.91, .10], [1, 0]]
    : [[0, 1], [.42, 1], [.68, .42], [.86, .12], [1, 0]];
  for (const [posicion, factor] of paradas) cabecera.addColorStop(posicion, conAlfa(color, alfa * factor));
  ctx.fillStyle = cabecera; ctx.fillRect(0, 0, 1080, altoCabecera);
  microcabecera(ctx, p, fuentes, tema, segura.top, Number.NaN);
  remateSuperior(ctx, p, tema, true); remateInferior(ctx, p, tema, alto, false);
  if (excede) return [{ field: 'rows', message: 'Los datos del culto no caben al tamaño mínimo en la zona segura. Acorta los textos antes de descargar.' }];
  let y = yTexto;
  for (const [indice, grupo] of [plano.superior, plano.inferior].entries()) {
    if (indice === 1 && plano.divisor) { divisorIdentidad(ctx, p, y + 7); y += 28; }
    for (const bloque of grupo) { pintarIdentidad(ctx, bloque, 90, y, ancho, true); y += bloque.alto + plano.hueco; }
  }
  return [];
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarCulto(...argumentos: Parameters<typeof componerCulto>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerCulto(...argumentos));
}
