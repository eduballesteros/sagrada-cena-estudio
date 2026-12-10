import { SeccionEditor } from './SeccionEditor';
import { useRef, useState } from 'react';
import Etiqueta from './Etiqueta';
import { cargaCancelada, imageError, liberarImagen, useImagenesLocales, type ImagenTrabajo } from './imagenes-locales';
import styles from './SocialStudio.module.css';

type Opcion = 'ninguno' | 'escudo' | 'propio';

/** Control común del símbolo de fondo: devuelve la imagen elegida y el bloque del formulario.
 *  El símbolo propio se abre solo en este navegador, como las fotografías. */
export function useFiligrana(escudo: ImagenTrabajo | undefined, abrirFoto: (archivo: File) => Promise<ImagenTrabajo>, patrimonio = false) {
  const [opcion, setOpcion] = useState<Opcion>('ninguno');
  const [propio, setPropio] = useState<ImagenTrabajo | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const solicitud = useRef(0);
  useImagenesLocales([propio]);
  const imagen = opcion === 'escudo' ? escudo ?? null : opcion === 'propio' ? propio : null;

  async function cargar(archivo?: File) {
    if (!archivo) return;
    const numero = ++solicitud.current;
    setCargando(true);
    setError('');
    try {
      const nueva = await abrirFoto(archivo);
      if (numero === solicitud.current) setPropio(nueva); else liberarImagen(nueva);
    } catch (razon) {
      if (numero === solicitud.current && !cargaCancelada(razon)) setError(imageError(razon) + ' Se conserva el símbolo anterior.');
    } finally { if (numero === solicitud.current) setCargando(false); }
  }

  function reiniciar() {
    ++solicitud.current;
    setOpcion('ninguno'); setPropio(null); setError(''); setCargando(false);
  }

  const control = <SeccionEditor seccion="SelectorFiligrana-1" resumen={imagen ? 'Mostrar símbolo' : 'No mostrar'} titulo={<>Símbolo de fondo (filigrana)</>} className={styles.fieldset}>
    {patrimonio && <p className={styles.help}>Con fondo patrimonial se omite la filigrana para evitar solapes. La selección se conserva y vuelve a verse al elegir fondo liso.</p>}
    <Etiqueta className={styles.field}>Símbolo<select aria-label="Símbolo de fondo" value={opcion} onChange={evento => setOpcion(evento.target.value as Opcion)}>
      <option value="ninguno">Ninguno</option>
      <option value="escudo">Escudo de la Hermandad</option>
      <option value="propio">Subir un símbolo propio (PNG o JPG)</option>
    </select></Etiqueta>
    {opcion === 'propio' && <Etiqueta className={styles.field}>Elegir símbolo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={evento => { void cargar(evento.target.files?.[0]); evento.target.value = ''; }} /></Etiqueta>}
    {opcion === 'propio' && !propio && !error && <p className={styles.help}>Elige la imagen del símbolo. Hasta entonces no se dibuja nada.</p>}
    {error && <p role="alert" className={styles.notice}>{error}</p>}
    <p className={styles.help}>Se dibuja muy suave en el centro del fondo y no resta legibilidad. Usa solo símbolos oficiales de la Hermandad (por ejemplo, el anagrama mariano o el emblema eucarístico), mejor sobre fondo transparente.</p>
  </SeccionEditor>;

  return { cargando, propio, recuperarPropio: (imagen: ImagenTrabajo | null) => setPropio(imagen), opcion, restaurar: (valor: Opcion) => { reiniciar(); setOpcion(valor); }, imagen, activa: !!imagen, control, clave: JSON.stringify([opcion, propio?.src]), reiniciar };
}
