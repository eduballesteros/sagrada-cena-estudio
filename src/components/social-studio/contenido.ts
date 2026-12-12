import { emptyText, fields, type FieldId, type StudioText, type TemplateId } from './model';

/** Vocabulario del formulario; nunca se incorpora al contenido de una pieza. */
const etiquetas: Record<TemplateId, Partial<Record<FieldId, string>>> = {
  M09: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M10: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M11: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M12: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M13: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M14: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M15: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M16: { eyebrow: 'Antetítulo', reference: 'Referencia' },
  M01: { eyebrow: 'Tipo de culto', title: 'Título del culto', details: 'Fecha y hora', reference: 'Lugar y predicador' },
  M02: { eyebrow: 'Tipo de agenda', title: 'Título de la agenda', reference: 'Periodo de la agenda', rows: 'Actos de la semana' },
  M02B: { eyebrow: 'Tipo de comunicado', title: 'Título del comunicado', body: 'Texto del comunicado', reference: 'Firma o referencia' },
  M03: { eyebrow: 'Tema patrimonial', title: 'Título de la lámina', body: 'Relato patrimonial', rows: 'Años y acontecimientos', cta: 'Web para ampliar información' },
  M04: { eyebrow: 'Área o campaña', title: 'Título de la actividad', body: 'Descripción de la actividad', details: 'Fecha y hora de la actividad', reference: 'Lugar e información práctica' },
  M05: { eyebrow: 'Tiempo litúrgico o efeméride', title: 'Título de la reflexión', body: 'Frase o cita', reference: 'Fuente' },
  M06: { eyebrow: 'Serie o tema del vídeo', title: 'Título del vídeo', reference: 'Subtítulo del vídeo' },
  M07: { title: 'Título de la agenda diaria', details: 'Fecha del día', rows: 'Actos del día' },
  M08: { eyebrow: 'Frase institucional', title: 'Título del acto', details: 'Fecha del acto', openingHours: 'Hora del acto', reference: 'Lugar del acto', body: 'Descripción breve del acto' },
};
export function etiquetaCampo(plantilla: TemplateId, variante: number, campo: FieldId) {
  if (plantilla === 'M02' && variante === 1) return ({ rows: 'Días y horarios de apertura', reference: 'Nota sobre la apertura', title: 'Título del horario' } as Partial<Record<FieldId, string>>)[campo] ?? etiquetas.M02[campo] ?? fields[campo].label;
  if (plantilla === 'M03' && variante === 3 && campo === 'body') return 'Invitación a conocer el patrimonio';
  return etiquetas[plantilla][campo] ?? fields[campo].label;
}
export const usos: Record<string, string> = {
  'acto-cultural': 'anunciar conciertos y actos culturales con entradas y colaboradores.',
  comunicado: 'difundir un comunicado oficial de la Hermandad en una o dos láminas (01 | 02).',
  itinerario: 'publicar puntos de paso y horarios de una procesión, traslado o culto externo.',
  'miniatura-youtube': 'presentar vídeos de procesiones, patrimonio y actos en YouTube.',
  necrologica: 'comunicar con sobriedad el fallecimiento de un hermano y los datos de la misa funeral.',
  'portada-reel': 'dar portada vertical 9:16 a un vídeo o Reel en la plantilla M06.',
  'carrusel-editorial': 'narrar un acontecimiento en varias láminas combinando portada, hitos, foto-relato y cierre.',
  'agenda-culto': 'mostrar el horario detallado de una jornada de culto junto al Titular.',
  M01: 'anunciar un culto con fotografía del Titular.', M02: 'publicar la agenda semanal o los horarios de apertura.', M02B: 'difundir un aviso o comunicado oficial.',
  M03: 'narrar el patrimonio en varias láminas.', M04: 'convocar una actividad de Juventud o Caridad.', M05: 'compartir una cita, oración o efeméride.', M06: 'dar portada a un vídeo ya preparado.',
  M07: 'reunir los actos de un día.', M08: 'convocar un acto sin fotografía.',
  'culto-titular': 'convocar un culto con retrato del Sagrado Titular y programa.', 'evento-inscripcion': 'anunciar un evento con precios e inscripción o entrada.',
  cronica: 'contar un acto celebrado con una serie de fotografías.', 'domingo-oracion': 'compartir la cita dominical y su oración.', campana: 'difundir una campaña de donativos o recogida.',
  'evento-externo': 'anunciar un acto de otra entidad y su colaboración.', 'agenda-semanal': 'reunir los actos de la semana en portada y programa.', 'agenda-diaria': 'informar de los actos de un día en una historia.', convocatoria: 'convocar un acto sin fotografía.', blank: 'elegir una plantilla y redactar desde cero.',
};
export function ayudaCampo(campo: string, obligatorio = false) {
  if (campo === 'fecha') return 'Elige la fecha confirmada en el calendario.';
  if (campo === 'campana-openingHours') return 'Indica las fechas o el horario confirmado de la campaña.';
  if (/fecha|details/i.test(campo)) return 'Escribe la fecha confirmada en castellano; añade el año si evita ambigüedades.';
  if (/hora|openingHours/i.test(campo)) return 'Usa HH:MM h y comprueba el horario antes de publicar.';
  if (/body|texto|oracion/i.test(campo)) return 'Recomendación: dos o tres frases breves. Revisa la lectura en la vista previa.';
  if (/title|titulo|lema/i.test(campo)) return 'Recomendación: un título breve, de hasta 60 caracteres.';
  if (/reference|fuente/i.test(campo)) return 'Incluye solo datos confirmados; comprueba la fuente o referencia.';
  return 'Añade únicamente contenido aprobado.' + (obligatorio ? '' : ' Vacío se omite de la pieza.');
}
/** Datos ficticios exclusivos de la galería, sin conexión con el estado del editor. */
export function muestra(plantilla: TemplateId): StudioText {
  const visuales: Partial<Record<TemplateId, Partial<StudioText>>> = {
    M09: { eyebrow: 'Antetítulo', title: 'Titular\ngrande', body: 'Una línea de texto libre' },
    M10: { title: 'Titular sobrio', body: 'Pie de foto o texto breve' },
    M11: { eyebrow: 'Antetítulo', title: 'Titular a\ndos líneas', body: 'Texto libre de apoyo' },
    M12: { eyebrow: 'Antetítulo', title: 'Titular que dialoga con la imagen', body: 'Texto libre: una o dos frases que acompañan.' },
    M13: { title: 'Titular', eyebrow: 'Subtítulo en cursiva', body: 'Texto libre de apoyo, breve.' },
    M14: { title: 'Un texto protagonista: una frase, un lema o una cita.', reference: 'Firma o referencia' },
    M15: { title: 'Titular libre', body: 'Texto libre de apoyo.' },
    M16: { title: 'Titular libre', body: 'Texto libre' },
  };
  if (visuales[plantilla]) return { ...emptyText, ...visuales[plantilla] };
  return { ...emptyText, eyebrow: 'MUESTRA · SIN VALIDEZ', title: plantilla === 'M05' ? 'Una reflexión compartida' : plantilla === 'M02' || plantilla === 'M07' ? 'Agenda de muestra' : 'Título de muestra', details: 'Fecha confirmada · HH:MM h', reference: 'Lugar o fuente de muestra', body: 'Contenido de muestra para conocer la composición.', rows: 'Día de muestra | Acto de muestra', openingHours: '', number: '' };
}
