import { titularesCulto } from './modelos';
import { SEDE_CANONICA } from './model';

/** Glosario cerrado: nombres presentes en modelos.ts, model.ts y api/ia/texto/route.ts. */
export const glosarioIdentidad = [
  ...titularesCulto, SEDE_CANONICA,
  'Nuestra Señora de Consolación', 'Nuestra Señora', 'Consolación', 'Los Terceros',
  'Iglesia de Ntra. Sra. de Consolación (Los Terceros)',
  'Hermandad Sacramental de la Sagrada Cena',
  'Hermandad de la Sagrada Cena de Sevilla',
  'Sagrado Decreto de la Sagrada Cena',
];
export const excepcionesIdentidad = [
  'Señor', 'Sagrado Decreto', 'Hermandad', 'Hermandad Sacramental',
];
export const erratasIdentidad = [
  { patron: /\bSemana santa\b/gu, propuesta: 'Semana Santa', regla: 'Nombre propio' },
  { patron: /\bhermandad(?=\s+(?:Sacramental\s+)?de\s+(?:la\s+)?Sagrada Cena\b)/gu, propuesta: 'Hermandad', regla: 'Nombre institucional' },
  { patron: / {2,}/gu, propuesta: ' ', regla: 'Dobles espacios' },
  { patron: / +(?=[,.;:!?])/gu, propuesta: '', regla: 'Espacio antes de puntuación' },
  { patron: /"([^"\n]+)"/gu, propuesta: (valor: string) => '«' + valor.slice(1, -1) + '»', regla: 'Comillas españolas' },
];

export type AvisoIdentidad = { inicio: number; fin: number; fragmento: string; propuesta: string; regla: string };
const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sinTildes = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '');
function patronNombre(nombre: string) {
  return sinTildes(nombre).split('').map(letra => ({ a: '[aáàä]', e: '[eéèë]', i: '[iíìï]', o: '[oóòö]', u: '[uúùü]', n: '[nñ]' }[letra.toLowerCase()] ?? escapar(letra))).join('').replace(/ /g, '\\s+');
}

/** Solo propone cambios con posiciones UTF-16; nunca modifica el original. */
export function revisarIdentidad(texto: string): AvisoIdentidad[] {
  const avisos: AvisoIdentidad[] = [];
  const agregar = (inicio: number, fragmento: string, propuesta: string, regla: string) => {
    if (fragmento !== propuesta) avisos.push({ inicio, fin: inicio + fragmento.length, fragmento, propuesta, regla });
  };
  // Primero los nombres largos: una advocación o sede solo produce un aviso.
  const nombres: { inicio: number; fin: number }[] = [];
  for (const nombre of [...glosarioIdentidad].sort((a, b) => b.length - a.length)) {
    for (const m of texto.matchAll(new RegExp('(?<![\\p{L}])' + patronNombre(nombre) + '(?![\\p{L}])', 'giu'))) {
      const inicio = m.index, fin = inicio + m[0].length;
      if (nombres.some(n => inicio < n.fin && fin > n.inicio)) continue;
      nombres.push({ inicio, fin });
      const palabras = nombre.split(' ');
      let palabra = 0;
      const propuesta = m[0].replace(/\S+/gu, () => palabras[palabra++]);
      agregar(inicio, m[0], propuesta, 'Advocación o denominación oficial');
    }
  }
  for (const m of texto.matchAll(/\b(?:de\s+)?[Ll]a Sagrada Cena\b/gu)) {
    const inicio = m.index;
    if (nombres.some(n => inicio < n.fin && inicio + m[0].length > n.inicio)) continue;
    const antes = texto.slice(0, inicio).trimEnd();
    if (/^de\s/.test(m[0]) && excepcionesIdentidad.some(nombre => new RegExp('(?:^|[^\\p{L}])' + patronNombre(nombre) + '$', 'iu').test(antes))) continue;
    agregar(inicio, m[0], /^de\s/.test(m[0]) ? 'de Sagrada Cena' : 'Sagrada Cena', 'Nombre de la Hermandad');
  }
  for (const { patron, propuesta, regla } of erratasIdentidad) {
    for (const m of texto.matchAll(patron)) {
      if (avisos.some(a => m.index < a.fin && m.index + m[0].length > a.inicio)) continue;
      agregar(m.index, m[0], typeof propuesta === 'function' ? propuesta(m[0]) : propuesta, regla);
    }
  }
  return avisos.sort((a, b) => a.inicio - b.inicio);
}

/** Rechaza un aviso desactualizado y sustituye una sola aparición. */
export function aplicarAvisoIdentidad(texto: string, aviso: AvisoIdentidad): string {
  if (texto.slice(aviso.inicio, aviso.fin) !== aviso.fragmento) return texto;
  return texto.slice(0, aviso.inicio) + aviso.propuesta + texto.slice(aviso.fin);
}
