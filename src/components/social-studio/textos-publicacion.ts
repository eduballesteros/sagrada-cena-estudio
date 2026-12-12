import { accesoCultural } from './acto-cultural';
import { SEDE_CANONICA, visibleFields } from './model';
import type { Composition } from './render';

export type LaminaPublicacion = { pieza: Composition; foto?: boolean; fecha?: string };

/** Solo transcribe datos del formulario; no interpreta fechas ni describe imágenes. */
export function datosPublicacion({ pieza: c }: LaminaPublicacion): string[] {
  const t = c.text;
  if (c.actoCultural) {
    const d = c.actoCultural.datos;
    return [d.ciclo, d.titulo, d.interpretes, d.director, d.fechaTexto, d.hora, d.lugar, accesoCultural(d), d.beneficio, ...d.puntosVenta.map(p => [p.titulo, p.detalle].filter(Boolean).join(': ')), d.filaCero && `${d.filaCeroEtiqueta}: ${d.filaCero}`, d.programa, ...d.colaboradores.map(l => l.etiqueta)].filter(v => v.trim());
  }
  if (c.carruselEditorial) {
    const l = c.carruselEditorial.lamina;
    return [
      l.antetitulo,
      l.titulo,
      l.subtitulo,
      ...l.hitos.filter(h => h.etiqueta.trim() || h.descripcion.trim()).map(h => [h.etiqueta.trim(), h.descripcion.trim()].filter(Boolean).join(': ')),
      l.cuerpo,
      l.cta,
    ].filter(v => v.trim());
  }
  if (c.comunicado) {
    const { datos, pagina } = c.comunicado;
    const segunda = datos.doble && pagina === 1;
    return [
      datos.antetitulo,
      datos.titulo,
      segunda ? datos.cuerpo2 : datos.cuerpo1,
      !datos.doble || segunda ? datos.cierre : '',
    ].filter(v => v.trim());
  }
  if (c.itinerario) {
    const it = c.itinerario;
    return [
      it.antetitulo,
      it.titulo,
      it.subtitulo,
      ...it.puntos.filter(p => p.hora.trim() || p.lugar.trim()).map(p => [p.hora.trim(), p.lugar.trim()].filter(Boolean).join(' · ')),
      it.nota,
    ].filter(v => v.trim());
  }
  if (c.necrologica) {
    const n = c.necrologica;
    return [n.antetitulo, n.nombre, n.texto, n.misa, n.jaculatoria].filter(v => v.trim());
  }
  if (c.agendaCulto) return [[t.details, t.eyebrow].filter(Boolean).join(' '), t.title, ...c.agendaCulto.tramos.map(tramo => [tramo.hora, tramo.descripcion, tramo.nota].filter(Boolean).join('\n')), t.reference].filter(Boolean);
  if (c.evento) {
    const e = c.evento, portada = !e.carrusel || !c.paginaEvento, programa = !e.carrusel || !!c.paginaEvento;
    return [e.antetitulo, e.titulo, ...(portada ? [e.lema, e.fechaTexto, e.hora, e.lugar,
      ...(e.modalidad === 'entrada' ? [e.precio && `Precio: ${e.precio}`, e.venta && `Punto de venta: ${e.venta}`]
        : e.precios.filter(fila => fila.con.trim() || fila.sin.trim()).map(fila => [fila.grupo, fila.con && `Con autobús: ${fila.con}`, fila.sin && `Sin autobús: ${fila.sin}`].filter(Boolean).join(' | ')))] : []),
      ...(programa ? [e.salida && `Salida: ${e.salida}`, e.vuelta && `Vuelta: ${e.vuelta}`, e.pago && `Pago: ${e.pago}`, e.limiteTexto, e.nota] : []), e.estado ? e.sello : ''].filter(valor => valor.trim());
  }
  if (c.cultoCarrusel?.pagina === 1 && c.programaCulto) return [t.eyebrow, t.title, ...c.programaCulto.dias.map(dia => [dia.dia, dia.actos].filter(Boolean).join('\n')), c.programaCulto.lema].filter(Boolean);
  const campos = c.cultoTitular ? ['eyebrow', 'title', 'body', 'details', 'openingHours', 'rows', 'reference'] as const
    : c.campana ? ['eyebrow', 'title', 'number', 'details', 'openingHours', 'body', 'reference'] as const
      : c.externo ? ['eyebrow', 'title', 'details', 'openingHours', 'body', 'reference', 'rows', 'cta'] as const
      : c.domingo ? ['eyebrow', 'title', ...(!c.domingo.doble || c.domingo.pagina === 0 ? ['body', 'reference'] as const : []), ...(!c.domingo.doble || c.domingo.pagina === 1 ? ['rows', 'cta'] as const : [])] as const
        : c.cronica ? c.cronica.pagina ? [] : ['title', 'details'] as const : visibleFields(c.template, c.variant);
  const valores = campos.filter(campo => c.campana || campo !== 'number').map(campo => t[campo]);
  if (c.template === 'M07' && t.secciones) return [t.title, t.details, ...t.secciones.filter(item => item.texto.trim()).map(item => [item.titulo, item.texto].filter(Boolean).join('\n'))].filter(Boolean);
  return valores.filter(valor => valor.trim());
}

export function generarPublicacion(laminas: LaminaPublicacion[]) {
  const datos = laminas.flatMap(lamina => [...datosPublicacion(lamina), ...(lamina.fecha ? [lamina.fecha] : [])]);
  const creditos = laminas.filter(lamina => lamina.foto && lamina.pieza.credit.trim()).map(lamina => `Foto: ${lamina.pieza.credit.trim()}`);
  return {
    pie: [...new Set([...datos, `Sagrada Cena · ${SEDE_CANONICA}`, ...creditos, '@sagradacenadesevilla'])].join('\n\n'),
    alternativos: laminas.map((lamina, indice) => [`Sagrada Cena. Lámina ${indice + 1} de ${laminas.length}.`, ...datosPublicacion(lamina), ...(lamina.foto ? ['[Describe brevemente la fotografía]', ...(lamina.pieza.credit.trim() ? [`Foto: ${lamina.pieza.credit.trim()}`] : [])] : [])].join('\n')),
  };
}
