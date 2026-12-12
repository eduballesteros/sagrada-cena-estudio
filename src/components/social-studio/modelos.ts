import { textoExterno } from './evento-externo';
import { textoCampana } from './campana';
import { textoDomingo } from './domingo-oracion';
import { SEDE_CANONICA, nombreDescarga, perfilesDestino, type PerfilDestino, emptyText, type FieldId, type Format, type StudioText, type TemplateId } from './model';
import { nuevaSeccion, seccionesDeLineas, type Seccion } from './secciones';

export type TextoModelo =
  | { origen: 'fijo'; valor: string }
  | { origen: 'generado'; generador: 'intervalo-semana' | 'fecha-dia' }
  | { origen: 'precargado'; cabeceras: 'generadas-desde-semana'; dias: readonly (readonly string[])[] };

export type LaminaModelo = {
  id: string;
  nombre: string;
  plantilla: TemplateId;
  variante: number;
  formato: Format;
  sufijo: string;
  textos: Partial<Record<FieldId, TextoModelo>>;
};

export type Modelo = {
  id: string;
  nombre: string;
  descripcion: string;
  tema?: 'claro' | 'oscuro';
  destino: PerfilDestino;
  laminas: readonly LaminaModelo[];
};

export const titularesCulto = ['Señor de la Sagrada Cena', 'Santísimo Cristo de la Humildad y Paciencia', 'Nuestra Señora del Subterráneo', 'Nuestra Señora de la Encarnación'];
export const actosCulto = ['Reposición al culto', 'Devoto besapiés', 'Devoto besamanos', 'Solemne Triduo', 'Función Solemne', 'Solemne Veneración'];
export const lugaresCulto = [SEDE_CANONICA, 'Capilla Sacramental de Los Terceros', 'Santa Iglesia Catedral'];
export const etiquetasCulto: Partial<Record<FieldId, string>> = { eyebrow: 'Título del acto', title: 'Sagrado Titular', details: 'Fecha del acto (texto)', openingHours: 'Hora', body: 'Subtítulo de la advocación', rows: 'Actos por día', reference: 'Iglesia / lugar' };
const textosCulto: LaminaModelo['textos'] = {
  body: { origen: 'fijo', valor: '' }, rows: { origen: 'fijo', valor: '' },
  eyebrow: { origen: 'fijo', valor: actosCulto[0] }, title: { origen: 'fijo', valor: titularesCulto[1] },
  details: { origen: 'generado', generador: 'fecha-dia' }, openingHours: { origen: 'fijo', valor: '18:00 h' }, reference: { origen: 'fijo', valor: lugaresCulto[0] },
};

