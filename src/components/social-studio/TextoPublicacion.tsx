import { ContextoPublicacion } from './useFichaTrabajo';
import { useContext, useEffect, useId, useState } from 'react';
import RevisionIdentidad from './RevisionIdentidad';
import { datosPublicacion, generarPublicacion, type LaminaPublicacion } from './textos-publicacion';
import styles from './SocialStudio.module.css';

export default function TextoPublicacion({ laminas, onEditar }: { laminas: LaminaPublicacion[]; onEditar: () => void }) {
  const generado = generarPublicacion(laminas);
  const origen = JSON.stringify(generado);
  const contexto = useContext(ContextoPublicacion);
  const prefijo = useId();
  const idCampo = (id: string) => prefijo + '-publicacion-' + id;
  const [locales, setLocales] = useState<Record<string, { texto: string; origen: string }>>({});
  const ediciones = contexto?.ediciones ?? locales, setEdiciones = contexto?.editar ?? setLocales;
  const [estado, setEstado] = useState('');
  const [errorIA, setErrorIA] = useState('');
  const [cargandoIA, setCargandoIA] = useState<null | 'mejorar' | 'acortar'>(null);

  useEffect(() => {
    if (!contexto) return;
    contexto.capturar({ pie: { texto: generado.pie, origen }, ...Object.fromEntries(generado.alternativos.map((texto, i) => ['alt-' + i, { texto, origen }])), ...ediciones });
  }, [contexto, generado, origen, ediciones]);

  const cambiado = Object.values(ediciones).some(edicion => edicion.origen !== origen);

  async function asistirPieConIA(accion: 'mejorar' | 'acortar') {
    const actual = (ediciones.pie?.texto ?? generado.pie).trim();
    if (actual.length < 5) {
      setErrorIA('Escribe o genera un pie de publicación de al menos 5 caracteres antes de usar la IA.');
      setEstado('');
      return;
    }

    const contextoTexto = laminas
      .flatMap(lamina => datosPublicacion(lamina))
      .join(' · ')
      .replace(/(?:blob:|data:image\/)\S*/gi, '')
      .slice(0, 1000);

    setCargandoIA(accion);
    setErrorIA('');
    setEstado(accion === 'mejorar' ? 'Mejorando el pie de publicación con IA…' : 'Acortando el pie de publicación con IA…');

    try {
      const respuesta = await fetch('/api/ia/texto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion, texto: actual, contexto: contextoTexto }),
      });
      const datos = (await respuesta.json().catch(() => ({}))) as { texto?: string; error?: string };
      if (!respuesta.ok || !datos.texto) {
        setErrorIA(datos.error ?? 'No se ha podido redactar el pie con IA.');
        setEstado('');
        return;
      }
      setEdiciones(anterior => ({ ...anterior, pie: { texto: datos.texto!, origen } }));
      onEditar();
      setEstado(
        accion === 'mejorar'
          ? 'Pie mejorado con IA. Revisa fechas, horas y nombres antes de publicar.'
          : 'Pie acortado con IA. Revisa que se conserven todos los datos esenciales.',
      );
    } catch {
      setErrorIA('No se ha podido conectar con el servicio de redacción con IA.');
      setEstado('');
    } finally {
      setCargandoIA(null);
    }
  }

  function campo(id: string, etiqueta: string, inicial: string) {
    const valor = ediciones[id]?.texto ?? inicial;
    const esPie = id === 'pie';
    return <div key={id}><label className={styles.field}>{etiqueta}<textarea id={idCampo(id)} aria-label={etiqueta} rows={7} value={valor} onChange={evento => { setEdiciones(anterior => ({ ...anterior, [id]: { texto: evento.target.value, origen } })); setEstado(''); setErrorIA(''); onEditar(); }} /></label>
      <div className={styles.buttonRow}>
        <button type="button" className={styles.secondary} onClick={async () => {
          try { await navigator.clipboard.writeText(valor); setEstado(etiqueta + ' copiado.'); setErrorIA(''); }
          catch { setEstado('No se ha podido copiar. Selecciona el texto y usa el menú del dispositivo o Ctrl+C (⌘C en Mac).'); }
        }}>Copiar {etiqueta.toLocaleLowerCase('es')}</button>
        {esPie && <>
          <button type="button" className={styles.secondary} disabled={Boolean(cargandoIA)} onClick={() => void asistirPieConIA('mejorar')}>
            {cargandoIA === 'mejorar' ? 'Mejorando pie…' : 'Mejorar pie con IA'}
          </button>
          <button type="button" className={styles.secondary} disabled={Boolean(cargandoIA)} onClick={() => void asistirPieConIA('acortar')}>
            {cargandoIA === 'acortar' ? 'Acortando pie…' : 'Acortar pie con IA'}
          </button>
        </>}
      </div></div>;
  }

  const camposPublicacion = [{ id: 'pie', etiqueta: 'Pie de publicación', texto: generado.pie }, ...generado.alternativos.map((texto, i) => ({ id: 'alt-' + i, etiqueta: 'Texto alternativo', texto }))];
  return <><RevisionIdentidad publicacion={camposPublicacion.map(c => ({ ...c, id: idCampo(c.id), texto: ediciones[c.id]?.texto ?? c.texto, cambiar: texto => {
    setEdiciones(anterior => ({ ...anterior, [c.id]: { texto, origen } })); setEstado(''); setErrorIA(''); onEditar();
  } }))} /><details className={styles.texture}><summary>Texto para Instagram (pie y texto alternativo)</summary>
    <p className={styles.help}>Borrador local con los datos del formulario. Revisa y edita antes de publicar. Si usas las ayudas de IA, solo se envía el texto del pie; las fotografías permanecen siempre en este navegador.</p>
    {cambiado && <p role="status" className={styles.notice}>Han cambiado los datos o las láminas. Se conservan tus ediciones; revísalas o regenera el borrador.</p>}
    {campo('pie', 'Pie de publicación', generado.pie)}
    {generado.alternativos.map((valor, indice) => campo('alt-' + indice, `Texto alternativo · lámina ${indice + 1}`, valor))}
    <button type="button" className={styles.secondary} onClick={() => {
      if (Object.keys(ediciones).length && !window.confirm('Se sustituirán tus ediciones por los datos actuales del formulario. ¿Regenerar el borrador?')) return;
      setEdiciones({}); onEditar(); setErrorIA(''); setEstado('Borrador regenerado con los datos actuales.');
    }}>Regenerar borrador</button>
    {errorIA && <p role="alert" className={styles.notice}>{errorIA}</p>}
    <p role="status" className={styles.status}>{estado}</p>
  </details></>;
}
