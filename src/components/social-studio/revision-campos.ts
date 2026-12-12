import { fields, visibleFields, type TemplateId } from './model';

export type RutaRevision = (string | number)[];
export type CampoRevision = { ruta: RutaRevision; texto: string; etiqueta: string; lamina: string };
export type RevisionFicha = {
  campos: CampoRevision[];
  aplicar: (campo: CampoRevision, texto: string) => void;
  elegir: (campo: CampoRevision) => void;
};
const etiquetas: Record<string, string> = {
  ...Object.fromEntries(Object.entries(fields).map(([id, campo]) => [id, campo.label])),
  ciclo: 'Ciclo', interpretes: 'Intérpretes', director: 'Director', programa: 'Programa', beneficio: 'Fin benéfico', donativo: 'Donativo', donativoEtiqueta: 'Etiqueta del donativo', filaCero: 'Fila cero', filaCeroEtiqueta: 'Etiqueta de Fila cero', detalle: 'Detalle de venta',
  titulo: 'Título', antetitulo: 'Antetítulo', subtitulo: 'Subtítulo', cuerpo: 'Cuerpo',
  cuerpo1: 'Texto de la primera lámina', cuerpo2: 'Texto de la segunda lámina', cierre: 'Cierre',
  nombre: 'Nombre', texto: 'Texto', misa: 'Misa funeral', jaculatoria: 'Jaculatoria',
  nota: 'Nota', credito: 'Crédito fotográfico', credit: 'Crédito fotográfico',
  fechaTexto: 'Fecha (texto)', hora: 'Hora', lugar: 'Lugar', descripcion: 'Descripción',
  etiqueta: 'Etiqueta', cta: 'Llamada', dia: 'Día', actos: 'Actos', lema: 'Lema',
  precio: 'Precio', venta: 'Venta', salida: 'Salida', vuelta: 'Vuelta', pago: 'Pago',
  limiteTexto: 'Límite', sello: 'Sello', grupo: 'Grupo', con: 'Con autobús', sin: 'Sin autobús',
  etiquetaPrecio: 'Etiqueta de precio', etiquetaVenta: 'Etiqueta de venta', distintivo: 'Distintivo',
};
const contenedores = new Set(['texto', 'text', 'evento', 'programaCulto', 'dias', 'precios', 'puntos', 'tramos', 'hitos', 'secciones', 'seccionesDias', 'datosActoCultural', 'puntosVenta', 'colaboradores']);

/** Lista positiva de texto editorial; nunca inspecciona fotos, ajustes, rutas o identificadores. */
export function camposRevision(modelo: string, datos: Record<string, unknown>): CampoRevision[] {
  const salida: CampoRevision[] = [];
  function recorrer(valor: unknown, ruta: RutaRevision, lamina: string, permitidos?: string[]) {
    const clave = String(ruta.at(-1));
    if (typeof valor === 'string') {
      const esOracion = modelo === 'domingo-oracion' && datos.doble && ['rows', 'cta'].includes(clave);
      const evento = datos.evento as { carrusel?: boolean } | undefined;
      const esProgramaEvento = ruta[0] === 'evento' && evento?.carrusel && ['salida', 'vuelta', 'pago', 'limiteTexto', 'nota'].includes(clave);
      const elementos = ruta.filter((parte, i) => typeof parte === 'number' && !(i === 1 && ['laminas', 'laminasLibres', 'weeklyTexts', 'seriesTexts', 'fotos'].includes(String(ruta[0]))));
      const detalle = elementos.length ? ' · elemento ' + elementos.map(i => Number(i) + 1).join(', ') : '';
      if (etiquetas[clave] || typeof ruta.at(-1) === 'number') salida.push({ ruta, texto: valor, etiqueta: (etiquetas[clave] ?? (ruta[0] === 'dayHeaders' ? 'Cabecera de día' : 'Texto')) + detalle, lamina: esOracion || esProgramaEvento ? 'Lámina 2' : lamina });
      return;
    }
    if (Array.isArray(valor)) {
      valor.forEach((v, i) => recorrer(v, [...ruta, i], lamina));
    } else if (valor && typeof valor === 'object') {
      const objeto = valor as Record<string, unknown>;
      for (const [k, v] of Object.entries(valor)) {
        // Las secciones sustituyen a los textos antiguos, conservados solo por compatibilidad.
        if (objeto.secciones && ['eyebrow', 'openingHours', 'body', 'reference', 'cta', 'rows'].includes(k)) continue;
        if (objeto.seccionesDias && k === 'rows') continue;
        if (permitidos && !permitidos.includes(k)) continue;
        if (ruta[0] === 'evento') {
          if (objeto.modalidad === 'entrada' && k === 'precios') continue;
          if (objeto.modalidad === 'inscripcion' && ['precio', 'venta', 'etiquetaPrecio', 'etiquetaVenta'].includes(k)) continue;
          if (k === 'sello' && !objeto.estado) continue;
        }
        if (etiquetas[k] || contenedores.has(k)) recorrer(v, [...ruta, k], lamina);
      }
    }
  }
  if (modelo === 'libre' && Array.isArray(datos.laminasLibres)) {
    datos.laminasLibres.forEach((l, i) => {
      const d = l as { template: TemplateId; variant: number; text: unknown; credit: string };
      recorrer(d.text, ['laminasLibres', i, 'text'], `Lámina ${i + 1}`, visibleFields(d.template, d.variant));
      recorrer(d.credit, ['laminasLibres', i, 'credit'], `Lámina ${i + 1}`);
    });
    return salida;
  }
  if (modelo === 'carrusel-editorial' && Array.isArray(datos.laminas)) {
    datos.laminas.forEach((l, i) => {
      const tipo = (l as { tipo: string }).tipo;
      const comunes = ['antetitulo', 'titulo', 'credito'];
      const propios = ({ portada: ['subtitulo'], cronologia: ['hitos'], 'foto-relato': ['cuerpo'], cierre: ['cuerpo', 'cta'] } as Record<string, string[]>)[tipo] ?? ['hitos', 'subtitulo', 'cuerpo', 'cta'];
      recorrer(l, ['laminas', i], `Lámina ${i + 1}`, [...comunes, ...propios]);
    });
    return salida;
  }
  if (modelo === 'agenda-semanal' && Array.isArray(datos.weeklyTexts)) {
    const raiz = datos.seriesView ? 'seriesTexts' : 'weeklyTexts';
    (datos[raiz] as unknown[] ?? []).forEach((t, i) => recorrer(t, [raiz, i], `Lámina ${i + 1}`, datos.seriesView ? ['title', 'details', 'secciones'] : [...visibleFields('M02', i === 0 ? 0 : 2), 'seccionesDias']));
    if (!datos.seriesView) recorrer(datos.dayHeaders, ['dayHeaders'], 'Lámina 2');
    return salida;
  }
  for (const [k, v] of Object.entries(datos)) {
    if (k === 'text' || k === 'texto' && typeof v === 'object' || contenedores.has(k) || etiquetas[k]) {
      if (k === 'cuerpo2' && !datos.doble) continue;
      const lamina = k === 'cuerpo2' || k === 'cierre' && datos.doble || k === 'programaCulto' ? 'Lámina 2' : 'Lámina 1';
      const permitidos = k === 'text' && modelo === 'convocatoria' ? visibleFields('M08', 0)
        : (k === 'text' || k === 'texto') && modelo === 'agenda-diaria' ? ['title', 'details', 'secciones'] : undefined;
      recorrer(v, [k], lamina, permitidos);
    }
    if (k === 'fotos' && Array.isArray(v)) v.forEach((foto, i) => recorrer((foto as { credito: string }).credito, ['fotos', i, 'credito'], `Lámina ${i + 1}`));
  }
  return salida;
}