export const modelos: readonly Modelo[] = [{
  id: 'miniatura-youtube', tema: 'oscuro', nombre: 'Miniatura de YouTube', descripcion: 'Portada horizontal para vídeos de procesiones, patrimonio y actos. Tres composiciones, solo 1280 × 720.', destino: { destinos: [], recomendado: '4-5' },
  laminas: [{ id: 'miniatura', nombre: 'Miniatura de YouTube', plantilla: 'M01', variante: 0, formato: '4-5', sufijo: '', textos: {} }],
}, {
  id: 'acto-cultural', tema: 'oscuro', nombre: 'Concierto y acto cultural', descripcion: 'Conciertos, conferencias y actos benéficos con fotografía, venta estructurada y colaboradores. Tres composiciones y carrusel opcional.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'portada', nombre: 'Portada', plantilla: 'M04', variante: 0, formato: '4-5', sufijo: '', textos: {} }],
}, {
  id: 'comunicado', tema: 'claro', nombre: 'Comunicado oficial', descripcion: 'Comunicado institucional guiado en una o dos láminas (01 | 02) con paginación automática y cierre.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'lamina-1', nombre: 'Lámina 1', plantilla: 'M02B', variante: 0, formato: '4-5', sufijo: '01-lamina', textos: {} }],
}, {
  id: 'itinerario', tema: 'oscuro', nombre: 'Itinerario y horarios', descripcion: 'Tabla limpia de puntos de paso y horarios para procesiones, traslados y cultos externos.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'itinerario', nombre: 'Itinerario', plantilla: 'M02B', variante: 0, formato: '4-5', sufijo: '', textos: {} }],
}, {
  id: 'necrologica', tema: 'oscuro', nombre: 'Necrológica sobria', descripcion: 'Composición solemne sin fotografía con cruz lineal oro, oración breve y datos opcionales de misa funeral.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'necrologica', nombre: 'Necrológica', plantilla: 'M05', variante: 0, formato: '4-5', sufijo: '', textos: {} }],
}, {
  id: 'portada-reel', tema: 'oscuro', nombre: 'Portada de Reel', descripcion: 'Acceso directo a la plantilla vertical M06 (9:16) para portadas de Reels y vídeos.', destino: perfilesDestino.historia,
  laminas: [{ id: 'portada', nombre: 'Portada', plantilla: 'M06', variante: 0, formato: '9-16', sufijo: '', textos: {} }],
}, {
  id: 'carrusel-editorial', tema: 'oscuro', nombre: 'Carrusel editorial', descripcion: 'Carrusel narrativo de 2 a 8 láminas combinando portada, cronología, foto-relato y cierre con tema propio por lámina.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'portada', nombre: 'Portada', plantilla: 'M03', variante: 0, formato: '4-5', sufijo: '01-portada', textos: {} }],
}, {
  id: 'agenda-culto', tema: 'claro', nombre: 'Agenda especial de culto', descripcion: 'Retrato del Sagrado Titular y horario detallado de una jornada solemne.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'publicacion', nombre: 'Publicación 4:5', plantilla: 'M01', variante: 0, formato: '4-5', sufijo: '', textos: {} },
    { id: 'historia', nombre: 'Historia 9:16', plantilla: 'M01', variante: 0, formato: '9-16', sufijo: '', textos: {} }],
}, {
  id: 'evento-externo', tema: 'claro', nombre: 'Evento externo', descripcion: 'Actos de otras entidades con fotografía y logotipo colaborador locales.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'publicacion', nombre: 'Publicación 4:5', plantilla: 'M04', variante: 0, formato: '4-5', sufijo: '01-publicacion', textos: Object.fromEntries(Object.entries(textoExterno).map(([campo, valor]) => [campo, { origen: 'fijo' as const, valor }])) },
    { id: 'historia', nombre: 'Historia 9:16', plantilla: 'M04', variante: 0, formato: '9-16', sufijo: '02-historia', textos: Object.fromEntries(Object.entries(textoExterno).map(([campo, valor]) => [campo, { origen: 'fijo' as const, valor }])) }],
}, {
  id: 'campana', tema: 'oscuro', nombre: 'Campaña', descripcion: 'Lotería, caridad y recogidas con imagen opcional y datos compartidos.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'publicacion', nombre: 'Publicación 4:5', plantilla: 'M04', variante: 0, formato: '4-5', sufijo: '01-publicacion', textos: Object.fromEntries(Object.entries(textoCampana).map(([campo, valor]) => [campo, { origen: 'fijo' as const, valor }])) },
    { id: 'historia', nombre: 'Historia 9:16', plantilla: 'M04', variante: 0, formato: '9-16', sufijo: '02-historia', textos: Object.fromEntries(Object.entries(textoCampana).map(([campo, valor]) => [campo, { origen: 'fijo' as const, valor }])) }],
}, {
  id: 'domingo-oracion', tema: 'oscuro', nombre: 'Domingo y oración', descripcion: 'Tiempo litúrgico, cita y oración; una lámina o dos láminas consecutivas.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'cita', nombre: 'Cita', plantilla: 'M05', variante: 0, formato: '4-5', sufijo: '', textos: Object.fromEntries(Object.entries(textoDomingo).map(([campo, valor]) => [campo, { origen: 'fijo' as const, valor }])) }],
}, {
  id: 'cronica', tema: 'oscuro', nombre: 'Crónica', descripcion: 'Resumen fotográfico de un acto celebrado, con portada y hasta cinco fotografías locales.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'portada', nombre: 'Portada', plantilla: 'M01', variante: 0, formato: '4-5', sufijo: '', textos: {
    title: { origen: 'fijo', valor: 'Convivencia con la Banda de Música' }, details: { origen: 'generado', generador: 'fecha-dia' },
  } }],
}, {
  id: 'evento-inscripcion', tema: 'claro', nombre: 'Evento con inscripción', descripcion: 'Precios por grupo, horarios e inscripción; una lámina o carrusel con sello opcional.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'evento', nombre: 'Evento', plantilla: 'M04', variante: 0, formato: '4-5', sufijo: '', textos: {} }],
}, {
  id: 'agenda-semanal', tema: 'oscuro',
  nombre: 'Agenda semanal',
  descripcion: 'Portada y semana de siete días, con fechas automáticas y actos habituales para revisar.',
  destino: perfilesDestino.publicacion,
  laminas: [
    { id: 'portada', nombre: 'Portada', plantilla: 'M02', variante: 0, formato: '4-5', sufijo: '01-portada', textos: {
      title: { origen: 'fijo', valor: 'Agenda' },
      reference: { origen: 'generado', generador: 'intervalo-semana' },
    } },
    { id: 'semana', nombre: 'Semana', plantilla: 'M02', variante: 2, formato: '4-5', sufijo: '02-semana', textos: {
      title: { origen: 'fijo', valor: 'Agenda semanal' },
      rows: { origen: 'precargado', cabeceras: 'generadas-desde-semana', dias: [
        ['Templo cerrado'],
        ['Templo abierto', 'Atención al Hermano (Hno. Mayor, Mayordomía y Secretaría) 19:30-21:30 h'],
        ['Templo abierto'],
        ['Templo abierto', 'Secretaría y Mayordomía 19:30-21:30 h', 'Jueves Eucarístico 19:30 h', 'Santa Misa 20:30 h'],
        ['Templo abierto'],
        ['Templo abierto', 'Santa Misa 20:30 h'],
        ['Templo abierto', 'Misa de Hermandad 12:30 h'],
      ] },
    } },
  ],
}, {
  id: 'agenda-diaria', tema: 'oscuro', nombre: 'Agenda diaria',
  descripcion: 'Historia del día con horario por temporada y actos de la semana disponible en esta sesión.',
  destino: perfilesDestino.historia,
  laminas: [{ id: 'dia', nombre: 'Día', plantilla: 'M07', variante: 0, formato: '9-16', sufijo: 'dia', textos: {} }],
}, {
  id: 'convocatoria', tema: 'oscuro', nombre: 'Convocatoria',
  descripcion: 'Acto sin fotografía, con fecha y hora destacadas. Publicación e historia.',
  destino: perfilesDestino.ambos,
  laminas: [{ id: 'convocatoria', nombre: 'Convocatoria', plantilla: 'M08', variante: 0, formato: '4-5', sufijo: '', textos: {
    eyebrow: { origen: 'fijo', valor: 'Sagrada Cena' },
    title: { origen: 'fijo', valor: 'Convocatoria' },
    details: { origen: 'generado', generador: 'fecha-dia' },
    openingHours: { origen: 'fijo', valor: '' },
    reference: { origen: 'fijo', valor: '' },
    body: { origen: 'fijo', valor: '' },
  } }],
}, {
  id: 'culto-titular', tema: 'oscuro', nombre: 'Culto con Titular', descripcion: 'Fotografía del Titular y datos del culto. Completa los datos confirmados antes de publicar.', destino: perfilesDestino.ambos,
  laminas: [{ id: 'publicacion', nombre: 'Publicación 4:5', plantilla: 'M01', variante: 0, formato: '4-5', sufijo: '01-publicacion', textos: textosCulto },
    { id: 'historia', nombre: 'Historia 9:16', plantilla: 'M01', variante: 0, formato: '9-16', sufijo: '02-historia', textos: textosCulto }],
}];


