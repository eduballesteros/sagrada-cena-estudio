import type { InputHTMLAttributes, Key, ReactNode } from 'react';
import Etiqueta from './Etiqueta';
import styles from './SocialStudio.module.css';

/** Abre un archivo local y permite volver a elegir el mismo archivo. */
export default function CampoImagen({ rotulo, abrir, obligatorio = false, presentacion = 'campo', clave, ...input }: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'accept'> & {
  rotulo: ReactNode; abrir: (archivo: File) => void; obligatorio?: boolean; presentacion?: 'campo' | 'boton'; clave?: Key;
}) {
  const control = <input {...input} key={clave} type="file" accept="image/jpeg,image/png,image/webp" onChange={evento => {
    const archivo = evento.target.files?.[0];
    if (archivo) abrir(archivo);
    evento.target.value = '';
  }} />;
  // La composición libre conserva su etiqueta de botón y su zona de arrastre.
  return presentacion === 'boton'
    ? <label className={styles.fileButton}>{rotulo}{control}</label>
    : <Etiqueta obligatorio={obligatorio} className={styles.field}>{rotulo}{control}</Etiqueta>;
}
