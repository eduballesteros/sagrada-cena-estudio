import Link from 'next/link';
import styles from './estado.module.css';

export default function NoEncontrada() {
  return <main className={styles.pagina}><section className={styles.contenido}>
    <p className={styles.firma}>SAGRADA CENA | SEVILLA</p>
    <h1 className={styles.titulo}>Página no encontrada</h1>
    <p>La dirección solicitada no está disponible en el Estudio de Redes.</p>
    <div className={styles.acciones}><Link href="/">Volver al inicio</Link></div>
  </section></main>;
}
