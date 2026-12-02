import type { Seccion } from './secciones';

export type TemplateId = 'M01' | 'M02' | 'M02B' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07';
export type Format = '4-5' | '9-16';
export type FieldId = 'eyebrow' | 'title' | 'details' | 'body' | 'reference' | 'rows' | 'cta' | 'number' | 'openingHours';
export type StudioText = Record<FieldId, string> & { secciones?: Seccion[]; seccionesDias?: Seccion[][] };

export const templates: { id: TemplateId; name: string; filename: string; variants: string[] }[] = [
  { id: 'M01', name: 'Convocatoria de Cultos', filename: 'Cultos', variants: ['Foto a sangre', 'Hornacina de Titular'] },
  { id: 'M02', name: 'Agenda y Horarios', filename: 'Agenda', variants: ['Portada heráldica', 'Horario de apertura', 'Agenda semanal'] },
  { id: 'M02B', name: 'Comunicado Oficial', filename: 'Comunicado', variants: ['Crema editorial'] },
  { id: 'M03', name: 'Carrusel Patrimonial', filename: 'Patrimonio', variants: ['Portada Burdeos', 'Interior Foto + Texto', 'Interior Cronología', 'Cierre · web'] },
  { id: 'M04', name: 'Juventud y Caridad', filename: 'Juventud-Caridad', variants: ['Foto y datos prácticos'] },
  { id: 'M05', name: 'Efeméride / Frase / Evangelio', filename: 'Efemeride', variants: ['Burdeos patrimonial', 'Crema con rombo', 'Detalle fotográfico'] },
  { id: 'M06', name: 'Portada de Reel', filename: 'Reel', variants: ['Portada centrada'] },
  { id: 'M07', name: 'Agenda diaria', filename: 'Agenda-diaria', variants: ['Historia diaria'] },
];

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
  switch (id) {
    case 'M01': return ['eyebrow', 'title', 'details', 'reference'];
    case 'M02': return variant === 0 ? ['eyebrow', 'title', 'reference'] : variant === 2 ? ['title', 'rows', 'openingHours'] : ['eyebrow', 'title', 'rows', 'reference'];
    case 'M02B': return ['eyebrow', 'title', 'body', 'reference'];
    case 'M03': return variant === 2 ? ['eyebrow', 'title', 'rows', 'number'] : variant === 3 ? ['eyebrow', 'title', 'body', 'cta', 'number'] : ['eyebrow', 'title', 'body', 'number'];
    case 'M04': return ['eyebrow', 'title', 'body', 'details', 'reference'];
    case 'M05': return ['eyebrow', 'title', 'body', 'reference'];
    case 'M06': return ['eyebrow', 'title', 'reference'];
    case 'M07': return ['title', 'details', 'eyebrow', 'openingHours', 'reference', 'body', 'cta', 'rows'];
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
    if (!entries.length) warnings.push({ field: 'rows', message: 'Añade al menos una fila con día o año y descripción, separados por |.' });
    entries.forEach(entry => {
      if (!entry.day || !(id === 'M02' && variant === 2 ? entry.description.replace(/^\*/, '').trim() : entry.description)) warnings.push({ field: 'rows', day: entry.day, row: entry.row, part: !entry.day ? 'header' : 'acts', message: `Fila ${entry.row}: escribe el día o año y la descripción separados por | (por ejemplo, Lunes | Acto confirmado).` });
    });
  }
  if (id === 'M03' && text.number.trim() && !validNumber(text.number)) warnings.push({ field: 'number', message: 'La numeración debe tener el formato NN | TT, con 1 ≤ NN ≤ TT y dos cifras en cada parte (por ejemplo, 02 | 04). Déjala vacía para exportar sin paginación.' });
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

export function safeArea(format: Format, reel = false) {
  return { left: 80, right: 1000, top: format === '4-5' ? 72 : reel ? 320 : 250, bottom: format === '4-5' ? 1278 : 1580 };
}

export function downloadName(id: TemplateId, format: Format, date = new Date()) {
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return `${day}_${templates.find(t => t.id === id)!.filename}_${format}.png`;
}
