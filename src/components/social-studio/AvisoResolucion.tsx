import type { ResultadoDibujo } from './cajas';
import type { ResolucionImagen } from './remuestreo';
import styles from './SocialStudio.module.css';

/** Información separada de las incidencias que bloquean la descarga. */
export function AvisoResolucion({ resultado, escala = 1 }: { resultado: unknown; escala?: number }) {
  const peor = (resultado as Partial<ResultadoDibujo> | undefined)?.resoluciones?.map<ResolucionImagen>(item => ({
    ...item, factorAmpliacion: item.factorAmpliacion * escala,
    recomendados: [Math.ceil(item.nativos[0] * item.factorAmpliacion * escala), Math.ceil(item.nativos[1] * item.factorAmpliacion * escala)],
  })).reduce<ResolucionImagen | undefined>((maximo, item) => !maximo || item.factorAmpliacion > maximo.factorAmpliacion ? item : maximo, undefined);
  if (!peor || peor.factorAmpliacion <= 1.25) return null;
  return <p role="status" className={styles.notice}>
    {escala > 1 && 'En alta resolución (2×): '}
    {peor.factorAmpliacion > 1.6 ? 'Esta imagen se amplía mucho y puede verse borrosa.' : 'Esta imagen puede perder nitidez al descargar.'} Para este encuadre de {peor.recurso}, usa un original de al menos {peor.recomendados[0]} × {peor.recomendados[1]} píxeles (el actual tiene {peor.nativos[0]} × {peor.nativos[1]}). Reduce el zoom o elige el archivo original sin comprimir por WhatsApp. Puedes descargar igualmente.
  </p>;
}
