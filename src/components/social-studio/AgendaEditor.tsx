import { SeccionEditor } from './SeccionEditor';
import { useState } from 'react';
import styles from './SocialStudio.module.css';

/** Conserva la serialización histórica: las ayudas y etiquetas nunca forman parte del valor. */
export default function AgendaEditor({ valor, onChange, etiqueta, id = 'texto-rows', descripcion, invalido }: { valor: string; onChange: (valor: string) => void; etiqueta: string; id?: string; descripcion?: string; invalido?: boolean }) {
  const leer = (contenido: string) => contenido ? contenido.split('\n').map(linea => { const corte = linea.indexOf('|'); return { dia: corte < 0 ? linea : linea.slice(0, corte).trim(), descripcion: corte < 0 ? '' : linea.slice(corte + 1).trim() }; }) : [];
  const [estado, setEstado] = useState(() => ({ valor, filas: leer(valor) }));
  if (estado.valor !== valor) setEstado({ valor, filas: leer(valor) });
  const filas = estado.valor === valor ? estado.filas : leer(valor);
  const foco = (indice: number) => requestAnimationFrame(() => document.getElementById(`${id}-${indice}-dia`)?.focus());
  function guardar(nuevas: typeof filas) { const serializado = nuevas.map(fila => `${fila.dia} | ${fila.descripcion}`).join('\n'); setEstado({ valor: serializado, filas: nuevas }); onChange(serializado); }
  return <SeccionEditor seccion="AgendaEditor-1" resumen={`${filas.length} actos`} titulo={<>{etiqueta} (obligatorio)</>} id={id} tabIndex={-1} className={styles.fieldset} aria-label={etiqueta + ' (obligatorio)'} aria-describedby={descripcion} aria-invalid={invalido}>
    <p className={styles.help}>Añade un acto por fila con día y descripción. Ambos son obligatorios en cada fila. No necesitas escribir separadores.</p>
    <ol className={styles.sections}>{filas.map((fila, indice) => <li key={indice}>
      <label className={styles.field}>Día del acto {indice + 1} (obligatorio)<input id={`${id}-${indice}-dia`} required value={fila.dia} onChange={evento => guardar(filas.map((item, i) => i === indice ? { ...item, dia: evento.target.value } : item))} /></label>
      <label className={styles.field}>Descripción del acto {indice + 1} (obligatorio)<input required value={fila.descripcion} onChange={evento => guardar(filas.map((item, i) => i === indice ? { ...item, descripcion: evento.target.value } : item))} /></label>
      <div className={styles.buttonRow}>{[-1, 1].map(salto => <button key={salto} type="button" className={styles.secondary} disabled={indice + salto < 0 || indice + salto >= filas.length} aria-label={`${salto < 0 ? 'Subir' : 'Bajar'} acto ${indice + 1}`} onClick={() => { const nuevas = [...filas]; [nuevas[indice], nuevas[indice + salto]] = [nuevas[indice + salto], nuevas[indice]]; guardar(nuevas); foco(indice + salto); }}>{salto < 0 ? 'Subir' : 'Bajar'}</button>)}
        <button type="button" className={styles.secondary} aria-label={`Quitar acto ${indice + 1}`} onClick={() => { guardar(filas.filter((_, i) => i !== indice)); if (filas.length > 1) foco(Math.max(0, indice - 1)); else requestAnimationFrame(() => document.getElementById(id + '-anadir')?.focus()); }}>Quitar</button></div>
    </li>)}</ol>
    <button id={id + '-anadir'} type="button" className={styles.secondary} onClick={() => { guardar([...filas, { dia: '', descripcion: '' }]); foco(filas.length); }}>Añadir acto</button>
    <details><summary>Pegar sintaxis con | (opcional)</summary><label className={styles.field}>Filas en formato día | descripción (opcional)<textarea aria-describedby={id + '-sintaxis'} value={valor} onChange={evento => { onChange(evento.target.value); }} /></label><p id={id + '-sintaxis'} className={styles.help}>Una fila por acto. Las filas consecutivas con el mismo día se agrupan en la agenda semanal; * al inicio de la descripción destaca el acto.</p></details>
  </SeccionEditor>;
}
