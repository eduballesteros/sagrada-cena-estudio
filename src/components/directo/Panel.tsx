'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ACENTOS, CANAL, ESTILO_INICIAL, FONDOS, TINTAS, esMensaje, focoEditable, type Estilo, type Mosca, type Orden, type Respuesta, type Rotulo } from './protocolo';
import styles from './directo.module.css';

const PESTANAS = ['Rótulos', 'Créditos', 'Mosca', 'Estilo'] as const;
const NOMBRES_COLOR = { 'burgundy-band': 'Burdeos banda', 'burgundy-deep': 'Burdeos profundo', 'burgundy-darker': 'Burdeos nocturno', 'on-dark': 'Crema', white: 'Blanco', 'gold-light': 'Oro claro', gold: 'Oro' };
type Fila = Rotulo & { id: string };
export default function Panel() {
  const [pestana, setPestana] = useState<typeof PESTANAS[number]>('Rótulos');
  const [filas, setFilas] = useState<Fila[]>([{ id: 'primero', title: '', sub: '' }]);
  const [auto, setAuto] = useState(0);
  const [estilo, setEstilo] = useState<Estilo>(ESTILO_INICIAL);
  const [mosca, setMosca] = useState<Mosca>({ on: false, text: 'La Cena TV' });
  const [conectado, setConectado] = useState(false);
  const [error, setError] = useState('');
  const [antena, setAntena] = useState<Extract<Respuesta, { type: 'status' }> | null>(null);
  const canal = useRef<BroadcastChannel | null>(null);
  const actuales = useRef({ estilo, mosca });
  const enviar = useCallback((orden: Orden) => { canal.current?.postMessage(orden); }, []);

  useEffect(() => {
    actuales.current = { estilo, mosca };
    enviar({ type: 'style', style: estilo });
    enviar({ type: 'bug', bug: mosca });
  }, [estilo, mosca, enviar]);

  useEffect(() => {
    let ultimoPong = 0;
    let primero = true;
    let bc: BroadcastChannel;
    try { bc = new BroadcastChannel(CANAL); }
    catch {
      const aviso = setTimeout(() => setError('Este navegador no permite la comunicación local de directo.'), 0);
      return () => clearTimeout(aviso);
    }
    canal.current = bc;
    const sincronizar = () => {
      enviar({ type: 'style', style: actuales.current.estilo });
      enviar({ type: 'bug', bug: actuales.current.mosca });
    };
    bc.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (!esMensaje(data)) return;
      if (data.type === 'hello') { sincronizar(); enviar({ type: 'ping' }); }
      if (data.type === 'pong') {
        ultimoPong = Date.now();
        setConectado(true);
        if (primero) { primero = false; sincronizar(); }
      }
      if (data.type === 'status') setAntena(data);
    };
    const pulso = () => {
      if (Date.now() - ultimoPong > 5000) { setConectado(false); primero = true; }
      enviar({ type: 'ping' });
    };
    enviar({ type: 'ping' });
    const intervalo = setInterval(pulso, 2000);
    return () => { clearInterval(intervalo); bc.close(); canal.current = null; };
  }, [enviar]);

  const lanzar = useCallback((fila: Rotulo) => {
    if (fila.title.trim()) enviar({ type: 'lt:show', item: { title: fila.title.trim(), sub: fila.sub.trim() }, auto });
  }, [auto, enviar]);
  useEffect(() => {
    const teclado = (evento: KeyboardEvent) => {
      if (focoEditable(evento.target) || evento.repeat || evento.ctrlKey || evento.altKey || evento.metaKey) return;
      if (evento.key === 'Escape') { evento.preventDefault(); enviar({ type: 'lt:hide' }); }
      if (/^[1-9]$/.test(evento.key)) {
        const fila = filas[Number(evento.key) - 1];
        if (fila) { evento.preventDefault(); lanzar(fila); }
      }
    };
    window.addEventListener('keydown', teclado);
    return () => window.removeEventListener('keydown', teclado);
  }, [filas, lanzar, enviar]);

  function editar(id: string, campo: 'title' | 'sub', valor: string) { setFilas(lista => lista.map(fila => fila.id === id ? { ...fila, [campo]: valor } : fila)); }
  function mover(indice: number, direccion: number) {
    setFilas(lista => { const copia = [...lista]; [copia[indice], copia[indice + direccion]] = [copia[indice + direccion], copia[indice]]; return copia; });
  }
  function cambiar<K extends keyof Estilo>(clave: K, valor: Estilo[K]) { setEstilo(anterior => ({ ...anterior, [clave]: valor })); }
  const rotulo = antena?.lt;
  const descripcion = !conectado ? 'sin conexión; estado sin confirmar' : [
    rotulo?.item ? `${rotulo.item.title}${rotulo.item.sub ? ` · ${rotulo.item.sub}` : ''} (${rotulo.phase})` : '',
    antena?.bug.on ? antena.bug.text || 'Mosca' : '',
  ].filter(Boolean).join(' | ') || 'nada';

  return <main className={styles.panel}>
    <header><p className={styles.firma}>SAGRADA CENA | SEVILLA</p><h1>Directo · OBS</h1>
      <p role="status" className={conectado ? styles.conectado : styles.desconectado}>● overlay {conectado ? 'conectado' : 'desconectado'}</p>
      <p aria-live="polite">En antena: {descripcion}</p>
      {error && <p role="alert">{error}</p>}
      <a href="/directo/overlay" target="_blank" rel="noreferrer">Abrir overlay · 1920 × 1080</a>
      <p className={styles.ayuda}>Abre ambas páginas en el mismo navegador y origen. OBS debe compartir su sesión de navegador entre fuente y dock.</p>
    </header>
    <div className={styles.pestanas} role="tablist" aria-label="Controles del directo">
      {PESTANAS.map((tab, indice) => <button key={tab} role="tab" id={`tab-${indice}`} aria-selected={pestana === tab} aria-controls={`contenido-${indice}`} tabIndex={pestana === tab ? 0 : -1}
        onClick={() => setPestana(tab)} onKeyDown={evento => {
          const siguiente = evento.key === 'ArrowRight' ? (indice + 1) % 4 : evento.key === 'ArrowLeft' ? (indice + 3) % 4 : evento.key === 'Home' ? 0 : evento.key === 'End' ? 3 : -1;
          if (siguiente >= 0) { evento.preventDefault(); setPestana(PESTANAS[siguiente]); document.getElementById(`tab-${siguiente}`)?.focus(); }
        }}>{tab}</button>)}
    </div>
    {PESTANAS.map((tab, indice) => <section key={tab} role="tabpanel" id={`contenido-${indice}`} aria-labelledby={`tab-${indice}`} hidden={pestana !== tab}>
      {tab === 'Rótulos' && <>
        <label>Ocultar solo a los X s (0 = manual)<input type="number" min="0" max="3600" value={auto} onChange={e => setAuto(Math.max(0, Math.min(3600, Number(e.target.value) || 0)))} /></label>
        <p className={styles.ayuda}>Teclas 1–9 para lanzar; Esc para ocultar el rótulo. Se ignoran al escribir en campos.</p>
        {filas.map((fila, i) => <fieldset key={fila.id}><legend>Rótulo {i + 1}</legend>
          <label>Nombre<input maxLength={80} value={fila.title} onChange={e => editar(fila.id, 'title', e.target.value)} /></label>
          <label>Cargo (opcional)<input maxLength={120} value={fila.sub} onChange={e => editar(fila.id, 'sub', e.target.value)} /></label>
          <div className={styles.acciones}>
            <button disabled={!fila.title.trim() || !conectado} onClick={() => lanzar(fila)} aria-label={`Lanzar rótulo ${i + 1}`}>▶ Lanzar</button>
            <button disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir rótulo ${i + 1}`}>↑</button>
            <button disabled={i === filas.length - 1} onClick={() => mover(i, 1)} aria-label={`Bajar rótulo ${i + 1}`}>↓</button>
            <button onClick={() => setFilas(lista => lista.filter(x => x.id !== fila.id))} aria-label={`Borrar rótulo ${i + 1}`}>Borrar</button>
          </div>
        </fieldset>)}
        <button onClick={() => setFilas(lista => [...lista, { id: crypto.randomUUID(), title: '', sub: '' }])}>Añadir rótulo</button>
        <button className={styles.ocultar} onClick={() => enviar({ type: 'lt:hide' })}>OCULTAR</button>
      </>}
      {tab === 'Créditos' && <p>disponible en D2</p>}
      {tab === 'Mosca' && <>
        <label className={styles.casilla}><input type="checkbox" role="switch" checked={mosca.on} onChange={e => setMosca({ ...mosca, on: e.target.checked })} />Mostrar mosca</label>
        <label>Texto de la mosca<input maxLength={40} value={mosca.text} onChange={e => setMosca({ ...mosca, text: e.target.value })} /></label>
      </>}
      {tab === 'Estilo' && <>
        <label>Estilo del rodillo (D2)<select value={estilo.ticker} onChange={e => cambiar('ticker', e.target.value as Estilo['ticker'])}><option value="banda">Banda</option><option value="sencillo">Sencillo</option></select></label>
        <label>Posición del rótulo<select value={estilo.position} onChange={e => cambiar('position', e.target.value as Estilo['position'])}><option value="izquierda">Izquierda</option><option value="centro">Centro</option><option value="derecha">Derecha</option></select></label>
        {([
          ['margin', 'Margen (px)', 24, 200, 1], ['height', 'Altura sobre el borde inferior (px)', 40, 300, 1],
          ['scale', 'Escala', .5, 1.5, .05], ['opacity', 'Opacidad', .3, 1, .05], ['tickerSize', 'Tamaño del rodillo (D2)', 20, 72, 1],
        ] as const).map(([clave, etiqueta, min, max, step]) => <label key={clave}>{etiqueta} · {estilo[clave]}<input type="range" min={min} max={max} step={step} value={estilo[clave]} onChange={e => cambiar(clave, Number(e.target.value))} /></label>)}
        <label className={styles.casilla}><input type="checkbox" checked={estilo.crest} onChange={e => cambiar('crest', e.target.checked)} />Escudo junto al rótulo</label>
        <label>Fondo<select value={estilo.background} onChange={e => cambiar('background', e.target.value as Estilo['background'])}>{FONDOS.map(token => <option key={token} value={token}>{NOMBRES_COLOR[token]}</option>)}</select></label>
        <label>Texto<select value={estilo.ink} onChange={e => cambiar('ink', e.target.value as Estilo['ink'])}>{TINTAS.map(token => <option key={token} value={token}>{NOMBRES_COLOR[token]}</option>)}</select></label>
        <label>Filetes<select value={estilo.accent} onChange={e => cambiar('accent', e.target.value as Estilo['accent'])}>{ACENTOS.map(token => <option key={token} value={token}>{NOMBRES_COLOR[token]}</option>)}</select></label>
      </>}
    </section>)}
    <button className={styles.todo} onClick={() => { setMosca(actual => ({ ...actual, on: false })); enviar({ type: 'hideAll' }); }}>Ocultar todo</button>
    <p className={styles.ayuda}>D1 · Configuración en esta pestaña. Guardado en Mis trabajos disponible en D3.</p>
  </main>;
}
