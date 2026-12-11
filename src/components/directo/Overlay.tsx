'use client';

/* eslint-disable @next/next/no-img-element -- Escudo local directo: no depende de la ruta protegida de optimización. */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CANAL, CLAVE_ESTILO, ESCUDO, ESTILO_INICIAL, esEstilo, esMensaje, type Estilo, type EstadoRotulo, type Mosca, type Respuesta } from './protocolo';
import { MotorRotulos } from './motor';
import { MotorRodillo } from './rodillo';
import { MotorBanners } from './banner';
import Banner from './VistaBanner';
import type { Banners, EstadoBanner, MensajeBanner } from './protocolo';
import type { Creditos } from './protocolo';
import { parametrosVelo } from '../social-studio/velos';
import styles from './directo.module.css';

export default function Overlay() {
  const [estilo, setEstilo] = useState<Estilo>(ESTILO_INICIAL);
  const [rotulo, setRotulo] = useState<EstadoRotulo>({ phase: 'oculto', item: null });
  const [bug, setBug] = useState<Mosca>({ on: false, showSevilla: true });
  const [bn, setBn] = useState<EstadoBanner>({ active: false, paused: false, index: 0, item: null });
  const [bnCfg, setBnCfg] = useState<Banners>({ messages: [], loop: true, position: 'inferior' });
  const [anterior, setAnterior] = useState<MensajeBanner | null>(null);
  const banner = useRef<HTMLElement>(null);
  const escena = useRef<HTMLElement>(null);
  const progreso = useRef<HTMLDivElement>(null);
  const nombre = useRef<HTMLDivElement>(null);
  const cargo = useRef<HTMLDivElement>(null);
  const [creditos, setCreditos] = useState<Creditos>({ lines: [], sep: '·', speed: 80, loop: true });
  const [rodando, setRodando] = useState(false);
  const ventana = useRef<HTMLDivElement>(null);
  const cinta = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let limpiar: (() => void) | undefined;
    // Arranca el sistema externo después de la hidratación, incluido su estado local.
    const inicio = setTimeout(() => {
      let canal: BroadcastChannel | undefined;
      let mosca: Mosca = { on: false, showSevilla: true };
      const enviar = (mensaje: Respuesta) => canal?.postMessage(mensaje);
      const estado = () => enviar({ type: 'status', lt: motor.estado, tk: rodillo.activo, bug: mosca, bn: banners.estado });
      const motor = new MotorRotulos(value => { setRotulo(value); estado(); });
      const rodillo = new MotorRodillo(activo => { setRodando(activo); estado(); });
      let ultimoMensaje: MensajeBanner | null = null;
      let salida: ReturnType<typeof setTimeout> | undefined;
      const banners = new MotorBanners(value => {
        if (value.item !== ultimoMensaje || !value.active) {
          clearTimeout(salida);
          setAnterior(value.active ? ultimoMensaje : null);
          if (value.active && ultimoMensaje) salida = setTimeout(() => setAnterior(null), 450);
        }
        ultimoMensaje = value.item; setBn(value); estado();
      });
      const iniciarBanner = (cfg: Banners) => { setBnCfg(cfg); banners.iniciar(cfg); };
      const iniciar = (cfg: Creditos) => {
        setCreditos(cfg);
        // La ventana oculta no tiene medidas: escena menos zona segura, relleno, escudo y separación.
        const ancho = ventana.current?.clientWidth || 1604;
        if (cinta.current) cinta.current.style.transform = `translate3d(${ancho}px, 0, 0)`;
        rodillo.iniciar(cfg, ancho);
      };
      let cuadro = 0;
      const animar = (ahora: number) => {
        const restante = banners.avanzar(ahora);
        if (progreso.current) progreso.current.style.transform = `scaleX(${restante})`;
        if (banner.current && escena.current) {
          const cajaRotulo = escena.current.querySelector<HTMLElement>('[data-phase]');
          const cajaRodillo = escena.current.querySelector<HTMLElement>('[aria-label="Rodillo de créditos"]');
          let limite = 1026;
          if (cajaRodillo && rodillo.activo) limite = Math.min(limite, cajaRodillo.getBoundingClientRect().top - 24);
          if (cajaRotulo) limite = Math.min(limite, cajaRotulo.getBoundingClientRect().top - 24);
          banner.current.style.setProperty('--banner-inferior', `${1080 - limite}px`);
          const firma = escena.current.querySelector<HTMLElement>('aside[data-on="true"]');
          const superior = firma ? firma.getBoundingClientRect().bottom + 24 : 54;
          banner.current.style.setProperty('--banner-alto', `${Math.max(1, limite - superior)}px`);
        }
        if (ventana.current && cinta.current && rodillo.activo) {
          const x = rodillo.avanzar(ahora, ventana.current.clientWidth, cinta.current.scrollWidth);
          cinta.current.style.transform = `translate3d(${x}px, 0, 0)`;
        }
        cuadro = requestAnimationFrame(animar);
      };
      cuadro = requestAnimationFrame(animar);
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
            case 'bn:start': iniciarBanner(data.cfg); break;
            case 'bn:update': setBnCfg(data.cfg); banners.actualizar(data.cfg); break;
            case 'bn:next': banners.mover(1); break;
            case 'bn:prev': banners.mover(-1); break;
            case 'bn:pause': banners.pausar(); break;
            case 'bn:stop': banners.parar(); break;
            case 'hideAll': banners.parar(); rodillo.parar(); motor.ocultar(); mosca = { ...mosca, on: false }; setBug(mosca); estado(); break;
            case 'ping': enviar({ type: 'pong' }); estado(); break;
            case 'tk:start': iniciar(data.cfg); break;
            case 'tk:update': setCreditos(data.cfg); rodillo.actualizar(data.cfg); break;
            case 'tk:stop': rodillo.parar(); break;
          }
        };
        enviar({ type: 'hello' });
        estado();
      } catch { /* La demostración no requiere BroadcastChannel. */ }
      const demo = new URLSearchParams(location.search).get('demo');
      if (demo === '1' || demo === 'banda') {
        mosca = { on: true, showSevilla: true };
        setBug(mosca);
        motor.mostrar({ title: 'Sagrada Cena', sub: 'Demostración de rótulo · OBS' }, 0);
      }
      if (demo === 'banda') {
        setEstilo({ ...ESTILO_INICIAL, ticker: 'banda' });
        iniciar({ lines: ['Emisión: Sagrada Cena', 'Realización: Demostración de créditos · OBS'], sep: '✦', speed: 100, loop: true });
      }
      if (demo === 'banner') iniciarBanner({ messages: [
        { title: 'Bienvenidos', text: 'Nos preparamos para compartir este tiempo de oración en la Hermandad de la Sagrada Cena.' },
        { title: 'Hazte hermano', text: 'Forma parte de nuestra Hermandad y comparte su vida de fe, culto y caridad.' },
        { text: 'Señor, acompaña a quienes más necesitan tu consuelo y fortalece nuestra esperanza.' },
      ], loop: true, position: 'inferior' });
      limpiar = () => { cancelAnimationFrame(cuadro); clearTimeout(salida); motor.destruir(); canal?.close(); };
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
    // Misma cuantización del alfa que la crónica en el lienzo.
    '--velo-alfa': `${Math.round(parametrosVelo(estilo.nivelVelo).foto * 255) / 255 * 100}%`,
    '--rodillo-tamano': `${estilo.tickerSize}px`,
    '--margen': `${estilo.margin}px`, '--altura': `${estilo.height}px`, '--escala': estilo.scale,
    '--opacidad': estilo.opacity, '--fondo': `var(--color-${estilo.background})`,
    '--tinta': `var(--color-${estilo.ink})`, '--acento': `var(--color-${estilo.accent})`,
  } as CSSProperties;
  const espera = bn.active && bnCfg.position === 'espera';
  return <main ref={escena} className={styles.overlay} style={variables} data-espera={espera} data-rodando={rodando} aria-label="Overlay de directo 1920 por 1080">
    {bn.active && bn.item && <section ref={banner} className={styles.banner} data-position={bnCfg.position} aria-label="Banner de directo">
      <div className={styles.marcoBanner}>
        {anterior && <Banner key="saliente" item={anterior} saliente />}
        <Banner key={`${bn.index}-${bn.item.title}-${bn.item.text}`} item={bn.item} />
        <div ref={progreso} className={styles.progresoBanner} aria-hidden="true" />
      </div>
    </section>}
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
    <aside className={styles.mosca} data-on={bug.on || espera} data-color={espera ? 'crema' : bug.color ?? 'crema'} aria-hidden={!bug.on && !espera} aria-label={`Firma de la Hermandad · Sagrada Cena${bug.showSevilla !== false ? ' Sevilla' : ''}`}>
      <img src={ESCUDO} alt="" />
      <div className={styles.fileteMosca} aria-hidden="true" />
      <div className={styles.textoMosca}><span>Sagrada</span><span>Cena</span>{bug.showSevilla !== false && <span>Sevilla</span>}</div>
    </aside>
    <section className={styles.rodillo} data-estilo={estilo.ticker} hidden={!rodando} aria-label="Rodillo de créditos">
      <img className={styles.escudoRodillo} src={ESCUDO} alt="Escudo de la Hermandad" />
      <div ref={ventana} className={styles.ventanaRodillo}>
        <div ref={cinta} className={styles.cintaRodillo}>
          {creditos.lines.filter(linea => linea.trim()).map((linea, indice) => {
            const dosPuntos = linea.indexOf(':');
            return <span key={indice} className={styles.credito}>
              {estilo.ticker === 'banda' && dosPuntos > 0
                ? <><span className={styles.cargoCredito}>{linea.slice(0, dosPuntos + 1)}</span>{linea.slice(dosPuntos + 1)}</>
                : linea}
              <span className={styles.separador}>{creditos.sep}</span>
            </span>;
          })}
        </div>
      </div>
    </section>
  </main>;
}
