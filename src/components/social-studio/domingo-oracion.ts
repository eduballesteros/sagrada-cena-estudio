import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { divisorIdentidad, medirIdentidad, pintarIdentidad, resolverTema, type TextoIdentidad } from './identidad';
import { emptyText, geometriaPie, safeArea, type Format, type Problem } from './model';
import type { Composition, Fonts, Palette } from './render';

export const tiemposLiturgicos = ['Adviento', 'Navidad', 'Cuaresma', 'Pascua', 'Tiempo Ordinario'];
// La ficha solo concreta el título y la referencia: no se inventan una cita ni una oración aprobadas.
export const textoDomingo = { ...emptyText, eyebrow: 'Adviento', title: 'Primer Domingo de Adviento', reference: 'Jeremías 33, 14' };
export const camposDomingo = { eyebrow: 'Tiempo litúrgico', title: 'Domingo o fiesta', body: 'Cita bíblica', reference: 'Referencia bíblica', rows: 'Oración', cta: 'Cierre opcional' } as const;
export function nombreDomingo(fecha: string, formato: Format, pagina: number, doble: boolean) {
  return `${fecha}_Domingo-oracion_${doble ? String(pagina + 1).padStart(2, '0') + (pagina ? '-oracion' : '-cita') + (formato === '9-16' ? '-historia' : '') : formato === '4-5' ? '01-publicacion' : '02-historia'}.png`;
}

/** Medición y dibujo comunes: palabras completas y ningún fragmento exportable si hay exceso. */
function componerDomingo(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts): Problem[] {
  const roles = resolverTema(p, pieza.tema ?? 'oscuro'), segura = safeArea(pieza.format);
  const historia = pieza.format === '9-16';
  const inicio = segura.top + (historia ? 130 : 100), fin = geometriaPie(pieza.format).bottom - (historia ? 240 : 220);
  const { pagina, doble } = pieza.domingo!;
  const t = pieza.text;
  const definiciones: (TextoIdentidad & { campo: keyof typeof camposDomingo })[] = [
    { campo: 'eyebrow' as const, valor: t.eyebrow.toLocaleUpperCase('es'), familia: fuentes.text, tamano: 26, minimo: 22, peso: '700', tracking: 3, color: roles.acento },
    { campo: 'title' as const, valor: t.title, familia: fuentes.display, tamano: historia ? 72 : 64, minimo: 40, color: roles.titulo },
    ...(!doble || pagina === 0 ? [
      { campo: 'body' as const, valor: t.body, familia: fuentes.editorial, tamano: historia ? 60 : 54, minimo: 36, cursiva: true, color: roles.texto },
      { campo: 'reference' as const, valor: t.reference, familia: fuentes.text, tamano: 28, minimo: 24, peso: '700', color: roles.acento },
    ] : []),
    ...(!doble || pagina === 1 ? [
      { campo: 'rows' as const, valor: t.rows, familia: fuentes.text, tamano: historia ? 38 : 34, minimo: 28, color: roles.texto },
      { campo: 'cta' as const, valor: t.cta, familia: fuentes.editorial, tamano: 34, minimo: 28, cursiva: true, color: roles.texto },
    ] : []),
  ].filter(item => item.valor.trim());
  let reduccion = 0, espacio = historia ? 40 : 30;
  const medir = () => definiciones.map(item => ({ campo: item.campo, bloque: medirIdentidad(ctx, item, 900, reduccion) }));
  let bloques = medir();
  const altura = () => bloques.reduce((suma, item) => suma + item.bloque.alto, 0) + Math.max(0, bloques.length - 1) * espacio + 36;
  while (espacio > 18 && altura() > fin - inicio) espacio--;
  while (reduccion < 32 && (altura() > fin - inicio || bloques.some(item => item.bloque.excede))) { reduccion++; bloques = medir(); }
  if (altura() > fin - inicio || bloques.some(item => item.bloque.excede)) return [{ field: 'rows', message: doble ? 'El texto no cabe al mínimo legible. Acorta la cita, el título o la oración antes de descargar.' : 'El texto no cabe al mínimo legible. Activa las dos láminas (cita y oración) o acorta el texto; la descarga está bloqueada.' }];
  let y = inicio + (fin - inicio - altura()) / 2;
  for (const { campo, bloque } of bloques) {
    pintarIdentidad(ctx, bloque, 90, y, 900, true); y += bloque.alto + espacio;
    if (campo === 'title') { divisorIdentidad(ctx, p, y + 8); y += 36; }
  }
  return [];
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarDomingo(...argumentos: Parameters<typeof componerDomingo>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerDomingo(...argumentos));
}
