import { iniciarCajas, resultadoDibujo, textoConCaja, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, resolverTema } from './identidad';
import { geometriaPie, nombreDescarga, safeArea, type Format, type Problem } from './model';
import { rectanguloNitido } from './remuestreo';
import type { Composition, Fonts, Palette } from './render';

export type PuntoItinerario = {
  id: string;
  hora: string;
  lugar: string;
};

export type ItinerarioDatos = {
  antetitulo: string;
  titulo: string;
  subtitulo: string;
  puntos: PuntoItinerario[];
  nota: string;
};

export const MAX_PUNTOS_ITINERARIO = 16;

export function nuevoPuntoItinerario(id: string, hora = '', lugar = ''): PuntoItinerario {
  return { id, hora, lugar };
}

export function itinerarioInicial(): ItinerarioDatos {
  return {
    antetitulo: '',
    titulo: '',
    subtitulo: '',
    puntos: [nuevoPuntoItinerario('punto-1')],
    nota: '',
  };
}

/** Solo para la miniatura de galería en inicio; nunca inicializa el editor. */
export const muestraItinerario: ItinerarioDatos = {
  antetitulo: 'Itinerario y horarios',
  titulo: 'Procesión extraordinaria',
  subtitulo: 'Iglesia Ntra Sra de Consolación (Los Terceros)',
  puntos: [
    { id: 'm1', hora: '18:00', lugar: 'Salida desde Los Terceros' },
    { id: 'm2', hora: '18:45', lugar: 'Plaza de San Román' },
    { id: 'm3', hora: '19:30', lugar: 'Calle Sol y Plaza de los Terceros' },
    { id: 'm4', hora: '20:15', lugar: 'Calle Bustos Tavera' },
    { id: 'm5', hora: '21:00', lugar: 'Entrada en el templo' },
  ],
  nota: 'Horarios orientativos de muestra sin validez editorial.',
};

export function nombreItinerario(fecha: string, formato: Format): string {
  return nombreDescarga('itinerario', formato, fecha);
}

function envolverLineas(ctx: CanvasRenderingContext2D, texto: string, ancho: number): { filas: string[]; excedePalabra: boolean } {
  const filas: string[] = [];
  let excedePalabra = false;
  for (const parrafo of texto.trim().split('\n')) {
    const limpio = parrafo.trim();
    if (!limpio) continue;
    let fila = '';
    for (const palabra of limpio.split(/\s+/)) {
      const candidata = fila ? `${fila} ${palabra}` : palabra;
      if (fila && ctx.measureText(candidata).width > ancho) {
        filas.push(fila);
        fila = palabra;
      } else {
        fila = candidata;
      }
      if (ctx.measureText(palabra).width > ancho) excedePalabra = true;
    }
    if (fila) filas.push(fila);
  }
  return { filas, excedePalabra };
}

type FilaMedida = {
  id: string;
  hora: string;
  lugarFilas: string[];
  alto: number;
  excedePalabra: boolean;
};

