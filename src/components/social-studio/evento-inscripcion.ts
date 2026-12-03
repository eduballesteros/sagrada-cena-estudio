import { safeArea, type Format, type Problem } from './model';
import { fechaConvocatoria } from './modelos';
import type { Assets, Composition, Fonts, Palette } from './render';

export type PrecioEvento = { id: string; grupo: string; con: string; sin: string };
export type Evento = {
  modalidad: 'inscripcion' | 'entrada'; lema: string; hora: string; precio: string; venta: string;
  antetitulo: string; titulo: string; fecha: string; fechaTexto: string; lugar: string;
  precios: PrecioEvento[]; salida: string; vuelta: string; pago: string;
  limite: string; limiteTexto: string; nota: string; estado: string; sello: string; carrusel: boolean;
};
export const limiteEvento = (fecha: string) => fecha ? 'Hasta el ' + fechaConvocatoria(fecha).toLocaleLowerCase('es') : '';
export function eventoInicial(fecha = ''): Evento {
  return { modalidad: 'inscripcion', lema: '', hora: '', precio: '', venta: '', antetitulo: '', titulo: 'Evento con inscripción', fecha, fechaTexto: fechaConvocatoria(fecha), lugar: '',
    precios: [{ id: 'grupo-1', grupo: 'Hermanos', con: '', sin: '' }], salida: '', vuelta: '', pago: '',
    limite: '', limiteTexto: '', nota: '', estado: '', sello: '', carrusel: false };
}
export function nombreEvento(evento: Evento, formato: Format, pagina: number) {
  const parte = evento.carrusel ? pagina === 0 ? '01-evento' : '02-inscripcion' : formato;
  return `${evento.fecha || 'sin-fecha'}_Evento-inscripcion_${parte}${evento.carrusel && formato !== '4-5' ? '_' + formato : ''}.png`;
}

