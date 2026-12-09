import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, pintarIdentidad, resolverTema, type TextoIdentidad } from './identidad';
import { geometriaPie, nombreDescarga, safeArea, type Format, type Problem } from './model';
import { rectanguloNitido } from './remuestreo';
import type { Composition, Fonts, Palette } from './render';

export type NecrologicaDatos = {
  antetitulo: string;
  nombre: string;
  texto: string;
  misa: string;
  jaculatoria: string;
};

export const antetitulosNecrologica = [
  'Rogad a Dios por el alma de',
  'In memoriam',
] as const;

export const textoSugeridoNecrologica = 'La Hermandad de la Sagrada Cena se une en oración por su eterno descanso.';
export const jaculatoriaSugeridaNecrologica = 'Descanse en paz · R.I.P.';

export function necrologicaInicial(): NecrologicaDatos {
  return {
    antetitulo: '',
    nombre: '',
    texto: '',
    misa: '',
    jaculatoria: '',
  };
}

/** Solo para la miniatura de galería en inicio; nunca inicializa el editor. */
export const muestraNecrologica: NecrologicaDatos = {
  antetitulo: 'Rogad a Dios por el alma de',
  nombre: 'N. H. D. Nombre y Apellidos',
  texto: 'La Hermandad de la Sagrada Cena se une en oración por su eterno descanso.',
  misa: '',
  jaculatoria: 'Descanse en paz · R.I.P.',
};

export function nombreNecrologica(fecha: string, formato: Format): string {
  return nombreDescarga('necrologica', formato, fecha);
}

/** Cruz lineal geométrica en oro, discreta y solemne, centrada en x = 540. */
function dibujarCruzSobria(ctx: CanvasRenderingContext2D, color: string, y: number, historia: boolean): number {
  const alto = historia ? 64 : 56;
  const ancho = historia ? 42 : 36;
  const grosor = 2;
  const cruceY = y + Math.round(alto * 0.34);
  ctx.save();
  ctx.fillStyle = color;
  rectanguloNitido(ctx, 540 - grosor / 2, y, grosor, alto);
  rectanguloNitido(ctx, 540 - ancho / 2, cruceY - grosor / 2, ancho, grosor);
  ctx.restore();
  return alto;
}

function componerNecrologica(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts): Problem[] {
  const datos = pieza.necrologica!;
  const roles = resolverTema(p, pieza.tema ?? 'oscuro');
  const segura = safeArea(pieza.format);
  const historia = pieza.format === '9-16';
  const { contentEnd } = geometriaPie(pieza.format);
  const inicio = segura.top + (historia ? 110 : 88);
  const fin = contentEnd - 24;
  const disponible = fin - inicio;
  const altoCruz = historia ? 64 : 56;

  const definiciones: (TextoIdentidad & { campo: keyof NecrologicaDatos })[] = [
    { campo: 'antetitulo' as const, valor: datos.antetitulo, familia: fuentes.editorial, tamano: historia ? 38 : 34, minimo: 26, cursiva: true, color: roles.acento },
    { campo: 'nombre' as const, valor: datos.nombre.toLocaleUpperCase('es'), familia: fuentes.display, tamano: historia ? 70 : 62, minimo: 36, color: roles.titulo },
    { campo: 'texto' as const, valor: datos.texto, familia: fuentes.text, tamano: historia ? 36 : 32, minimo: 24, color: roles.texto },
    { campo: 'misa' as const, valor: datos.misa, familia: fuentes.text, tamano: historia ? 32 : 28, minimo: 22, peso: '700', color: roles.acento },
    { campo: 'jaculatoria' as const, valor: datos.jaculatoria, familia: fuentes.editorial, tamano: historia ? 36 : 32, minimo: 24, cursiva: true, color: roles.secundario },
  ].filter(item => item.valor.trim());

  let reduccion = 0;
  let espacio = historia ? 40 : 30;
  const tieneDivisor = definiciones.some(d => d.campo === 'nombre') && definiciones.some(d => d.campo === 'texto' || d.campo === 'misa' || d.campo === 'jaculatoria');

  const medir = () => definiciones.map(item => ({ campo: item.campo, bloque: medirIdentidad(ctx, item, 880, reduccion) }));
  let bloques = medir();
  const altura = () =>
    altoCruz +
    (bloques.length ? espacio : 0) +
    bloques.reduce((suma, item) => suma + item.bloque.alto, 0) +
    Math.max(0, bloques.length - 1) * espacio +
    (tieneDivisor ? 34 : 0);

  while (espacio > 18 && altura() > disponible) espacio -= 2;
  while (reduccion < 30 && (altura() > disponible || bloques.some(item => item.bloque.excede))) {
    reduccion += 1;
    bloques = medir();
  }

  if (altura() > disponible || bloques.some(item => item.bloque.excede)) {
    return [{
      field: 'body',
      message: 'El texto de la necrológica no cabe al tamaño mínimo legible. Acorta el texto de recuerdo o los datos de la misa antes de descargar.',
    }];
  }

  let y = inicio + (disponible - altura()) / 2;
  dibujarCruzSobria(ctx, p.gold, y, historia);
  y += altoCruz + (bloques.length ? espacio : 0);

  for (const { campo, bloque } of bloques) {
    pintarIdentidad(ctx, bloque, 100, y, 880, true);
    y += bloque.alto + espacio;
    if (campo === 'nombre' && tieneDivisor) {
      divisorIdentidad(ctx, p, y - espacio / 2 + 4, 540);
      y += 34;
    }
  }

  return [];
}

export function dibujarNecrologica(...argumentos: Parameters<typeof componerNecrologica>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerNecrologica(...argumentos));
}
