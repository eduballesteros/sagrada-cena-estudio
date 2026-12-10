import type { ResultadoDibujo } from './cajas';
import type { ResolucionImagen } from './remuestreo';
import styles from './SocialStudio.module.css';

/** Información separada de las incidencias que bloquean la descarga. */
export function AvisoResolucion({ resultado, escala = 1 }: { resultado: unknown; escala?: number }) {
  const ampliadas = (resultado as Partial<ResultadoDibujo> | undefined)?.resoluciones?.map<ResolucionImagen>(item => ({
    ...item, factorAmpliacion: item.factorAmpliacion * escala,
    recomendados: [Math.ceil(item.nativos[0] * item.factorAmpliacion * escala), Math.ceil(item.nativos[1] * item.factorAmpliacion * escala)],
  })).filter(item => item.factorAmpliacion > 1);
  if (!ampliadas?.length) return null;
  return <div role="status" className={styles.notice}>{ampliadas.map((peor, indice) => <p key={indice}>
    {escala > 1 && 'En alta resolución (2×): '}
    {peor.recurso}: {peor.factorAmpliacion > 1.6 ? 'ampliación fuerte; puede verse borrosa.' : peor.factorAmpliacion > 1.25 ? 'puede perder nitidez al descargar.' : 'ampliación leve.'} Este encuadre necesita {peor.recomendados[0]} × {peor.recomendados[1]} píxeles (imagen de trabajo: {peor.nativos[0]} × {peor.nativos[1]}). Al descargar se intentará recuperar el original conservado si aporta más píxeles; si no es posible, se indicará que se ha usado la imagen de trabajo. Puedes reducir el zoom o descargar igualmente.
  </p>)}</div>;
}
