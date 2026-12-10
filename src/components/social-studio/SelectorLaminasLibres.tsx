import { useState } from 'react';
import { gruposPlantillas, templates, type Format, type TemplateId } from './model';
import { admiteFormatoLibre, MAX_LAMINAS_LIBRES } from './laminas-libres';
import type { useLaminasLibres } from './useLaminasLibres';
import styles from './SocialStudio.module.css';

export function SelectorLaminasLibres({ libres, formato, incidencias, ocupado }: { libres: ReturnType<typeof useLaminasLibres>; formato: Format; incidencias: string[][]; ocupado: boolean }) {
  const [plantilla, setPlantilla] = useState<TemplateId>('M01');
  const compatible = admiteFormatoLibre({ template: plantilla, variant: 0 }, formato);
  return <fieldset className={styles.fieldset} disabled={ocupado}>
    <legend>Láminas del proyecto libre</legend>
    <nav className={`${styles.slideSelector} ${styles.laminasLibres}`} aria-label="Láminas de composición libre">
      {libres.laminas.map((lamina, i) => <button id={`lamina-libre-${i}`} type="button" className={styles.secondary} key={i} aria-current={libres.activa === i ? 'step' : undefined} onClick={() => libres.elegir(i)}>Lámina {i + 1} · {lamina.datos.template}{incidencias[i]?.length ? ' · Revisar' : ''}</button>)}
    </nav>
    <p className={styles.help}>{libres.laminas.length} de {MAX_LAMINAS_LIBRES} láminas. Todas comparten el formato {formato === '4-5' ? '4:5' : '9:16'}. Cada una conserva sus textos, imágenes y encuadre.</p>
    <label className={styles.field}>Plantilla para la nueva lámina<select value={plantilla} onChange={e => setPlantilla(e.target.value as TemplateId)}>{gruposPlantillas.map(grupo => <optgroup key={grupo.nombre} label={grupo.nombre}>{templates.filter(t => (grupo.ids as readonly string[]).includes(t.id)).map(t => <option key={t.id} value={t.id}>{t.id} · {t.name}</option>)}</optgroup>)}</select></label>
    {!compatible && <p className={styles.notice} role="status">{plantilla} no admite el formato del proyecto. Elige otra plantilla o cambia el formato común antes de añadirla.</p>}
    <div className={styles.buttonRow}>
      <button type="button" className={styles.secondary} disabled={!compatible || libres.laminas.length >= MAX_LAMINAS_LIBRES} onClick={() => libres.anadir(plantilla)}>Añadir lámina</button>
      <button type="button" className={styles.secondary} disabled={libres.laminas.length >= MAX_LAMINAS_LIBRES} onClick={libres.duplicar}>Duplicar lámina</button>
      <button type="button" className={styles.secondary} disabled={libres.laminas.length === 1} onClick={libres.eliminar}>Eliminar lámina</button>
      <button type="button" className={styles.secondary} disabled={libres.activa === 0} onClick={() => libres.mover(-1)}>Mover antes</button>
      <button type="button" className={styles.secondary} disabled={libres.activa === libres.laminas.length - 1} onClick={() => libres.mover(1)}>Mover después</button>
    </div>
  </fieldset>;
}