function componerItinerario(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts): Problem[] {
  const datos = pieza.itinerario!;
  const roles = resolverTema(p, pieza.tema ?? 'oscuro');
  const segura = safeArea(pieza.format);
  const historia = pieza.format === '9-16';
  const { contentEnd } = geometriaPie(pieza.format);
  const inicio = segura.top + (historia ? 86 : 74);
  const fin = contentEnd - 16;
  const anchoTotal = 920;

  const puntosActivos = datos.puntos.filter(pt => pt.hora.trim() || pt.lugar.trim());

  // 1. Medir cabecera (antetítulo, titular, subtítulo) y nota inferior
  let tamTitulo = historia ? 66 : 58;
  const minTitulo = 36;
  let filasTitulo: string[] = [];
  let excedeTitulo = false;
  if (datos.titulo.trim()) {
    for (;;) {
      ctx.font = `400 ${tamTitulo}px ${fuentes.display}`;
      ctx.letterSpacing = '0px';
      const r = envolverLineas(ctx, datos.titulo.toLocaleUpperCase('es'), anchoTotal);
      filasTitulo = r.filas;
      excedeTitulo = r.excedePalabra;
      if ((filasTitulo.length <= 2 && !excedeTitulo) || tamTitulo <= minTitulo) break;
      tamTitulo -= 2;
    }
  }

  let filasAntetitulo: string[] = [];
  const tamAntetitulo = historia ? 24 : 22;
  if (datos.antetitulo.trim()) {
    ctx.font = `700 ${tamAntetitulo}px ${fuentes.text}`;
    ctx.letterSpacing = '3.6px';
    filasAntetitulo = envolverLineas(ctx, datos.antetitulo.toLocaleUpperCase('es'), anchoTotal).filas;
  }

  let filasSubtitulo: string[] = [];
  const tamSubtitulo = historia ? 34 : 30;
  if (datos.subtitulo.trim()) {
    ctx.font = `italic 400 ${tamSubtitulo}px ${fuentes.editorial}`;
    ctx.letterSpacing = '0px';
    filasSubtitulo = envolverLineas(ctx, datos.subtitulo, anchoTotal).filas;
  }

  let filasNota: string[] = [];
  let tamNota = historia ? 28 : 26;
  if (datos.nota.trim()) {
    for (;;) {
      ctx.font = `italic 400 ${tamNota}px ${fuentes.editorial}`;
      ctx.letterSpacing = '0px';
      filasNota = envolverLineas(ctx, datos.nota, anchoTotal).filas;
      if (filasNota.length <= 3 || tamNota <= 22) break;
      tamNota -= 2;
    }
  }

  const altoAntetitulo = filasAntetitulo.length ? filasAntetitulo.length * tamAntetitulo * 1.2 + 12 : 0;
  const altoTitulo = filasTitulo.length ? filasTitulo.length * tamTitulo * 1.14 : 0;
  const altoSubtitulo = filasSubtitulo.length ? 10 + filasSubtitulo.length * tamSubtitulo * 1.2 : 0;
  const altoDivisor = (altoAntetitulo || altoTitulo || altoSubtitulo) ? 38 : 0;
  const altoCabecera = altoAntetitulo + altoTitulo + altoSubtitulo + altoDivisor;
  const altoNota = filasNota.length ? 22 + filasNota.length * tamNota * 1.24 : 0;
  const disponibleTabla = fin - inicio - altoCabecera - altoNota;

  if (disponibleTabla < 100 || excedeTitulo) {
    return [{ field: 'title', message: 'La cabecera o la nota dejan poco espacio para el itinerario. Acorta los textos antes de descargar.' }];
  }

  function medirTabla(tamFila: number, dosColumnas: boolean, huecoFila: number) {
    const anchoHora = dosColumnas ? 106 : 164;
    const separacionCol = dosColumnas ? 14 : 24;
    const anchoBloque = dosColumnas ? 440 : anchoTotal;
    const anchoLugar = anchoBloque - anchoHora - separacionCol;
    const paso = tamFila * 1.28;

    const filasMedidas: FilaMedida[] = puntosActivos.map(pt => {
      const hora = pt.hora.trim();
      const lugar = pt.lugar.trim();
      ctx.font = `700 ${tamFila}px ${fuentes.text}`;
      ctx.letterSpacing = '0px';
      const excedeHora = hora ? ctx.measureText(hora).width > anchoHora : false;
      ctx.font = `400 ${tamFila}px ${fuentes.text}`;
      const rLugar = lugar ? envolverLineas(ctx, lugar, hora ? anchoLugar : anchoBloque) : { filas: [], excedePalabra: false };
      const numLineas = Math.max(1, rLugar.filas.length);
      return {
        id: pt.id,
        hora,
        lugarFilas: rLugar.filas,
        alto: numLineas * paso,
        excedePalabra: excedeHora || rLugar.excedePalabra,
      };
    });

    if (!dosColumnas) {
      const alto = filasMedidas.reduce((acc, f) => acc + f.alto, 0) + Math.max(0, filasMedidas.length - 1) * huecoFila;
      return {
        dosColumnas: false as const,
        anchoHora,
        separacionCol,
        paso,
        tamFila,
        huecoFila,
        izquierda: filasMedidas,
        derecha: [] as FilaMedida[],
        alto,
        excedePalabra: filasMedidas.some(f => f.excedePalabra),
      };
    }

    const mitad = Math.ceil(filasMedidas.length / 2);
    const izquierda = filasMedidas.slice(0, mitad);
    const derecha = filasMedidas.slice(mitad);
    const altoIzq = izquierda.reduce((acc, f) => acc + f.alto, 0) + Math.max(0, izquierda.length - 1) * huecoFila;
    const altoDer = derecha.reduce((acc, f) => acc + f.alto, 0) + Math.max(0, derecha.length - 1) * huecoFila;
    return {
      dosColumnas: true as const,
      anchoHora,
      separacionCol,
      paso,
      tamFila,
      huecoFila,
      izquierda,
      derecha,
      alto: Math.max(altoIzq, altoDer),
      excedePalabra: filasMedidas.some(f => f.excedePalabra),
    };
  }

  function resolverModo(dosColumnas: boolean) {
    let tam = dosColumnas ? (historia ? 28 : 26) : (historia ? 34 : 30);
    const min = dosColumnas ? 20 : 22;
    let hueco = dosColumnas ? 14 : 18;
    let med = medirTabla(tam, dosColumnas, hueco);
    while (hueco > 8 && med.alto > disponibleTabla) {
      hueco -= 2;
      med = medirTabla(tam, dosColumnas, hueco);
    }
    while (tam > min && (med.alto > disponibleTabla || med.excedePalabra)) {
      tam -= 1;
      med = medirTabla(tam, dosColumnas, hueco);
    }
    return med;
  }

  // Preferir 1 columna si cabe con buen cuerpo (>= 25 px) y no excede 8-10 puntos; si no, probar 2 bloques.
  const preferirDos = puntosActivos.length > (historia ? 10 : 8);
  let elegida = resolverModo(preferirDos);
  if (!preferirDos && (elegida.alto > disponibleTabla || elegida.excedePalabra) && puntosActivos.length >= 6) {
    const alternativa = resolverModo(true);
    if (alternativa.alto <= disponibleTabla && !alternativa.excedePalabra) elegida = alternativa;
  }

  if (puntosActivos.length > 0 && (elegida.alto > disponibleTabla || elegida.excedePalabra)) {
    return [{
      field: 'rows',
      message: 'El itinerario no cabe al tamaño mínimo legible. Acorta algún lugar o reduce el número de puntos antes de descargar.',
    }];
  }

  // 2. Pintar cabecera
  let y = inicio;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (filasAntetitulo.length) {
    ctx.font = `700 ${tamAntetitulo}px ${fuentes.text}`;
    ctx.letterSpacing = '3.6px';
    ctx.fillStyle = roles.acento;
    for (const fila of filasAntetitulo) {
      textoConCaja(ctx, 'antetitulo', fila, 80, y);
      y += tamAntetitulo * 1.2;
    }
    y += 12;
  }
  if (filasTitulo.length) {
    ctx.font = `400 ${tamTitulo}px ${fuentes.display}`;
    ctx.letterSpacing = '0px';
    ctx.fillStyle = roles.titulo;
    for (const fila of filasTitulo) {
      textoConCaja(ctx, 'titulo', fila, 80 + Math.max(0, ctx.measureText(fila).actualBoundingBoxLeft), y);
      y += tamTitulo * 1.14;
    }
  }
  if (filasSubtitulo.length) {
    y += 10;
    ctx.font = `italic 400 ${tamSubtitulo}px ${fuentes.editorial}`;
    ctx.letterSpacing = '0px';
    ctx.fillStyle = roles.secundario;
    for (const fila of filasSubtitulo) {
      textoConCaja(ctx, 'subtitulo', fila, 80, y);
      y += tamSubtitulo * 1.2;
    }
  }
  if (altoDivisor) {
    divisorIdentidad(ctx, p, y + 16, 140);
    y += altoDivisor;
  }

  // 3. Pintar tabla de puntos
  const pintarColumna = (filas: FilaMedida[], xBase: number, yInicio: number) => {
    let cursor = yInicio;
    for (const fila of filas) {
      if (fila.hora) {
        ctx.font = `700 ${elegida.tamFila}px ${fuentes.text}`;
        ctx.letterSpacing = '0px';
        ctx.fillStyle = roles.acento;
        textoConCaja(ctx, `punto-${fila.id}-hora`, fila.hora, xBase, cursor);
      }
      ctx.font = `400 ${elegida.tamFila}px ${fuentes.text}`;
      ctx.letterSpacing = '0px';
      ctx.fillStyle = roles.texto;
      const xLugar = fila.hora ? xBase + elegida.anchoHora + elegida.separacionCol : xBase;
      if (fila.lugarFilas.length) {
        fila.lugarFilas.forEach((linea, i) => {
          textoConCaja(ctx, `punto-${fila.id}-lugar`, linea, xLugar, cursor + i * elegida.paso);
        });
      }
      cursor += fila.alto + elegida.huecoFila;
    }
  };

  const margenSuperiorTabla = Math.min(historia ? 36 : 20, Math.max(0, (disponibleTabla - elegida.alto) * 0.25));
  const yTabla = y + margenSuperiorTabla;
  pintarColumna(elegida.izquierda, 80, yTabla);
  if (elegida.dosColumnas && elegida.derecha.length) {
    ctx.fillStyle = roles.borde;
    rectanguloNitido(ctx, 540, yTabla, 1, elegida.alto);
    pintarColumna(elegida.derecha, 560, yTabla);
  }

  // 4. Pintar nota al pie del itinerario
  if (filasNota.length) {
    let yNota = fin - filasNota.length * tamNota * 1.24;
    ctx.font = `italic 400 ${tamNota}px ${fuentes.editorial}`;
    ctx.letterSpacing = '0px';
    ctx.fillStyle = roles.secundario;
    for (const fila of filasNota) {
      textoConCaja(ctx, 'nota', fila, 80, yNota);
      yNota += tamNota * 1.24;
    }
  }

  ctx.restore();
  return [];
}

export function dibujarItinerario(...argumentos: Parameters<typeof componerItinerario>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerItinerario(...argumentos));
}
