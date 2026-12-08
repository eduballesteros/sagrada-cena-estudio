import { ContextoPublicacion } from './useFichaTrabajo';
import { useContext, useEffect, useState } from 'react';
import { generarPublicacion, type LaminaPublicacion } from './textos-publicacion';
import styles from './SocialStudio.module.css';

export default function TextoPublicacion({ laminas, onEditar }: { laminas: LaminaPublicacion[]; onEditar: () => void }) {
  const generado = generarPublicacion(laminas);
  const origen = JSON.stringify(generado);
  const contexto = useContext(ContextoPublicacion);
  const [locales, setLocales] = useState<Record<string, { texto: string; origen: string }>>({});
  const ediciones = contexto?.ediciones ?? locales, setEdiciones = contexto?.editar ?? setLocales;
  const [estado, setEstado] = useState('');
  useEffect(() => {
    if (!contexto) return;
    contexto.capturar({ pie: { texto: generado.pie, origen }, ...Object.fromEntries(generado.alternativos.map((texto, i) => ['alt-' + i, { texto, origen }])), ...ediciones });
  }, [contexto, generado, origen, ediciones]);
  const cambiado = Object.values(ediciones).some(edicion => edicion.origen !== origen);
  function campo(id: string, etiqueta: string, inicial: string) {
    const valor = ediciones[id]?.texto ?? inicial;
    return <div key={id}><label className={styles.field}>{etiqueta}<textarea aria-label={etiqueta} rows={7} value={valor} onChange={evento => { setEdiciones(anterior => ({ ...anterior, [id]: { texto: evento.target.value, origen } })); setEstado(''); onEditar(); }} /></label>
      <button type="button" className={styles.secondary} onClick={async () => {
        try { await navigator.clipboard.writeText(valor); setEstado(etiqueta + ' copiado.'); }
        catch { setEstado('No se ha podido copiar. Selecciona el texto y usa el menú del dispositivo o Ctrl+C (⌘C en Mac).'); }
      }}>Copiar {etiqueta.toLocaleLowerCase('es')}</button></div>;
  }
  return <details className={styles.texture}><summary>Texto para Instagram (pie y texto alternativo)</summary>
    <p className={styles.help}>Borrador local con los datos del formulario. Revisa y edita antes de publicar. Se conserva al guardar el proyecto y no se envía a ningún servicio. Completa la descripción de cada fotografía.</p>
    {cambiado && <p role="status" className={styles.notice}>Han cambiado los datos o las láminas. Se conservan tus ediciones; revísalas o regenera el borrador.</p>}
    {campo('pie', 'Pie de publicación', generado.pie)}
    {generado.alternativos.map((valor, indice) => campo('alt-' + indice, `Texto alternativo · lámina ${indice + 1}`, valor))}
    <button type="button" className={styles.secondary} onClick={() => {
      if (Object.keys(ediciones).length && !window.confirm('Se sustituirán tus ediciones por los datos actuales del formulario. ¿Regenerar el borrador?')) return;
      setEdiciones({}); onEditar(); setEstado('Borrador regenerado con los datos actuales.');
    }}>Regenerar borrador</button>
    <p role="status" className={styles.status}>{estado}</p>
  </details>;
}