/** Composición guiada clara; el motor común conserva la firma y la paginación. */
export function dibujarEvento(ctx: CanvasRenderingContext2D, pieza: Composition, recursos: Assets, paleta: Palette, fuentes: Fonts, fin: number): Problem[] {
  const e = pieza.evento!;
  const historia = pieza.format === '9-16';
  const entrada = e.modalidad === 'entrada';
  const segura = safeArea(pieza.format);
  const portada = !e.carrusel || !pieza.paginaEvento;
  const inscripcion = !e.carrusel || !!pieza.paginaEvento;
  const foto = portada && recursos.photo;
  const altoFoto = foto ? entrada ? historia ? 520 : 430 : historia ? 288 : 230 : 0;
  if (foto) {
    const escala = Math.max(1080 / foto.naturalWidth, altoFoto / foto.naturalHeight) * pieza.zoom;
    const ancho = foto.naturalWidth * escala, alto = foto.naturalHeight * escala;
    ctx.save(); ctx.beginPath(); ctx.rect(0, segura.top, 1080, altoFoto); ctx.clip();
    ctx.drawImage(foto, (1080 - ancho) / 2, segura.top + (altoFoto - alto) * pieza.positionY / 100, ancho, alto); ctx.restore();
  }
  // Reserva permanente: aplicar un sello nunca desplaza ni tapa el contenido.
  const inicio = segura.top + altoFoto + (foto ? 18 : 0);
  const finDatos = fin - 92;
  type Celda = { filas: string[]; x: number; ancho: number; tamano: number; familia: string; peso: string; color: string };
  type Bloque = { celdas: Celda[]; alto: number; fondo?: boolean; filete?: boolean };
  function componer(reduccion: number) {
    const bloques: Bloque[] = [];
    let excede = false;
    function celda(valor: string, x: number, ancho: number, tamano: number, familia = fuentes.text, peso = '400', color = paleta.ink): Celda {
      ctx.font = `${peso} ${tamano}px ${familia}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      const filas = valor.trim() ? valor.trim().split('\n').flatMap(parrafo => {
        const resultado: string[] = []; let fila = '';
        for (const palabra of parrafo.trim().split(/\s+/)) {
          if (!palabra) continue;
          const medida = ctx.measureText(palabra);
          if (Math.max(medida.width, medida.actualBoundingBoxLeft + medida.actualBoundingBoxRight) > ancho - 8) excede = true;
          const siguiente = fila ? fila + ' ' + palabra : palabra;
          if (fila && ctx.measureText(siguiente).width > ancho - 8) { resultado.push(fila); fila = palabra; } else fila = siguiente;
        }
        if (fila) resultado.push(fila);
        return resultado;
      }) : [];
      return { filas, x, ancho, tamano, familia, peso, color };
    }
    const cuerpo = Math.max(historia ? 32 : 28, (historia ? 40 : 34) - reduccion);
    const hueco = Math.max(historia ? 14 : 10, (historia ? 24 : 18) - reduccion);
    function bloque(valor: string, tamano = cuerpo, familia = fuentes.text, peso = '400', color = paleta.ink) {
      if (!valor.trim()) return;
      const item = celda(valor, 84, 912, tamano, familia, peso, color);
      bloques.push({ celdas: [item], alto: item.filas.length * tamano * 1.18 + hueco });
    }
    if (portada) bloque(e.antetitulo, cuerpo, fuentes.text, '700', paleta.burgundy);
    bloque(e.titulo.toLocaleUpperCase('es'), Math.max(historia ? 44 : 40, (historia ? portada ? 72 : 58 : portada ? 58 : 46) - reduccion), fuentes.display, '400', paleta.burgundy);
    if (portada) {
      if (entrada) bloque(e.lema, cuerpo + 4, fuentes.editorial, 'italic 400', paleta.ink);
      bloque(e.fechaTexto, cuerpo, fuentes.text, '700', paleta.burgundy);
      if (entrada) bloque(e.hora, cuerpo, fuentes.text, '700', paleta.burgundy);
      bloque(e.lugar);
      if (entrada && e.precio.trim()) bloque('Entrada · ' + e.precio, cuerpo, fuentes.text, '700', paleta.burgundy);
      const filas = e.precios.filter(fila => fila.grupo.trim() || fila.con.trim() || fila.sin.trim());
      const con = filas.some(fila => fila.con.trim()), sin = filas.some(fila => fila.sin.trim());
      if (!entrada && filas.length) {
        const columnas = [{ clave: 'grupo' as const, etiqueta: 'Grupo', x: 84, ancho: con && sin ? 404 : 564 },
          ...(con ? [{ clave: 'con' as const, etiqueta: 'Con autobús', x: sin ? 500 : 660, ancho: sin ? 240 : 336 }] : []),
          ...(sin ? [{ clave: 'sin' as const, etiqueta: 'Sin autobús', x: con ? 756 : 660, ancho: con ? 240 : 336 }] : [])];
        const tabla = (fila: PrecioEvento | null, indice: number) => {
          const celdas = columnas.map(col => celda(fila ? fila[col.clave] : col.etiqueta, col.x, col.ancho, cuerpo, fuentes.text, fila ? '400' : '700'));
          bloques.push({ celdas, alto: Math.max(...celdas.map(item => item.filas.length), 1) * cuerpo * 1.18 + 20, fondo: indice % 2 === 0, filete: true });
        };
        tabla(null, 0); filas.forEach((fila, i) => tabla(fila, i + 1));
      }
    }
    if (inscripcion) {
      if (entrada && e.venta.trim()) bloque('Venta de entradas · ' + e.venta);
      if (!entrada && e.salida.trim()) bloque('Salida · ' + e.salida);
      if (!entrada && e.vuelta.trim()) bloque('Vuelta · ' + e.vuelta);
      if (!entrada && e.pago.trim()) bloque('Pago · ' + e.pago);
      bloque(e.limiteTexto, cuerpo, fuentes.text, '700', paleta.burgundy);
      bloque(e.nota);
    }
    return { bloques, excede, alto: bloques.reduce((total, item) => total + item.alto, 0) };
  }
  let reduccion = 0, plano = componer(0);
  while (reduccion < (historia ? 28 : 18) && (plano.excede || plano.alto > finDatos - inicio)) plano = componer(++reduccion);
  const avisos: Problem[] = [];
  if (plano.excede || plano.alto > finDatos - inicio) avisos.push({ field: 'body', message: e.carrusel ? 'Esta lámina no cabe al tamaño mínimo. Acorta los datos antes de descargar.' : 'El evento no cabe en una lámina al tamaño mínimo. Activa Carrusel de dos láminas o acorta los datos. Descarga bloqueada.' });
  else {
    let y = inicio + (finDatos - inicio - plano.alto) / 2;
    for (const bloque of plano.bloques) {
      if (bloque.fondo) { ctx.fillStyle = paleta.wash; ctx.fillRect(80, y, 920, bloque.alto); }
      if (bloque.filete) { ctx.fillStyle = paleta.gold; ctx.fillRect(80, y, 920, 1); }
      for (const celda of bloque.celdas) {
        ctx.font = `${celda.peso} ${celda.tamano}px ${celda.familia}`; ctx.fillStyle = celda.color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        celda.filas.forEach((fila, i) => {
          const medida = ctx.measureText(fila);
          ctx.fillText(fila, celda.x + Math.max(0, medida.actualBoundingBoxLeft), y + (bloque.filete ? 10 : 0) + celda.tamano + i * celda.tamano * 1.18);
        });
      }
      y += bloque.alto;
    }
  }
  if (e.estado && e.sello.trim()) {
    const valor = e.sello.trim().toLocaleUpperCase('es');
    let tamano = 36;
    ctx.font = `700 ${tamano}px ${fuentes.text}`;
    while (tamano > 28 && ctx.measureText(valor).width > 860) ctx.font = `700 ${--tamano}px ${fuentes.text}`;
    if (ctx.measureText(valor).width > 860 || /\n/.test(valor)) avisos.push({ field: 'body', message: 'El sello no cabe. Acorta su texto antes de descargar.' });
    else {
      ctx.fillStyle = paleta['burgundy-band']; ctx.fillRect(80, fin - 72, 920, 64);
      ctx.strokeStyle = paleta.gold; ctx.lineWidth = 1; ctx.strokeRect(80.5, fin - 71.5, 919, 63);
      ctx.fillStyle = paleta.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(valor, 540, fin - 40);
    }
  }
  return avisos;
}
