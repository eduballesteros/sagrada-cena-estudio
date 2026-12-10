import type { Seccion } from './secciones';

export const SEDE_CANONICA = 'Iglesia de Nuestra Señora de Consolación (Los Terceros)';

export type TemplateId = 'M01' | 'M02' | 'M02B' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08' | 'M09' | 'M10' | 'M11' | 'M12' | 'M13' | 'M14' | 'M15' | 'M16';
export type Format = '4-5' | '9-16';
export type TramoAgendaCulto = { id: string; hora: string; descripcion: string; nota: string };
export type FieldId = 'eyebrow' | 'title' | 'details' | 'body' | 'reference' | 'rows' | 'cta' | 'number' | 'openingHours';
export type StudioText = Record<FieldId, string> & { secciones?: Seccion[]; seccionesDias?: Seccion[][] };

export type Destino = 'publicacion' | 'historia';
export type PerfilDestino = { destinos: readonly Destino[]; recomendado: Format };
export const perfilesDestino = {
  ambos: { destinos: ['publicacion', 'historia'], recomendado: '4-5' },
  publicacion: { destinos: ['publicacion'], recomendado: '4-5' },
  historia: { destinos: ['historia'], recomendado: '9-16' },
} as const satisfies Record<string, PerfilDestino>;
export const etiquetasDestino: Record<Destino, string> = { publicacion: 'Publicación', historia: 'Historia' };
export const formatosDestino: Record<Destino, Format> = { publicacion: '4-5', historia: '9-16' };
export const etiquetaDestino = (perfil: PerfilDestino) => perfil.destinos.map(destino => etiquetasDestino[destino]).join(' · ');
export const formatosPermitidos = (perfil: PerfilDestino) => perfil.destinos.map(destino => formatosDestino[destino]);
export const destinoFormato = (formato: Format): Destino => formato === '4-5' ? 'publicacion' : 'historia';

