import { useContext, useId, useRef, useState } from 'react';
import { ContextoPublicacion } from './useFichaTrabajo';
import { useSaltoCampo } from './EdicionLienzo';
import { idCampoRevision, type CampoRevision } from './revision-campos';
import { aplicarAvisoIdentidad, revisarIdentidad } from './revision-identidad';
import styles from './SocialStudio.module.css';

type CampoPublicacion = { id: string; texto: string; etiqueta: string; cambiar: (texto: string) => void };

/** Avisos orientativos, locales y sin ninguna conexión con el bloqueo de descarga. */
export default function RevisionIdentidad({ publicacion = [] }: { publicacion?: CampoPublicacion[] }) {
  const contexto = useContext(ContextoPublicacion);
  const enfocar = useSaltoCampo();
  const id = useId();
  const [ignorados, setIgnorados] = useState<Set<string>>(new Set());
  const [mensaje, setMensaje] = useState('');
  const resumen = useRef<HTMLParagraphElement>(null);
  if (!contexto) return null;
  const campos = [
    ...contexto.revision.campos.map(campo => ({ ...campo, clave: JSON.stringify(campo.ruta), cambiar: (texto: string) => contexto.revision.aplicar(campo, texto), destino: () => saltar(campo) })),
    ...publicacion.map(campo => ({ ...campo, ruta: [], clave: campo.id, lamina: campo.id.includes('alt-') ? `Lámina ${Number(campo.id.split('alt-')[1]) + 1}` : 'Publicación', cambiar: campo.cambiar, destino: () => enfocar(campo.id) })),
  ];
  const avisos = campos.flatMap(campo => revisarIdentidad(campo.texto).map(aviso => ({ campo, aviso, clave: JSON.stringify([campo.clave, campo.texto, aviso.inicio, aviso.fin, aviso.propuesta]) }))).filter(aviso => !ignorados.has(aviso.clave));

  function saltar(campo: CampoRevision) {
    contexto!.revision.elegir(campo);
    // Espera al cambio de lámina antes de buscar su control, también en móvil.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      let destino = document.getElementById(idCampoRevision(contexto!.modelo, campo, contexto!.datos));
      if (!destino) {
        const controles = [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('main input:not([type=file]), main textarea')];
        destino = controles.find(c => c.value === campo.texto && !c.id.startsWith('revision-')) ?? null;
      }
      if (destino) {
        if (!destino.id) destino.id = 'revision-campo-' + id.replace(/:/g, '') + '-' + campo.ruta.join('-');
        enfocar(destino.id);
      } else setMensaje('El campo no está visible con la configuración actual. Puedes aplicar la propuesta desde este aviso.');
    }));
  }
  return <section className={styles.texture} aria-labelledby={id}>
    <h3 id={id}>Revisión</h3>
    <p className={styles.help}>Identidad y erratas · revisión local, sin IA ni red. Los avisos no impiden descargar.</p>
    <p ref={resumen} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true">{avisos.length} {avisos.length === 1 ? 'aviso pendiente' : 'avisos pendientes'}. {mensaje}</p>
    {avisos.length > 0 && <ul className={styles.validation}>{avisos.map(({ campo, aviso, clave }) => <li key={clave}>
      <button type="button" className={styles.secondary} onClick={campo.destino}>{campo.lamina} · {campo.etiqueta}</button>
      <p>{aviso.regla}: <q>{aviso.fragmento}</q> → {aviso.propuesta ? <q>{aviso.propuesta}</q> : 'Eliminar el espacio'}</p>
      <div className={styles.buttonRow}>
        <button type="button" className={styles.secondary} aria-label={`Aplicar corrección en ${campo.lamina}, ${campo.etiqueta}: ${aviso.fragmento}`} onClick={() => {
          campo.cambiar(aplicarAvisoIdentidad(campo.texto, aviso));
          setMensaje('Corrección aplicada.'); resumen.current?.focus();
        }}>Aplicar</button>
        <button type="button" className={styles.secondary} aria-label={`Ignorar aviso en ${campo.lamina}, ${campo.etiqueta}: ${aviso.fragmento}`} onClick={() => {
          setIgnorados(anteriores => new Set([...anteriores, clave])); setMensaje('Aviso ignorado durante esta revisión.'); resumen.current?.focus();
        }}>Ignorar</button>
      </div>
    </li>)}</ul>}
  </section>;
}
