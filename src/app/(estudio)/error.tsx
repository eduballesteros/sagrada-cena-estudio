'use client';

import Link from 'next/link';
import styles from './estado.module.css';

export default function ErrorEstudio({ retry }: { error: unknown; retry: () => void }) {
  return <main className={styles.pagina}><section className={styles.contenido}>
    <p className={styles.firma}>SAGRADA CENA | SEVILLA</p>
    <h1 className={styles.titulo}>No se ha podido abrir el Estudio</h1>
    <p>Se ha producido un error. Puedes reintentarlo o volver a la pantalla de inicio.</p>
    <div className={styles.acciones}><button onClick={retry}>Reintentar</button><Link href="/">Volver al inicio</Link></div>
  </section></main>;
}
