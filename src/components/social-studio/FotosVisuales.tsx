import { SeccionEditor } from './SeccionEditor';
import CampoImagen from './CampoImagen';
import type { ImagenTrabajo } from './imagenes-locales';
import type { EncuadreFoto } from './encuadre';
import styles from './SocialStudio.module.css';

export function FotosVisuales({ fotos, nombres, activa, seleccionar, abrir, retirar, encuadre, cambiar, credito, cambiarCredito, ocupado }: {
  fotos: (ImagenTrabajo | null)[]; nombres: string[]; activa: number; seleccionar: (pos: number) => void;
  abrir: (pos: number, archivo?: File) => void; retirar: (pos: number) => void;
  encuadre: EncuadreFoto; cambiar: (valor: EncuadreFoto) => void;
  credito: string; cambiarCredito: (valor: string) => void; ocupado: boolean;
}) {
  return <SeccionEditor seccion="fotografia" titulo={<>Fotografías y encuadres de esta lámina</>} resumen={fotos.some(Boolean) ? `${fotos.filter(Boolean).length} fotos · zoom ${encuadre.zoom.toLocaleString('es-ES')}` : 'Falta la foto'} className={styles.fieldset} disabled={ocupado}>
    <div className={styles.slideSelector} role="group" aria-label="Fotografía que se encuadra">{fotos.map((_, pos) => <button key={pos} type="button" className={styles.secondary} aria-pressed={activa === pos} onClick={() => seleccionar(pos)}>Foto {pos + 1}{fotos[pos] ? '' : ' · Pendiente'}</button>)}</div>
    <p className={styles.help}>Selecciona una posición para mover esa foto en la vista previa. Cada posición conserva su encuadre en cada formato.</p>
    <div className={styles.dropzone} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const archivo = e.dataTransfer.files[0]; if (archivo) abrir(activa, archivo); }}>
      <strong>Fotografía {activa + 1}</strong>
      <CampoImagen presentacion="boton" id="photo" rotulo={`Elegir fotografía ${activa + 1} (obligatoria)`} abrir={archivo => abrir(activa, archivo)} />
      <small>JPG, PNG o WebP · hasta 20 MB · sin subir al servidor</small>
    </div>
    <p className={styles.help}>{nombres[activa] ?? 'Ninguna fotografía seleccionada'}</p>
    <div className={styles.buttonRow}><button type="button" className={styles.secondary} onClick={() => abrir(activa)}>Usar Encarnación · archivo</button><button type="button" className={styles.textButton} disabled={!fotos[activa]} onClick={() => retirar(activa)}>Retirar foto {activa + 1}</button></div>
    {(['zoom', 'positionX', 'positionY'] as const).map(campo => <label key={campo} className={styles.field}>{campo === 'zoom' ? 'Zoom' : campo === 'positionX' ? 'Posición horizontal' : 'Posición vertical'} <output>{encuadre[campo]}{campo === 'zoom' ? '×' : '%'}</output><input type="range" min={campo === 'zoom' ? 1 : 0} max={campo === 'zoom' ? 3 : 100} step={campo === 'zoom' ? .01 : 1} value={encuadre[campo]} disabled={!fotos[activa]} onChange={e => cambiar({ ...encuadre, [campo]: Number(e.target.value) })} /></label>)}
    <label className={styles.field}>Crédito fotográfico (opcional)<input id="credit" maxLength={100} value={credito} onChange={e => cambiarCredito(e.target.value)} /><span className={styles.help}>Crédito común de las fotografías de esta lámina. Incluye las autorías que correspondan.</span></label>
  </SeccionEditor>;
}
