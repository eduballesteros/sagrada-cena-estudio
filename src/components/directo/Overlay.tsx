'use client';

/* eslint-disable @next/next/no-img-element -- Escudo local directo: no depende de la ruta protegida de optimización. */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CANAL, CLAVE_ESTILO, ESCUDO, ESTILO_INICIAL, esEstilo, esMensaje, type Estilo, type EstadoRotulo, type Mosca, type Respuesta } from './protocolo';
import { MotorRotulos } from './motor';
import styles from './directo.module.css';

export default function Overlay() {
  const [estilo, setEstilo] = useState<Estilo>(ESTILO_INICIAL);
  const [rotulo, setRotulo] = useState<EstadoRotulo>({ phase: 'oculto', item: null });
  const [bug, setBug] = useState<Mosca>({ on: false, text: 'La Cena TV' });
  const nombre = useRef<HTMLDivElement>(null);
  const cargo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let limpiar: (() => void) | undefined;
    // Arranca el sistema externo después de la hidratación, incluido su estado local.
    const inicio = setTimeout(() => {
      let canal: BroadcastChannel | undefined;
      let mosca: Mosca = { on: false, text: 'La Cena TV' };
      const enviar = (mensaje: Respuesta) => canal?.postMessage(mensaje);
      const estado = () => enviar({ type: 'status', lt: motor.estado, tk: false, bug: mosca });
      const motor = new MotorRotulos(value => { setRotulo(value); estado(); });
      try {
        const guardado: unknown = JSON.parse(localStorage.getItem(CLAVE_ESTILO) || 'null');
        if (esEstilo(guardado)) setEstilo(guardado);
      } catch { /* El overlay funciona también sin almacenamiento local. */ }
      try {
        canal = new BroadcastChannel(CANAL);
        canal.onmessage = ({ data }: MessageEvent<unknown>) => {
          if (!esMensaje(data)) return;
          switch (data.type) {
            case 'lt:show': motor.mostrar(data.item, data.auto); break;
            case 'lt:hide': motor.ocultar(); break;
            case 'bug': mosca = data.bug; setBug(mosca); estado(); break;
            case 'style':
              setEstilo(data.style);
              try { localStorage.setItem(CLAVE_ESTILO, JSON.stringify(data.style)); } catch { /* Persistencia opcional. */ }
              break;
            case 'hideAll': motor.ocultar(); mosca = { ...mosca, on: false }; setBug(mosca); estado(); break;
            case 'ping': enviar({ type: 'pong' }); estado(); break;
            case 'tk:start': case 'tk:update': case 'tk:stop': estado(); break;
          }
        };
        enviar({ type: 'hello' });
        estado();
      } catch { /* La demostración no requiere BroadcastChannel. */ }
      const demo = new URLSearchParams(location.search).get('demo');
      if (demo === '1' || demo === 'banda') {
        mosca = { on: true, text: 'La Cena TV' };
        setBug(mosca);
        motor.mostrar({ title: 'Sagrada Cena', sub: 'Demostración de rótulo · OBS' }, 0);
      }
      limpiar = () => { motor.destruir(); canal?.close(); };
    }, 0);
    return () => { clearTimeout(inicio); limpiar?.(); };
  }, []);

  useEffect(() => {
    let activo = true;
    const ajustar = () => {
      if (!activo) return;
      for (const [elemento, base] of [[nombre.current, 52], [cargo.current, 38]] as const) {
        if (!elemento) continue;
        elemento.style.fontSize = `${base}px`;
        if (elemento.scrollWidth > elemento.clientWidth) elemento.style.fontSize = `${base * elemento.clientWidth / elemento.scrollWidth}px`;
      }
    };
    ajustar();
    void document.fonts.ready.then(ajustar);
    return () => { activo = false; };
  }, [rotulo.item, estilo]);

  const variables = {
    '--margen': `${estilo.margin}px`, '--altura': `${estilo.height}px`, '--escala': estilo.scale,
    '--opacidad': estilo.opacity, '--fondo': `var(--color-${estilo.background})`,
    '--tinta': `var(--color-${estilo.ink})`, '--acento': `var(--color-${estilo.accent})`,
  } as CSSProperties;
  return <main className={styles.overlay} style={variables} aria-label="Overlay de directo 1920 por 1080">
    {rotulo.item && <section className={styles.rotulo} data-phase={rotulo.phase} data-position={estilo.position}>
      <div className={styles.barra} />
      <div className={styles.caja}>
        {estilo.crest && <img className={styles.escudoRotulo} src={ESCUDO} alt="" />}
        <div className={styles.textos}>
          <div ref={nombre} className={styles.nombre}>{rotulo.item.title}</div>
          {rotulo.item.sub && <><div className={styles.filete} /><div ref={cargo} className={styles.cargo}>{rotulo.item.sub}</div></>}
        </div>
      </div>
    </section>}
    {bug.on && <aside className={styles.mosca}><img src={ESCUDO} alt="Escudo de la Hermandad" /><span>{bug.text}</span></aside>}
  </main>;
}
