import { useState } from 'react';
import { duracionBanner, type Banners, type EstadoBanner, type MensajeBanner, type Orden } from './protocolo';
import styles from './directo.module.css';

export default function PanelBanners({ enviar, conectado, estado }: { enviar: (orden: Orden) => void; conectado: boolean; estado?: EstadoBanner }) {
  const [cfg, setCfg] = useState<Banners>({ messages: [{ title: '', text: '' }], loop: true, position: 'inferior' });
  const [ids, setIds] = useState(['primero']);
  const valido = cfg.messages.length > 0 && cfg.messages.every(item => item.text.trim());
  function actualizar(nueva: Banners) {
    setCfg(nueva);
    // Los borradores vacíos permanecen en el panel; nunca interrumpen la emisión.
    if (nueva.messages.every(item => item.text.trim())) enviar({ type: 'bn:update', cfg: nueva });
  }
  function editar(indice: number, cambio: Partial<MensajeBanner>) { actualizar({ ...cfg, messages: cfg.messages.map((m, j) => j === indice ? { ...m, ...cambio } : m) }); }
  function mover(indice: number, paso: number) {
    const messages = [...cfg.messages], claves = [...ids];
    [messages[indice], messages[indice + paso]] = [messages[indice + paso], messages[indice]];
    [claves[indice], claves[indice + paso]] = [claves[indice + paso], claves[indice]];
    setIds(claves); actualizar({ ...cfg, messages });
  }
  return <>
    <p className={styles.ayuda}>Hasta 100 mensajes de 1200 caracteres. Duración automática: 4 s + 0,06 s por carácter. Los cambios completos se aplican en antena.</p>
    {cfg.messages.map((item, i) => <fieldset key={ids[i]}><legend>Mensaje {i + 1}</legend>
      <label>Título del mensaje {i + 1} (opcional)<input maxLength={120} value={item.title ?? ''} onChange={e => editar(i, { title: e.target.value })} /></label>
      <label>Texto del mensaje {i + 1}<textarea aria-label={`Texto del mensaje ${i + 1}`} rows={4} maxLength={1200} value={item.text} onChange={e => editar(i, { text: e.target.value })} /></label>
      <label>Duración del mensaje {i + 1} (s; vacío = automática)<input type="number" min={1} max={3600} step="0.1" placeholder={duracionBanner({ ...item, duration: undefined }).toFixed(1)} value={item.duration ?? ''} onChange={e => editar(i, { duration: e.target.value === '' ? undefined : Math.max(1, Math.min(3600, Number(e.target.value) || 1)) })} /></label>
      <div className={styles.acciones}>
        <button disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir mensaje ${i + 1}`}>↑</button>
        <button disabled={i === cfg.messages.length - 1} onClick={() => mover(i, 1)} aria-label={`Bajar mensaje ${i + 1}`}>↓</button>
        <button onClick={() => { setIds(ids.filter((_, j) => j !== i)); actualizar({ ...cfg, messages: cfg.messages.filter((_, j) => j !== i) }); }} aria-label={`Borrar mensaje ${i + 1}`}>Borrar</button>
      </div>
    </fieldset>)}
    <button disabled={cfg.messages.length >= 100} onClick={() => { setIds([...ids, crypto.randomUUID()]); actualizar({ ...cfg, messages: [...cfg.messages, { text: '' }] }); }}>Añadir mensaje</button>
    <label>Posición del banner<select aria-label="Posición del banner" value={cfg.position} onChange={e => actualizar({ ...cfg, position: e.target.value as Banners['position'] })}>
      <option value="inferior">Inferior</option><option value="derecha">Lateral derecha</option><option value="espera">Pantalla completa · En espera</option>
    </select></label>
    <label className={styles.casilla}><input type="checkbox" checked={cfg.loop} onChange={e => actualizar({ ...cfg, loop: e.target.checked })} />Bucle de banners</label>
    <p role="status">Banner: {conectado ? estado?.active ? `${estado.paused ? 'en pausa' : 'en marcha'} · mensaje ${estado.index + 1}` : 'oculto' : 'estado sin confirmar'}</p>
    <div className={styles.acciones}>
      <button disabled={!conectado || !valido} onClick={() => enviar({ type: 'bn:start', cfg })}>Iniciar banners</button>
      <button disabled={!conectado || !estado?.active} onClick={() => enviar({ type: 'bn:pause' })}>{estado?.paused ? 'Reanudar banners' : 'Pausar banners'}</button>
      <button disabled={!conectado || !estado?.active} onClick={() => enviar({ type: 'bn:prev' })}>Anterior</button>
      <button disabled={!conectado || !estado?.active} onClick={() => enviar({ type: 'bn:next' })}>Siguiente</button>
      <button onClick={() => enviar({ type: 'bn:stop' })}>Ocultar banners</button>
    </div>
  </>;
}
