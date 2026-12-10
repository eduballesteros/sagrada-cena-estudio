import { contentWarnings, destinoPlantilla, downloadName, emptyText, formatosPermitidos, variantResources, type Format, type Problem, type StudioText, type TemplateId } from './model';
import { temaPlantilla } from './identidad';
import { parametrosVelo, type NivelVelo } from './velos';
import type { ConfigDetalle } from './detalle-ilustrado';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import type { ImagenTrabajo } from './imagenes-locales';
import type { Composition } from './render';

export const MAX_LAMINAS_LIBRES = 10;
export type DatosLaminaLibre = {
  template: TemplateId; variant: number; text: StudioText; tema: 'claro' | 'oscuro';
  credit: string; zoom: number; positionX: number; positionY: number;
  posicionXM04: number; posicionM04: number; nivelVelo: NivelVelo;
  fondo: string; fondoLiso: boolean; isTitular: boolean; crop: boolean;
  emblemaParroquial: PosicionEmblemaParroquial; detalle: ConfigDetalle;
};
export type LaminaLibre = { datos: DatosLaminaLibre; foto: ImagenTrabajo | null; fondo: ImagenTrabajo | null; detalle: ImagenTrabajo | null; fotoNombre: string; fondoNombre: string };
type RecursosLibres = Record<string, { imagen: ImagenTrabajo; nombre: string }>;

export function recursosLaminasLibres(laminas: LaminaLibre[]): Record<string, ImagenTrabajo | null> {
  return Object.fromEntries(laminas.flatMap((l, i) => [[`libre-${i}-foto`, l.foto], [`libre-${i}-fondo`, l.datos.fondo ? null : l.fondo], [`libre-${i}-detalle`, l.detalle]]));
}

export function abrirLaminasLibres(datos: DatosLaminaLibre[], fondos: (ImagenTrabajo | null)[], recursos: RecursosLibres = {}): LaminaLibre[] {
  return datos.map((d, i) => ({ datos: d, foto: recursos[`libre-${i}-foto`]?.imagen ?? null, fondo: recursos[`libre-${i}-fondo`]?.imagen ?? fondos[i] ?? null, detalle: recursos[`libre-${i}-detalle`]?.imagen ?? null, fotoNombre: recursos[`libre-${i}-foto`]?.nombre ?? 'Ninguna fotografía seleccionada', fondoNombre: recursos[`libre-${i}-fondo`]?.nombre ?? d.fondo }));
}

export const admiteFormatoLibre = (datos: Pick<DatosLaminaLibre, 'template' | 'variant'>, formato: Format) => formatosPermitidos(destinoPlantilla(datos.template, datos.variant)).includes(formato);

export function nuevaLaminaLibre(actual: LaminaLibre, template: TemplateId): LaminaLibre {
  return { ...actual, datos: { ...actual.datos, template, variant: 0, text: { ...emptyText }, tema: temaPlantilla(template, 0), zoom: 1, positionX: 50, positionY: 50, posicionXM04: 50, posicionM04: 35, isTitular: false }, foto: null, fotoNombre: 'Ninguna fotografía seleccionada' };
}

export function composicionLibre(lamina: LaminaLibre, format: Format): Composition {
  const d = lamina.datos, m04 = d.template === 'M04' && format === '4-5';
  return { template: d.template, variant: d.variant, format, text: d.text, tema: d.tema, credit: d.credit, zoom: d.zoom, positionX: m04 ? d.posicionXM04 : d.positionX, positionY: m04 ? d.posicionM04 : d.positionY, nivelVelo: d.nivelVelo, opacity: parametrosVelo(d.nivelVelo).foto, emblemaParroquial: d.emblemaParroquial, detalle: d.detalle };
}

export function avisosLaminaLibre(lamina: LaminaLibre): Problem[] {
  const d = lamina.datos, avisos = contentWarnings(d.template, d.variant, d.text);
  if (!d.text.title.trim()) avisos.push({ field: 'title', message: 'Escribe el titular aprobado para poder descargar.' });
  if (variantResources[d.template][d.variant].photo && !lamina.foto) avisos.push({ field: 'photo', message: 'Esta variante necesita una fotografía.' });
  if (d.template === 'M01' && d.variant === 1 && !d.isTitular) avisos.push({ field: 'titular', message: 'Confirma que el retrato muestra a uno de los Sagrados Titulares.' });
  return avisos;
}

export const nombreLaminaLibre = (datos: DatosLaminaLibre, formato: Format, indice: number) => `libre-${String(indice + 1).padStart(2, '0')}-${downloadName(datos.template, formato, datos.variant, datos.text.number)}`;
