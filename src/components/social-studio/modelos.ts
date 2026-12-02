import { emptyText, type FieldId, type Format, type StudioText, type TemplateId } from './model';

export type TextoModelo =
  | { origen: 'fijo'; valor: string }
  | { origen: 'generado'; generador: 'intervalo-semana' }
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
  nombreArchivo: string;
  laminas: readonly LaminaModelo[];
};

export const modelos: readonly Modelo[] = [{
  id: 'agenda-semanal',
  nombre: 'Agenda semanal',
  descripcion: 'Portada y semana de siete días, con fechas automáticas y actos habituales para revisar.',
  nombreArchivo: 'Agenda',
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
}];

const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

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
  const inicio = leerFecha(valor), fin = leerFecha(valor);
  fin.setDate(fin.getDate() + 6);
  const distintoAno = inicio.getFullYear() !== fin.getFullYear();
  const desde = distintoAno ? `${inicio.getDate()} de ${meses[inicio.getMonth()]} de ${inicio.getFullYear()}`
    : inicio.getMonth() !== fin.getMonth() ? `${inicio.getDate()} de ${meses[inicio.getMonth()]}` : `${inicio.getDate()}`;
  return `Del ${desde} al ${fin.getDate()} de ${meses[fin.getMonth()]}${distintoAno ? ` de ${fin.getFullYear()}` : ''}`;
}

export function filasSemana(valor: string, descripciones: readonly string[]): string {
  return dias.map((dia, indice) => {
    const fecha = leerFecha(valor);
    fecha.setDate(fecha.getDate() + indice);
    return `${dia} ${fecha.getDate()} | ${descripciones[indice] ?? ''}`;
  }).join('\n');
}

export function textosLamina(lamina: LaminaModelo, semana: string): StudioText {
  const texto = { ...emptyText };
  for (const [campo, fuente] of Object.entries(lamina.textos)) {
    texto[campo as FieldId] = fuente.origen === 'fijo' ? fuente.valor : fuente.origen === 'generado' ? intervaloSemana(semana) : filasSemana(semana, fuente.dias.map(lineas => lineas.join(' · ')));
  }
  return texto;
}

/** Al cambiar de semana se conservan las descripciones revisables y se regeneran las cabeceras. */
export function actualizarSemana(lamina: LaminaModelo, texto: StudioText, semana: string): StudioText {
  const siguiente = { ...texto };
  for (const [campo, fuente] of Object.entries(lamina.textos)) {
    if (fuente.origen === 'generado') siguiente[campo as FieldId] = intervaloSemana(semana);
    if (fuente.origen === 'precargado') {
      const filas = texto[campo as FieldId].split('\n');
      const descripciones = filas.slice(0, 7).map(fila => fila.includes('|') ? fila.slice(fila.indexOf('|') + 1).trim() : fila.trim());
      siguiente[campo as FieldId] = [filasSemana(semana, descripciones), ...filas.slice(7)].join('\n');
    }
  }
  return siguiente;
}

export function nombreSerie(modelo: Modelo, lamina: LaminaModelo, semana: string): string {
  return `${semana}_${modelo.nombreArchivo}_${lamina.sufijo}.png`;
}
