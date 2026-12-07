/** Catálogo único: la miniatura comparte el identificador del fondo. */
export const fondos = [
  { id: 'capilla-sacramental', nombre: 'Capilla Sacramental de Los Terceros', ruta: '/images/terceros/capilla-sacramental.webp' },
  { id: 'subterraneo-luto', nombre: 'Nuestra Señora del Subterráneo · luto', ruta: '/images/fondos/subterraneo-luto.webp' },
  { id: 'cristo-humildad-paciencia-espalda', nombre: 'Cristo de la Humildad y Paciencia · de espaldas', ruta: '/images/fondos/cristo-humildad-paciencia-espalda.webp' },
  { id: 'paso-sagrada-cena-nazarenos', nombre: 'Paso de la Sagrada Cena entre nazarenos', ruta: '/images/fondos/paso-sagrada-cena-nazarenos.webp' },
  { id: 'senor-sagrada-cena-contraluz', nombre: 'Señor de la Sagrada Cena · contraluz', ruta: '/images/fondos/senor-sagrada-cena-contraluz.webp' },
  { id: 'yeserias-los-terceros', nombre: 'Yeserías de Los Terceros', ruta: '/images/fondos/yeserias-los-terceros.webp' },
  { id: 'monograma-mariano-los-terceros', nombre: 'Monograma mariano · Los Terceros', ruta: '/images/fondos/monograma-mariano-los-terceros.webp' },
  // Textura sin fotografía (sin autoría que acreditar), generada con los burdeos de variables.css.
  { id: 'damasco-burdeos', nombre: 'Damasco burdeos', ruta: '/images/fondos/damasco-burdeos.webp' },
] as const;

export type Fondo = typeof fondos[number];
export const fondoPredeterminado = fondos[0];
export function miniaturaFondo(fondo: Fondo) {
  return `/images/fondos/miniaturas/${fondo.id}.webp`;
}