export const templates: { id: TemplateId; name: string; variants: string[]; destino: PerfilDestino; destinosVariantes?: Partial<Record<number, PerfilDestino>> }[] = [
  { id: 'M01', name: 'Convocatoria de Cultos', destino: perfilesDestino.ambos, variants: ['Foto a sangre', 'Hornacina de Titular'] },
  { id: 'M02', name: 'Agenda y Horarios', destino: perfilesDestino.ambos, destinosVariantes: { 2: perfilesDestino.publicacion }, variants: ['Portada heráldica', 'Horario de apertura', 'Agenda semanal'] },
  { id: 'M02B', name: 'Comunicado Oficial', destino: perfilesDestino.ambos, variants: ['Crema editorial'] },
  { id: 'M03', name: 'Carrusel Patrimonial', destino: perfilesDestino.ambos, variants: ['Portada Burdeos', 'Interior Foto + Texto', 'Interior Cronología', 'Cierre · web'] },
  { id: 'M04', name: 'Juventud y Caridad', destino: perfilesDestino.ambos, variants: ['Foto y datos prácticos'] },
  { id: 'M05', name: 'Efeméride / Frase / Evangelio', destino: perfilesDestino.ambos, variants: ['Burdeos patrimonial', 'Crema con rombo', 'Detalle fotográfico'] },
  { id: 'M06', name: 'Portada de Reel', destino: perfilesDestino.historia, variants: ['Portada centrada'] },
  { id: 'M07', name: 'Agenda diaria', destino: perfilesDestino.historia, variants: ['Historia diaria'] },
  { id: 'M08', name: 'Convocatoria', destino: perfilesDestino.ambos, variants: ['Convocatoria'] },
  { id: 'M09', name: 'Portada a sangre', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M10', name: 'Foto enmarcada', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M11', name: 'Foto y bloque de color', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M12', name: 'Ventana vertical', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M13', name: 'Titular que cruza', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M14', name: 'Tipográfica', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M15', name: 'Díptico', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
  { id: 'M16', name: 'Mosaico', destino: perfilesDestino.ambos, variants: ['Composición visual'] },
];
export const esPlantillaVisual = (id: TemplateId) => /^M(?:09|1[0-6])$/.test(id);
export const cantidadFotos = (id: TemplateId) => id === 'M16' ? 3 : id === 'M15' ? 2 : id === 'M14' ? 0 : 1;
export const gruposPlantillas = [
  { nombre: 'Oficiales', ids: ['M01', 'M02', 'M02B', 'M03', 'M04', 'M05', 'M06'] },
  { nombre: 'Foto protagonista', ids: ['M09', 'M10', 'M11', 'M12'] },
  { nombre: 'Tipográficas', ids: ['M13', 'M14'] },
  { nombre: 'Varias fotos', ids: ['M15', 'M16'] },
] as const;

export function destinoPlantilla(id: TemplateId, variante = 0): PerfilDestino {
  const plantilla = templates.find(item => item.id === id)!;
  return plantilla.destinosVariantes?.[variante] ?? plantilla.destino;
}

/** Recursos dibujados por cada variante; compartidos por el lienzo y el editor. */
export const variantResources: Record<TemplateId, readonly { photo: boolean; texture: boolean; veil: boolean }[]> = {
  M01: [{ photo: true, texture: false, veil: true }, { photo: true, texture: true, veil: false }],
  M02: Array(3).fill({ photo: false, texture: true, veil: false }),
  M02B: [{ photo: false, texture: false, veil: false }],
  M03: [{ photo: false, texture: true, veil: false }, { photo: true, texture: false, veil: false }, { photo: false, texture: false, veil: false }, { photo: false, texture: true, veil: false }],
  M04: [{ photo: true, texture: false, veil: false }],
  M05: [{ photo: false, texture: true, veil: false }, { photo: false, texture: false, veil: false }, { photo: true, texture: false, veil: true }],
  M06: [{ photo: false, texture: true, veil: false }],
  M07: [{ photo: false, texture: true, veil: false }],
  M08: [{ photo: false, texture: true, veil: false }],
  M09: [{ photo: true, texture: false, veil: false }],
  M10: [{ photo: true, texture: false, veil: false }],
  M11: [{ photo: true, texture: false, veil: false }],
  M12: [{ photo: true, texture: false, veil: false }],
  M13: [{ photo: true, texture: false, veil: false }],
  M14: [{ photo: false, texture: true, veil: false }],
  M15: [{ photo: true, texture: false, veil: false }],
  M16: [{ photo: true, texture: false, veil: false }],
};

export type Problem = { field: FieldId | 'photo' | 'credit' | 'titular' | 'review'; message: string; day?: string; row?: number; part?: 'header' | 'acts'; marca?: { inicio: number; fin: number; etiqueta: string } };

export const fields: Record<FieldId, { label: string; placeholder: string; max: number; multiline?: boolean }> = {
  eyebrow: { label: 'Antetítulo o etiqueta', placeholder: 'Escribe el contexto de la publicación', max: 65 },
  title: { label: 'Titular', placeholder: 'Escribe un titular aprobado', max: 160 },
  details: { label: 'Fechas y hora', placeholder: 'Fecha aprobada | Hora confirmada', max: 150 },
  body: { label: 'Texto', placeholder: 'Añade aquí el texto aprobado por la Hermandad.', max: 2400, multiline: true },
  reference: { label: 'Lugar, predicador o referencia', placeholder: 'Añade los datos confirmados o la fuente de la cita', max: 180 },
  rows: { label: 'Días, horarios o cronología', placeholder: 'Un renglón por acto: día o año | descripción', max: 1400, multiline: true },
  openingHours: { label: 'Horario de apertura', placeholder: 'Una línea por renglón; opcional', max: 1200, multiline: true },
  cta: { label: 'Dirección web', placeholder: 'sagradacenadesevilla.org', max: 90 },
  number: { label: 'Número de lámina | total', placeholder: '01 | 05', max: 9 },
};

export function visibleFields(id: TemplateId, variant: number): FieldId[] {
  if (esPlantillaVisual(id)) return ['eyebrow', 'title', 'body', 'reference', 'number'];
  switch (id) {
    case 'M01': return ['eyebrow', 'title', 'details', 'reference'];
    case 'M02': return variant === 0 ? ['eyebrow', 'title', 'reference'] : variant === 2 ? ['title', 'rows', 'openingHours'] : ['eyebrow', 'title', 'rows', 'reference'];
    case 'M02B': return ['eyebrow', 'title', 'body', 'reference'];
    case 'M03': return variant === 2 ? ['eyebrow', 'title', 'rows', 'number'] : variant === 3 ? ['eyebrow', 'title', 'body', 'cta', 'number'] : ['eyebrow', 'title', 'body', 'number'];
    case 'M04': return ['eyebrow', 'title', 'body', 'details', 'reference'];
    case 'M05': return ['eyebrow', 'title', 'body', 'reference'];
    case 'M06': return ['eyebrow', 'title', 'reference'];
    case 'M07': return ['title', 'details', 'eyebrow', 'openingHours', 'reference', 'body', 'cta', 'rows'];
    case 'M08': return ['eyebrow', 'title', 'details', 'openingHours', 'reference', 'body'];
    default: return ['eyebrow', 'title', 'body', 'reference', 'number'];
  }
}

export const emptyText: StudioText = { eyebrow: '', title: '', details: '', body: '', reference: '', rows: '', cta: '', number: '', openingHours: '' };

export function agendaRows(value: string) {
  return value.split('\n').map((row, index) => {
    const separator = row.indexOf('|');
    return { row: index + 1, source: row.trim(), day: separator < 0 ? row.trim() : row.slice(0, separator).trim(), description: separator < 0 ? '' : row.slice(separator + 1).trim() };
  }).filter(entry => entry.source);
}

export function validNumber(value: string) {
  const number = value.trim();
  if (!/^\d{2}\s*\|\s*\d{2}$/.test(number)) return false;
  const [current, total] = number.split('|').map(Number);
  return current >= 1 && current <= total;
}

export function contentWarnings(id: TemplateId, variant: number, text: StudioText): Problem[] {
  const warnings: Problem[] = [];
  if (id === 'M02' && variant > 0 || id === 'M03' && variant === 2) {
    const entries = agendaRows(text.rows);
    if (id === 'M02' && variant === 1 && (entries.some((entry, index) => index > 0 && entry.day === entries[index - 1].day) || entries.some(entry => entry.description.startsWith('*')))) warnings.push({ field: 'rows', message: 'Horario de apertura admite una fila por día, sin grupos ni líneas destacadas con *.' });
    if (!entries.length) warnings.push({ field: 'rows', message: 'Añade al menos una fila y completa su día o año y su descripción.' });
    entries.forEach(entry => {
      if (!entry.day || !(id === 'M02' && variant === 2 ? entry.description.replace(/^\*/, '').trim() : entry.description)) warnings.push({ field: 'rows', day: entry.day, row: entry.row, part: !entry.day ? 'header' : 'acts', message: `Fila ${entry.row}: completa el día o año y la descripción del acto.` });
    });
  }
  if ((id === 'M03' || esPlantillaVisual(id)) && text.number.trim() && !validNumber(text.number)) warnings.push({ field: 'number', message: 'La numeración debe tener el formato NN | TT, con 1 ≤ NN ≤ TT y dos cifras en cada parte (por ejemplo, 02 | 04). Déjala vacía para exportar sin paginación.' });
  return warnings;
}

/** Agrupa únicamente filas consecutivas con la misma cabecera. */
export function agendaGroups(value: string) {
  const groups: { day: string; descriptions: string[] }[] = [];
  for (const entry of agendaRows(value)) {
    const last = groups.at(-1);
    if (last?.day === entry.day) last.descriptions.push(entry.description);
    else groups.push({ day: entry.day, descriptions: [entry.description] });
  }
  return groups;
}

/** Perfiles separados; conservan exactamente las medidas verificadas del estudio. */
export const medidasPublicacion = { ancho: 1080, alto: 1350, segura: { left: 80, right: 1000, top: 72, bottom: 1278 } } as const;
export const medidasHistoria = { ancho: 1080, alto: 1920, segura: { left: 80, right: 1000, top: 250, bottom: 1580 }, inicioReel: 320 } as const;
export const medidasFormato = (formato: Format) => formato === '4-5' ? medidasPublicacion : medidasHistoria;
/** Excepción editorial del 3/12/2026: el pie de historia ocupa la franja inferior. */
export function geometriaPie(formato: Format) {
  const bottom = formato === '9-16' ? 1816 : medidasPublicacion.segura.bottom;
  // La sede va debajo del escudo y «Sagrada Cena Sevilla», a la izquierda abajo (y el crédito a la derecha).
  return { bottom, footerY: bottom - 152, footerLineY: bottom - 176, contentEnd: bottom - 224, creditoY: bottom - 28,
    sede: { x: 80, ancho: 620, desplazamientoY: 148, tamano: 21 } };
}
export function safeArea(format: Format, reel = false): { left: number; right: number; top: number; bottom: number } {
  const segura = medidasFormato(format).segura;
  return { ...segura, top: format === '9-16' && reel ? medidasHistoria.inicioReel : segura.top };
}

export function nombreDescarga(nombre: string, formato: Format, fecha = '', sufijo = '') {
  return [nombre, destinoFormato(formato), fecha, sufijo, formato].filter(Boolean).join('-')
    .toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') + '.png';
}

export function downloadName(id: TemplateId, format: Format, variante = 0, numero = '') {
  return nombreDescarga(id + '-' + String(variante).padStart(2, '0'), format, '', numero.trim().replace(/\s*\|\s*/, '-de-'));
}