/** Copia solo la rama del campo elegido y conserva recursos y demás datos. */
export function sustituirTextoRevision<T>(datos: T, ruta: RutaRevision, texto: string): T {
  if (!ruta.length) return texto as T;
  const [clave, ...resto] = ruta;
  const copia = (Array.isArray(datos) ? [...datos] : { ...datos }) as Record<string | number, unknown>;
  copia[clave] = sustituirTextoRevision(copia[clave], resto, texto);
  return copia as T;
}

export function idCampoRevision(modelo: string, campo: CampoRevision, datos: Record<string, unknown>): string {
  const r = campo.ruta, ultimo = String(r.at(-1));
  if (modelo === 'acto-cultural' && r.includes('colaboradores')) return `acto-cultural-colaborador-${r[r.indexOf('colaboradores') + 1]}-${ultimo}`;
  if (modelo === 'acto-cultural' && r.includes('puntosVenta')) return `acto-cultural-venta-${r[r.indexOf('puntosVenta') + 1]}-${ultimo}`;
  if (r[0] === 'dayHeaders') return 'cabecera-' + r[1];
  const prefijo = ({ 'evento-inscripcion': 'evento', 'evento-externo': 'externo', 'domingo-oracion': 'domingo', 'carrusel-editorial': 'editorial', libre: 'texto', 'culto-titular': 'texto', convocatoria: 'texto', 'agenda-semanal': 'texto', 'agenda-diaria': 'texto' } as Record<string, string>)[modelo] ?? modelo;
  const seccion = r.indexOf('secciones'), dias = r.indexOf('seccionesDias');
  if (seccion >= 0 || dias >= 0) {
    const indice = seccion >= 0 ? seccion : dias;
    const lista = r.slice(0, indice + (dias >= 0 ? 2 : 1)).reduce<unknown>((v, k) => (v as Record<string | number, unknown>)?.[k], datos) as { id: string }[];
    const numero = Number(r[indice + (dias >= 0 ? 2 : 1)]);
    return `secciones-${dias >= 0 ? r[dias + 1] + '-' : 'dia-'}${lista?.[numero]?.id}-${ultimo}`;
  }
  const grupos: Record<string, string> = { puntos: 'punto-', tramos: '', precios: '', hitos: 'hito-' };
  for (const [grupo, extra] of Object.entries(grupos)) {
    const posicion = r.indexOf(grupo);
    if (posicion < 0) continue;
    const lista = r.slice(0, posicion + 1).reduce<unknown>((v, k) => (v as Record<string | number, unknown>)?.[k], datos) as { id: string }[];
    return `${grupo === 'tramos' ? 'programa-agenda' : prefijo}-${extra}${lista?.[Number(r[posicion + 1])]?.id}-${ultimo}`;
  }
  if (r.includes('programaCulto')) {
    if (ultimo === 'lema') return 'programa-lema';
    return `programa-${ultimo}-${r[2]}`;
  }
  const mapa = modelo === 'miniatura-youtube' ? { titulo: 'title', antetitulo: 'eyebrow', subtitulo: 'reference' } : modelo === 'cronica' ? { titulo: 'titulo', fechaTexto: 'fecha' } : {};
  if (ultimo === 'credit' && prefijo === 'texto') return 'credit';
  return prefijo + '-' + ((mapa as Record<string, string>)[ultimo] ?? ultimo);
}
