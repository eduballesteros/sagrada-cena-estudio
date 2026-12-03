import type { FieldId, Problem } from './model';
import type { Composition, Fonts, Palette } from './render';

/** Contenido guiado de M01; fotografía y firma pertenecen al motor común. */
export function dibujarCulto(ctx: CanvasRenderingContext2D, pieza: Composition, paleta: Palette, fuentes: Fonts, fin: number): Problem[] {
  const avisos: Problem[] = [];
  const historia = pieza.format === '9-16';
  const inicio = historia ? 810 : 570;
  const ancho = 900;
  const especificaciones: { campo: FieldId; tamano: number; minimo: number; filas: number; familia: string; cursiva?: boolean; oro?: boolean }[] = [
    { campo: 'eyebrow', tamano: historia ? 58 : 52, minimo: 36, filas: 2, familia: fuentes.editorial, cursiva: true },
    { campo: 'title', tamano: historia ? 74 : 68, minimo: 40, filas: 3, familia: fuentes.display },
    { campo: 'body', tamano: historia ? 44 : 38, minimo: 32, filas: 2, familia: fuentes.editorial, cursiva: true },
    { campo: 'details', tamano: historia ? 46 : 40, minimo: 32, filas: 2, familia: fuentes.text, oro: true },
    { campo: 'openingHours', tamano: historia ? 50 : 44, minimo: 34, filas: 1, familia: fuentes.text, oro: true },
    { campo: 'rows', tamano: historia ? 38 : 34, minimo: 28, filas: 8, familia: fuentes.text },
    { campo: 'reference', tamano: historia ? 44 : 38, minimo: 32, filas: 2, familia: fuentes.editorial, cursiva: true },
  ];
  function medir(reduccion: number) {
    return especificaciones.filter(item => pieza.text[item.campo].trim()).map(item => {
      const valor = item.campo === 'title' ? pieza.text[item.campo].trim().toLocaleUpperCase('es') : pieza.text[item.campo].trim();
      let tamano = Math.max(item.minimo, item.tamano - reduccion);
      function filas() {
        ctx.font = `${item.cursiva ? 'italic ' : ''}400 ${tamano}px ${item.familia}`;
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        return valor.split('\n').flatMap(parrafo => {
          const resultado: string[] = []; let fila = '';
          for (const palabra of parrafo.trim().split(/\s+/)) {
            if (!palabra) continue;
            const siguiente = fila ? `${fila} ${palabra}` : palabra;
            if (fila && ctx.measureText(siguiente).width > ancho) { resultado.push(fila); fila = palabra; }
            else fila = siguiente;
          }
          if (fila) resultado.push(fila);
          return resultado;
        }).map(fila => ({ fila, medida: ctx.measureText(fila) }));
      }
      let renglones = filas();
      const excede = () => renglones.length > item.filas || renglones.some(({ medida }) => Math.max(medida.width, medida.actualBoundingBoxLeft + medida.actualBoundingBoxRight) > ancho);
      while (tamano > item.minimo && excede()) { tamano--; renglones = filas(); }
      const alto = renglones.reduce((total, { medida }, indice) => total + (indice ? tamano * 1.16 : 0) + (indice === renglones.length - 1 ? medida.actualBoundingBoxDescent : 0), renglones[0]?.medida.actualBoundingBoxAscent ?? 0);
      return { ...item, tamano, renglones, alto, excede: excede() };
    });
  }
  let reduccion = 0, separacion = 22, bloques = medir(0);
  const alto = () => bloques.reduce((total, item) => total + item.alto, 0) + Math.max(0, bloques.length - 1) * separacion;
  while (separacion > 14 && alto() > fin - inicio) separacion--;
  while (reduccion < 40 && alto() > fin - inicio) bloques = medir(++reduccion);
  for (const item of bloques) if (item.excede) avisos.push({ field: item.campo, message: 'El texto del culto no cabe al tamaño mínimo. Acórtalo; se conservan las palabras completas y se bloquea la descarga.' });
  if (alto() > fin - inicio) avisos.push({ field: 'title', message: 'Los datos del culto exceden la zona segura. Acorta los textos antes de descargar.' });
  if (avisos.length) return avisos;
  let y = inicio + (fin - inicio - alto()) / 2;
  for (const item of bloques) {
    ctx.font = `${item.cursiva ? 'italic ' : ''}400 ${item.tamano}px ${item.familia}`;
    ctx.fillStyle = item.oro || item.campo === 'title' ? paleta.burgundy : paleta.ink;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const ascenso = item.renglones[0]?.medida.actualBoundingBoxAscent ?? 0;
    item.renglones.forEach(({ fila, medida }, indice) => ctx.fillText(fila, 90 + Math.max(0, medida.actualBoundingBoxLeft), y + ascenso + indice * item.tamano * 1.16));
    y += item.alto + separacion;
  }
  return avisos;
}