const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const lugaresConvocatoria = ['Casa Hermandad · Plaza Ponce de León', SEDE_CANONICA, 'Capilla Sacramental de Los Terceros'];
export const etiquetasConvocatoria: Partial<Record<FieldId, string>> = {
  eyebrow: 'Frase institucional', title: 'Título del acto', details: 'Fecha del acto (texto)',
  openingHours: 'Hora', reference: 'Lugar', body: 'Descripción breve del acto',
};
export function fechaConvocatoria(valor: string): string {
  if (!valor) return '';
  const fecha = leerFecha(valor);
  return `${dias[(fecha.getDay() + 6) % 7]} ${fecha.getDate()} de ${meses[fecha.getMonth()]}`;
}

export function fechaLocal(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

export function leerFecha(valor: string): Date {
  const [ano, mes, dia] = valor.split('-').map(Number);
  return new Date(ano, mes - 1, dia, 12);
}

export function lunesDeSemana(fecha: Date): Date {
  const lunes = new Date(fecha);
  lunes.setDate(lunes.getDate() - (lunes.getDay() + 6) % 7);
  return lunes;
}

export function proximoLunes(hoy = new Date()): string {
  const lunes = lunesDeSemana(hoy);
  lunes.setDate(lunes.getDate() + 7);
  return fechaLocal(lunes);
}

export function intervaloSemana(valor: string): string {
  if (!valor) return '';
  const inicio = leerFecha(valor), fin = leerFecha(valor);
  fin.setDate(fin.getDate() + 6);
  const distintoAno = inicio.getFullYear() !== fin.getFullYear();
  const desde = distintoAno ? `${inicio.getDate()} de ${meses[inicio.getMonth()]} de ${inicio.getFullYear()}`
    : inicio.getMonth() !== fin.getMonth() ? `${inicio.getDate()} de ${meses[inicio.getMonth()]}` : `${inicio.getDate()}`;
  return `Del ${desde} al ${fin.getDate()} de ${meses[fin.getMonth()]}${distintoAno ? ` de ${fin.getFullYear()}` : ''}`;
}

export const temporadas = {
  Invierno: 'L: cerrado\nM: 11:30-13:30 y 18:00-21:00\nX-V: 10:30-13:30 y 18:00-21:00\nS: 10:30-13:30 y 19:00-21:00\nD: 11:00-14:00',
  Verano: 'L: cerrado\nM: 11:30-13:30 y 18:00-21:00\nX-S: 10:30-13:30 y 18:00-21:00\nD: 11:30-13:30',
};
export type Temporada = keyof typeof temporadas;

/** Interpreta abreviaturas y rangos inclusivos del horario aprobado, sin duplicar horarios. */
export function horarioDia(valor: string, temporada: Temporada): string {
  const indice = (leerFecha(valor).getDay() + 6) % 7;
  const claves = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  for (const fila of temporadas[temporada].split('\n')) {
    const [rango, horario] = fila.split(': ');
    const [desde, hasta = desde] = rango.trim().split('-').map(clave => claves.indexOf(clave));
    if (indice >= desde && indice <= hasta) return /^cerrado$/i.test(horario) ? 'Cerrado' : horario + ' h';
  }
  return '';
}

export type SemanaEnSesion = { horarioConfirmado?: boolean; semana: string; actos: string[]; secciones?: Seccion[][] };
export const etiquetasDiarias: Partial<Record<FieldId, string>> = {
  details: 'Fecha del día', eyebrow: 'Título de apertura', openingHours: 'Horario del día',
  reference: 'Título de atención', body: 'Atención al hermano', cta: 'Título de cultos y actos', rows: 'Cultos y actos del día',
};

export function textosAgendaDiaria(dia: string, temporada: Temporada, sesion?: SemanaEnSesion | null): StudioText {
  if (!dia) return { ...emptyText, title: 'Agenda diaria', secciones: [] };
  const fecha = leerFecha(dia), indice = (fecha.getDay() + 6) % 7;
  const coincide = sesion?.semana === fechaLocal(lunesDeSemana(fecha));
  // Apertura y atención tienen bloques propios; el resto conserva el orden y los destacados.
  const lineas = coincide ? (sesion.actos[indice] ?? '').split('\n') : [];
  const esAtencion = (linea: string) => /^\s*\*?\s*(Atención al hermano\b|Secretaría y Mayordomía\b)/i.test(linea);
  const atencion = lineas.filter(esAtencion);
  const actos = lineas.filter(linea => !esAtencion(linea) && !/^\s*\*?\s*Templo\b/i.test(linea));
  const secciones = coincide ? (sesion.secciones?.[indice] ?? seccionesDeLineas(lineas, `dia-${indice}`)) : [];
  const apertura = { ...nuevaSeccion('templo', 'apertura'), texto: sesion?.horarioConfirmado ? horarioDia(dia, temporada) : '' };
  // La apertura siempre procede de la temporada; nunca se inventa una atención.
  const primerTemplo = secciones.findIndex(item => item.tipo === 'templo');
  const diarias = secciones.some(item => item.tipo === 'templo')
    ? secciones.map((item, posicion) => item.tipo === 'templo' && (!item.historica || posicion === primerTemplo) ? { ...apertura, id: item.id } : { ...item }) : [apertura, ...secciones];
  return { ...emptyText, title: 'Agenda diaria', details: `${dias[indice]} ${fecha.getDate()} de ${meses[fecha.getMonth()]}`,
    eyebrow: 'Templo abierto', openingHours: sesion?.horarioConfirmado ? horarioDia(dia, temporada) : '', reference: 'Atención al hermano',
    body: atencion.join('\n'), cta: 'Cultos y actos', rows: actos.join('\n'), secciones: diarias };
}
/** El horario no cambia solo con la fecha: cambia en Semana Santa y en junio y se ajusta a mano. */
export const temporadaInicial: Temporada = 'Invierno';
export function cabecerasSemana(valor: string): string[] {
  if (!valor) return [...dias];
  return dias.map((dia, indice) => {
    const fecha = leerFecha(valor); fecha.setDate(fecha.getDate() + indice);
    return dia + ' ' + fecha.getDate();
  });
}
export function filasSemana(valor: string, descripciones: readonly (readonly string[])[], cabeceras = cabecerasSemana(valor)): string {
  return cabeceras.flatMap((dia, indice) => (descripciones[indice] ?? []).filter(linea => linea.trim()).map(linea => dia + ' | ' + linea.trim())).join('\n');
}
export function lineasSemana(valor: string): string[][] {
  // El editor conserva espacios finales y renglones vacíos mientras se escribe.
  const filas = valor.split('\n').map(fila => {
    const separador = fila.indexOf('|');
    return { dia: fila.slice(0, separador).trim().split(' ')[0], linea: fila.slice(separador + 1).replace(/^ /, '') };
  });
  return dias.map(dia => filas.filter(fila => fila.dia === dia).map(fila => fila.linea));
}

/** Solo datos de galería y comprobación histórica; nunca inicializan un editor. */
export function textosMuestra(lamina: LaminaModelo, semana: string): StudioText {
  const texto = { ...emptyText };
  for (const [campo, fuente] of Object.entries(lamina.textos)) {
    texto[campo as FieldId] = fuente.origen === 'fijo' ? fuente.valor : fuente.origen === 'generado' ? fuente.generador === 'fecha-dia' ? fechaConvocatoria(semana) : intervaloSemana(semana) : filasSemana(semana, fuente.dias);
  }
  if (lamina.variante === 2) {
    texto.openingHours = temporadas[temporadaInicial];
    texto.seccionesDias = lineasSemana(texto.rows).map((lineas, indice) => seccionesDeLineas(lineas, `dia-${indice}`));
  }
  return texto;
}

/** Estructura inicial sin datos editoriales de muestra. */
export function textosLamina(lamina: LaminaModelo, fecha: string): StudioText {
  const texto = { ...emptyText };
  if (lamina.plantilla === 'M02') {
    texto.title = lamina.variante === 0 ? 'Agenda' : 'Agenda semanal';
    if (lamina.variante === 0 && fecha) texto.reference = intervaloSemana(fecha);
    if (lamina.variante === 2) texto.seccionesDias = Array.from({ length: 7 }, () => []);
  } else if (fecha) texto.details = fechaConvocatoria(fecha);
  return texto;
}

/** Solo se recalculan los textos generados que conservan el valor de la semana anterior. */
export function actualizarSemana(lamina: LaminaModelo, texto: StudioText, semana: string, semanaAnterior: string, cabeceras = cabecerasSemana(semana), actos = lineasSemana(texto.rows)): StudioText {
  const siguiente = { ...texto };
  const original = textosLamina(lamina, semanaAnterior);
  for (const [campo, fuente] of Object.entries(lamina.textos)) {
    if (fuente.origen === 'generado' && texto[campo as FieldId] === original[campo as FieldId]) siguiente[campo as FieldId] = intervaloSemana(semana);
    if (fuente.origen === 'precargado') {
      siguiente[campo as FieldId] = filasSemana(semana, actos, cabeceras);
    }
  }
  return siguiente;
}

export function nombreSerie(modelo: Modelo, lamina: LaminaModelo, semana: string): string {
  return nombreDescarga(modelo.id, lamina.formato, semana, modelo.id === 'agenda-semanal' || modelo.id === 'culto-titular' ? lamina.sufijo : '');
}

/** La serie reutiliza los datos y la composición de la diaria suelta. */
export function diasDeSemana(semana: string): string[] {
  return dias.map((_, indice) => {
    const fecha = leerFecha(semana); fecha.setDate(fecha.getDate() + indice);
    return fechaLocal(fecha);
  });
}

export const modeloDiarias: Modelo = {
  id: 'diarias-de-semana', tema: 'oscuro', nombre: 'Agendas diarias', descripcion: '', destino: perfilesDestino.historia,
  laminas: dias.map((nombre, indice) => ({ id: String(indice), nombre, plantilla: 'M07', variante: 0, formato: '9-16', sufijo: '', textos: {} })),
};

export function nombreDiaria(dia: string): string {
  return nombreDescarga('agenda-diaria', '9-16', dia);
}
