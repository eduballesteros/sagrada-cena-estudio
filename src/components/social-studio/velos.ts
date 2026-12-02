/** Medio conserva exactamente los parámetros del renderizado anterior. */
export const velos = [
  { id: 'sutil', nombre: 'Sutil', foto: .96, imagenPatrimonial: .12, veloPatrimonial: .88 },
  { id: 'medio', nombre: 'Medio', foto: .88, imagenPatrimonial: .24, veloPatrimonial: .78 },
  { id: 'marcado', nombre: 'Marcado', foto: .80, imagenPatrimonial: .40, veloPatrimonial: .65 },
] as const;
export type NivelVelo = typeof velos[number]['id'];
export function parametrosVelo(nivel: NivelVelo = 'medio') {
  return velos.find(velo => velo.id === nivel)!;
}
