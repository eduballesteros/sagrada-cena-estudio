import { iniciarCajas, resultadoDibujo, textoConCaja, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, resolverTema } from './identidad';
import { geometriaPie, nombreDescarga, safeArea, type Format, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';

export type ComunicadoDatos = {
  antetitulo: string;
  titulo: string;
  cuerpo1: string;
  doble: boolean;
  cuerpo2: string;
  cierre: string;
};

export const antetitulosComunicado = [
  'Comunicado oficial',
  'Cabildo General',
  'Papeletas de sitio',
  'Aviso importante',
] as const;

export function comunicadoInicial(): ComunicadoDatos {
  return {
    antetitulo: '',
    titulo: '',
    cuerpo1: '',
    doble: false,
    cuerpo2: '',
    cierre: '',
  };
}

/** Solo para la miniatura de galería en inicio; nunca inicializa el editor. */
export const muestraComunicado: ComunicadoDatos = {
  antetitulo: 'Comunicado oficial',
  titulo: 'Aviso a los hermanos',
  cuerpo1: 'La Junta de Gobierno comunica los acuerdos y plazos aprobados para la próxima convocatoria de la Hermandad.',
  doble: false,
  cuerpo2: '',
  cierre: 'La Junta de Gobierno',
};

export function nombreComunicado(fecha: string, formato: Format, pagina: number, doble: boolean): string {
  return nombreDescarga('comunicado', formato, fecha, doble ? `${String(pagina + 1).padStart(2, '0')}-lamina` : '');
}

type BloqueMedido = {
  campo: string;
  filas: string[];
  tamano: number;
  familia: string;
  peso: string;
  cursiva: boolean;
  tracking: number;
  interlineado: number;
  color: string;
  alto: number;
  excedePalabra: boolean;
};

function medirParrafos(
  ctx: CanvasRenderingContext2D,
  valor: string,
  ancho: number,
  campo: string,
  familia: string,
  tamano: number,
  peso: string,
  cursiva: boolean,
  tracking: number,
  interlineado: number,
  color: string,
  mayusculas = false,
): BloqueMedido {
  const texto = (mayusculas ? valor.toLocaleUpperCase('es') : valor).trim();
  ctx.save();
  ctx.font = `${cursiva ? 'italic ' : ''}${peso} ${tamano}px ${familia}`;
  ctx.letterSpacing = `${tracking}px`;
  const filas: string[] = [];
  let excedePalabra = false;
  const parrafos = texto.split('\n');
  for (let p = 0; p < parrafos.length; p++) {
    const lineaCruda = parrafos[p].trim();
    if (!lineaCruda) {
      if (filas.length && filas[filas.length - 1] !== '') filas.push('');
      continue;
    }
    let fila = '';
    for (const palabra of lineaCruda.split(/\s+/)) {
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
  while (filas.length && filas[filas.length - 1] === '') filas.pop();
  const paso = tamano * interlineado;
  const alto = filas.reduce((total, f, idx) => total + (f === '' ? paso * 0.5 : idx === filas.length - 1 ? tamano * 1.1 : paso), 0);
  ctx.restore();
  return { campo, filas, tamano, familia, peso, cursiva, tracking, interlineado, color, alto, excedePalabra };
}

function pintarBloque(ctx: CanvasRenderingContext2D, bloque: BloqueMedido, x: number, y: number): number {
  ctx.save();
  ctx.font = `${bloque.cursiva ? 'italic ' : ''}${bloque.peso} ${bloque.tamano}px ${bloque.familia}`;
  ctx.letterSpacing = `${bloque.tracking}px`;
  ctx.fillStyle = bloque.color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const paso = bloque.tamano * bloque.interlineado;
  let cursor = y;
  for (let i = 0; i < bloque.filas.length; i++) {
    const fila = bloque.filas[i];
    if (fila === '') {
      cursor += paso * 0.5;
      continue;
    }
    const ajusteIzq = Math.max(0, ctx.measureText(fila).actualBoundingBoxLeft);
    textoConCaja(ctx, bloque.campo, fila, x + ajusteIzq, cursor);
    cursor += i === bloque.filas.length - 1 ? bloque.tamano * 1.1 : paso;
  }
  ctx.restore();
  return cursor;
}

function componerComunicado(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts): Problem[] {
  const { datos, pagina } = pieza.comunicado!;
  const roles = resolverTema(p, pieza.tema ?? 'claro');
  const segura = safeArea(pieza.format);
  const historia = pieza.format === '9-16';
  const { contentEnd } = geometriaPie(pieza.format);
  const inicio = segura.top + (historia ? 86 : 74);
  const fin = contentEnd - 16;
  const disponible = fin - inicio;
  const ancho = 920;
  const segundaLamina = datos.doble && pagina === 1;
  const textoCuerpo = segundaLamina ? datos.cuerpo2 : datos.cuerpo1;
  const campoCuerpo = segundaLamina ? 'cuerpo2' : 'cuerpo1';
  const mostrarCierre = (!datos.doble || segundaLamina) && !!datos.cierre.trim();

  function medir(escalaCuerpo: number, escalaTitulo: number, hueco: number) {
    const antetitulo = datos.antetitulo.trim()
      ? medirParrafos(ctx, datos.antetitulo, ancho, 'antetitulo', fuentes.text, Math.max(20, 24 - Math.floor((36 - escalaCuerpo) / 4)), '700', false, 3.6, 1.25, roles.acento, true)
      : null;
    const titulo = datos.titulo.trim()
      ? medirParrafos(ctx, datos.titulo, ancho, 'titulo', fuentes.display, escalaTitulo, '400', false, 0, 1.14, roles.titulo, true)
      : null;
    const cuerpo = textoCuerpo.trim()
      ? medirParrafos(ctx, textoCuerpo, ancho, campoCuerpo, fuentes.text, escalaCuerpo, '400', false, 0, 1.42, roles.texto, false)
      : null;
    const cierre = mostrarCierre
      ? medirParrafos(ctx, datos.cierre, ancho, 'cierre', fuentes.editorial, Math.max(26, escalaCuerpo), '400', true, 0, 1.25, roles.secundario, false)
      : null;

    let alto = 0;
    if (antetitulo) alto += antetitulo.alto + Math.round(hueco * 0.6);
    if (titulo) alto += titulo.alto;
    if (antetitulo || titulo) alto += hueco + 12 + hueco; // espacio antes y después del divisor
    if (cuerpo) alto += cuerpo.alto;
    if (cierre) alto += (cuerpo ? Math.round(hueco * 1.15) : 0) + cierre.alto;
    const excedePalabra = [antetitulo, titulo, cuerpo, cierre].some(b => b?.excedePalabra);
    return { antetitulo, titulo, cuerpo, cierre, alto, excedePalabra };
  }

  let tamCuerpo = historia ? 40 : 36;
  const minCuerpo = historia ? 26 : 24;
  let tamTitulo = segundaLamina ? (historia ? 50 : 44) : (historia ? 70 : 62);
  const minTitulo = segundaLamina ? 30 : 38;
  let hueco = historia ? 30 : 24;

  let medicion = medir(tamCuerpo, tamTitulo, hueco);
  while (hueco > 16 && medicion.alto > disponible) {
    hueco -= 2;
    medicion = medir(tamCuerpo, tamTitulo, hueco);
  }
  while ((tamCuerpo > minCuerpo || tamTitulo > minTitulo) && (medicion.alto > disponible || medicion.excedePalabra)) {
    if (tamCuerpo > minCuerpo) tamCuerpo -= 1;
    if (tamTitulo > minTitulo) tamTitulo = Math.max(minTitulo, tamTitulo - 2);
    medicion = medir(tamCuerpo, tamTitulo, hueco);
  }

  if (medicion.alto > disponible || medicion.excedePalabra) {
    return [{
      field: 'body',
      message: datos.doble
        ? `El texto de la lámina ${pagina + 1} no cabe al tamaño mínimo legible. Acorta el contenido antes de descargar.`
        : 'El comunicado no cabe al tamaño mínimo legible. Activa la segunda lámina (01 | 02) o acorta el texto antes de descargar.',
    }];
  }

  let y = inicio + Math.min(historia ? 44 : 26, Math.max(0, (disponible - medicion.alto) * 0.25));
  if (medicion.antetitulo) {
    y = pintarBloque(ctx, medicion.antetitulo, 80, y) + Math.round(hueco * 0.6);
  }
  if (medicion.titulo) {
    y = pintarBloque(ctx, medicion.titulo, 80, y);
  }
  if (medicion.antetitulo || medicion.titulo) {
    y += hueco;
    divisorIdentidad(ctx, p, y + 6, 140);
    y += 12 + hueco;
  }
  if (medicion.cuerpo) {
    y = pintarBloque(ctx, medicion.cuerpo, 80, y);
  }
  if (medicion.cierre) {
    y += medicion.cuerpo ? Math.round(hueco * 1.15) : 0;
    pintarBloque(ctx, medicion.cierre, 80, y);
  }

  return [];
}

export function dibujarComunicado(...argumentos: Parameters<typeof componerComunicado>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerComunicado(...argumentos));
}
