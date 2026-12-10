import { SeccionEditor } from './SeccionEditor';
import Etiqueta from './Etiqueta';
import { useState } from 'react';
import { nuevaSeccion, tiposSeccion, type Seccion, type TipoSeccion } from './secciones';
import styles from './SocialStudio.module.css';

export default function SectionEditor({ nombre, prefijo, secciones, originales, descripcion, onChange }: {
  nombre: string; prefijo: string; secciones: Seccion[]; originales: Seccion[]; horario: string; descripcion?: string; onChange: (secciones: Seccion[]) => void;
}) {
  const [tipo, setTipo] = useState<TipoSeccion>('otro');
  const foco = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());
  function editar(indice: number, cambio: Partial<Seccion>) {
    onChange(secciones.map((item, i) => i === indice ? { ...item, ...cambio } : item));
  }
  function mover(indice: number, desplazamiento: number) {
    const copia = [...secciones];
    [copia[indice], copia[indice + desplazamiento]] = [copia[indice + desplazamiento], copia[indice]];
    onChange(copia); foco(`${prefijo}-${secciones[indice].id}-titulo`);
  }
  return <SeccionEditor seccion="SectionEditor-1" resumen={`${secciones.length} secciones`} titulo={<>Secciones de {nombre}</>} className={styles.fieldset} id={prefijo} tabIndex={-1} aria-describedby={descripcion}>
    <ol className={styles.sections}>
      {secciones.map((seccion, indice) => {
        const id = `${prefijo}-${seccion.id}`;
        const base = nuevaSeccion(seccion.tipo, seccion.id);
        const original = originales.find(item => item.id === seccion.id) ?? { ...base, texto: '' };
        const cambiado = seccion.titulo !== original.titulo || seccion.texto !== original.texto || seccion.tipo !== original.tipo;
        const contexto = `sección ${indice + 1} de ${nombre}`;
        return <li key={seccion.id}>
          <Etiqueta className={styles.field}>Tipo de {contexto}<select value={seccion.tipo} onChange={event => {
            const nuevo = nuevaSeccion(event.target.value as TipoSeccion, seccion.id);
            editar(indice, { tipo: nuevo.tipo, titulo: nuevo.titulo, historica: undefined });
          }}>{tiposSeccion.map(item => <option key={item.tipo} value={item.tipo}>{item.titulo}</option>)}</select></Etiqueta>
          <Etiqueta className={styles.field}>Título del acto de {contexto}<input id={id + '-titulo'} value={seccion.titulo} onChange={event => editar(indice, { titulo: event.target.value })} /></Etiqueta>
          <Etiqueta className={styles.field}>Descripción del acto de {contexto}<textarea id={id + '-texto'} value={seccion.texto} rows={2} onChange={event => editar(indice, { texto: event.target.value })} /></Etiqueta>
          <div className={styles.buttonRow}>
            <button type="button" className={styles.secondary} disabled={indice === 0} aria-label={`Subir ${contexto}`} onClick={() => mover(indice, -1)}>Subir</button>
            <button type="button" className={styles.secondary} disabled={indice === secciones.length - 1} aria-label={`Bajar ${contexto}`} onClick={() => mover(indice, 1)}>Bajar</button>
            <button type="button" className={styles.secondary} aria-label={`Quitar ${contexto}`} onClick={() => {
              onChange(secciones.filter(item => item.id !== seccion.id));
              const siguiente = secciones[indice + 1] ?? secciones[indice - 1];
              foco(siguiente ? `${prefijo}-${siguiente.id}-titulo` : prefijo + '-tipo');
            }}>Quitar</button>
            {cambiado && <button type="button" className={styles.secondary} aria-label={`Restaurar texto del modelo: ${contexto}`} onClick={() => {
              editar(indice, { ...original }); foco(id + '-texto');
            }}>Restaurar texto del modelo</button>}
          </div>
        </li>;
      })}
    </ol>
    <Etiqueta className={styles.field}>Tipo de nueva sección de {nombre}<select id={prefijo + '-tipo'} value={tipo} onChange={event => setTipo(event.target.value as TipoSeccion)}>{tiposSeccion.map(item => <option key={item.tipo} value={item.tipo}>{item.titulo}</option>)}</select></Etiqueta>
    <button type="button" className={styles.secondary} aria-label={`Añadir acto a ${nombre}`} onClick={() => {
      const nueva = nuevaSeccion(tipo);

      onChange([...secciones, nueva]); foco(`${prefijo}-${nueva.id}-titulo`);
    }}>Añadir acto</button>
  </SeccionEditor>;
}
