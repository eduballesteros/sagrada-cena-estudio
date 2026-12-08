import type { useCambioTrabajo } from './CambioTrabajo';
import { emptyText } from './model';
import { programaInicial } from './culto-programa';
import styles from './SocialStudio.module.css';

// Lista solicitada en M06; estructura del programa y textos genéricos de los modelos actuales.
export const actosFrecuentes = ['Triduo', 'Quinario', 'Besamanos', 'Función principal', 'Misa de Hermandad', 'Cabildo General'] as const;
export function estructuraActo(nombre: string) {
  const numeroDias = nombre === 'Triduo' ? 3 : nombre === 'Quinario' ? 5 : 1;
  return {
    texto: { ...emptyText, eyebrow: nombre },
    programa: numeroDias > 1 ? { ...programaInicial(), dias: Array.from({ length: numeroDias }, (_, i) => ({ id: 'dia-' + (i + 1), dia: '', actos: '' })) } : null,
  };
}
export default function PlantillaActo({ cambio, aplicar }: { cambio: ReturnType<typeof useCambioTrabajo>; aplicar: (nombre: string) => void }) {
  return <label className={styles.field}>Plantilla de acto frecuente<select aria-label="Plantilla de acto frecuente" value="" onChange={evento => {
    const nombre = evento.target.value;
    if (nombre) cambio.solicitar('la plantilla ' + nombre, () => aplicar(nombre), evento.currentTarget, 'Se sustituirán los textos del acto y el programa por la estructura de la plantilla. Se conservan las imágenes y los ajustes visuales. Guarda antes una ficha si quieres conservar los textos actuales.');
  }}>
    <option value="">Sin plantilla · completar a mano</option>
    {actosFrecuentes.map(nombre => <option key={nombre}>{nombre}</option>)}
  </select><span className={styles.help}>Opcional. Sustituye los textos por una estructura vacía del acto. Completa fechas, horas, predicador y lugar con datos confirmados.</span></label>;
}
