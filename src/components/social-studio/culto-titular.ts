import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, microcabecera, pintarIdentidad, remateInferior, remateSuperior, resolverTema, type TextoIdentidad } from './identidad';
import { safeArea, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';
import { parametrosVelo } from './velos';
import { dibujarFoto } from './encuadre';
import type { ImagenTrabajo } from './imagenes-locales';

/** Dirección A: el grupo crece hacia arriba y su velo acompaña la primera tinta. */
function componerCulto(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, fin: number, foto: ImagenTrabajo | null = null): Problem[] {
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
  const inicioAjuste = !t.body.trim() && !t.rows.trim() ? Math.max(inicio, ctx.canvas.height / 2 + 24) : inicio;
  let plano = medir(0), reduccion = 0;
  while (reduccion < 40 && (plano.alto > limite - inicioAjuste || plano.bloques.some(b => b.excede))) plano = medir(++reduccion);
  const excede = plano.alto > limite - inicio || plano.bloques.some(b => b.excede);
  const yTexto = Math.max(inicio, limite - plano.alto);
  const color = claro ? p.paper : p['burgundy-deep'], pie = claro ? p.wash : p['burgundy-darker'];
  const alfa = parametrosVelo(pieza.nivelVelo).foto;
  const conAlfa = (tinta: string, valor: number) => tinta + Math.round(valor * 255).toString(16).padStart(2, '0');
  const alto = ctx.canvas.height, y0 = Math.max(historia ? 660 : 420, yTexto - (historia ? 280 : 240));
  const tramo = yTexto - 24 - y0, alfaTexto = claro ? Math.max(alfa, .90) : alfa;
  if (pieza.cultoComposicion === 'banda') {
    // Foto limpia arriba: ningún velo cruza el rostro; los datos van en una banda lisa con filete oro.
    const yBanda = Math.round(yTexto - (historia ? 64 : 48));
    ctx.fillStyle = p.chapel; ctx.fillRect(0, 0, 1080, yBanda);
    if (foto) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, yBanda); ctx.clip(); dibujarFoto(ctx, foto, pieza, 0, 0, 1080, yBanda); ctx.restore(); }
    const banda = ctx.createLinearGradient(0, yBanda, 0, alto);
    banda.addColorStop(0, color); banda.addColorStop(Math.min(1, Math.max(0, (fin - yBanda) / (alto - yBanda))), color); banda.addColorStop(1, pie);
    ctx.fillStyle = banda; ctx.fillRect(0, yBanda, 1080, alto - yBanda);
    ctx.fillStyle = p.gold; ctx.fillRect(0, yBanda, 1080, 2);
  } else {
  const velo = ctx.createLinearGradient(0, y0, 0, alto);
  for (const [posicion, factor] of [[0, 0], [.30, .12], [.62, .48], [.85, .84], [1, 1]]) {
    velo.addColorStop(posicion * tramo / (alto - y0), conAlfa(color, alfaTexto * factor));
  }
  // El separador oro también es texto: alcanza AA sobre la foto adversa.
  const yDatos = yTexto + plano.altoSuperior + (plano.divisor ? plano.aireDivisor : 0);
  if (!excede && plano.inferior.length) velo.addColorStop((yDatos - 24 - y0) / (alto - y0), conAlfa(color, Math.max(alfa, claro ? .96 : .92)));
  velo.addColorStop((fin - y0) / (alto - y0), conAlfa(pie, Math.max(alfa, .96)));
  velo.addColorStop(1, conAlfa(pie, Math.max(alfa, .96)));
  ctx.fillStyle = velo; ctx.fillRect(0, y0, 1080, alto - y0);
  }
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
