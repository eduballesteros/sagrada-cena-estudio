/** Catálogo único: la miniatura comparte el identificador del fondo. */
export const fondos = [
  { id: 'capilla-sacramental', tipo: 'foto-oscura', nombre: 'Capilla Sacramental de Los Terceros', ruta: '/images/terceros/capilla-sacramental.webp' },
  { id: 'subterraneo-luto', tipo: 'foto-oscura', nombre: 'Nuestra Señora del Subterráneo · luto', ruta: '/images/fondos/subterraneo-luto.webp' },
  { id: 'cristo-humildad-paciencia-espalda', tipo: 'foto-oscura', nombre: 'Cristo de la Humildad y Paciencia · de espaldas', ruta: '/images/fondos/cristo-humildad-paciencia-espalda.webp' },
  { id: 'paso-sagrada-cena-nazarenos', tipo: 'foto-oscura', nombre: 'Paso de la Sagrada Cena entre nazarenos', ruta: '/images/fondos/paso-sagrada-cena-nazarenos.webp' },
  { id: 'senor-sagrada-cena-contraluz', tipo: 'foto-oscura', nombre: 'Señor de la Sagrada Cena · contraluz', ruta: '/images/fondos/senor-sagrada-cena-contraluz.webp' },
  { id: 'yeserias-los-terceros', tipo: 'foto-clara', nombre: 'Yeserías de Los Terceros', ruta: '/images/fondos/yeserias-los-terceros.webp' },
  { id: 'monograma-mariano-los-terceros', tipo: 'foto-clara', nombre: 'Monograma mariano · Los Terceros', ruta: '/images/fondos/monograma-mariano-los-terceros.webp' },
  // Textura sin fotografía (sin autoría que acreditar), generada con los burdeos de variables.css.
  { id: 'damasco-burdeos', tipo: 'textura', nombre: 'Damasco burdeos', ruta: '/images/fondos/damasco-burdeos.webp' },
] as const;

export type Fondo = typeof fondos[number];
export const fondoPredeterminado = fondos[0];
/** Resuelve solo recursos del catálogo; un archivo propio conserva el tratamiento histórico. */
export function tipoFondo(ruta: string): 'foto-oscura' | 'foto-clara' | 'textura' {
  const fondo = fondos.find(item => ruta.endsWith(item.ruta));
  return fondo && 'tipo' in fondo ? fondo.tipo : 'foto-oscura';
}
export function miniaturaFondo(fondo: Fondo) {
  return `/images/fondos/miniaturas/${fondo.id}.webp`;
}
