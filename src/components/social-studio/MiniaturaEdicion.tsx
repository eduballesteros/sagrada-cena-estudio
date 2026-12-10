import { useEffect, useRef, useState, type RefObject } from 'react';
import styles from './SocialStudio.module.css';

/** Copia reducida del lienzo visible, sin un segundo renderizado de la composición. */
export function MiniaturaEdicion({ raiz, revisar }: { raiz: RefObject<HTMLElement | null>; revisar: () => void }) {
  const replica = useRef<HTMLCanvasElement>(null);
  const contenedor = useRef<HTMLDivElement>(null);
  const [plegada, setPlegada] = useState(false);
  useEffect(() => {
    const nodo = raiz.current!, caja = contenedor.current!, destino = replica.current!;
    try { caja.dataset.plegada = sessionStorage.getItem('miniatura-plegada') === 'si' ? 'true' : 'false'; } catch { /* El plegado sigue disponible sin almacenamiento. */ }
    const preferencia = requestAnimationFrame(() => setPlegada(caja.dataset.plegada === 'true'));
    let frame = 0;
    const copiar = () => {
      frame = 0;
      caja.dataset.teclado = String((window.visualViewport?.height ?? window.innerHeight) < 500);
      if (!matchMedia('(max-width: 900px)').matches || !caja.getBoundingClientRect().height) return;
      const fuente = nodo.querySelector<HTMLCanvasElement>(`.${styles.preview} canvas`);
      if (!fuente?.width || !fuente.height) return;
      const alto = Math.min(window.innerHeight * .3, (window.visualViewport?.height ?? window.innerHeight) * .3);
      const ancho = Math.min(caja.clientWidth - 32, alto * fuente.width / fuente.height);
      destino.style.width = `${ancho}px`; destino.style.height = `${ancho * fuente.height / fuente.width}px`;
      destino.width = Math.max(1, Math.round(ancho * devicePixelRatio));
      destino.height = Math.max(1, Math.round(ancho * fuente.height / fuente.width * devicePixelRatio));
      const ctx = destino.getContext('2d');
      if (ctx) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(fuente, 0, 0, destino.width, destino.height); }
    };
    const programar = () => { if (!frame) frame = requestAnimationFrame(copiar); };
    const observarRender = (evento: Event) => { if (evento.target instanceof HTMLCanvasElement && evento.target.closest(`.${styles.preview}`)) programar(); };
    const observador = new ResizeObserver(programar);
    observador.observe(caja);
    nodo.addEventListener('pieza-renderizada', observarRender);
    window.addEventListener('resize', programar);
    window.visualViewport?.addEventListener('resize', programar);
    const cambios = new MutationObserver(programar);
    cambios.observe(nodo, { attributes: true, attributeFilter: ['data-vista'] });
    programar();
    return () => { cancelAnimationFrame(preferencia); cancelAnimationFrame(frame); observador.disconnect(); cambios.disconnect(); nodo.removeEventListener('pieza-renderizada', observarRender); window.removeEventListener('resize', programar); window.visualViewport?.removeEventListener('resize', programar); destino.width = destino.height = 1; };
  }, [raiz]);
  return <div ref={contenedor} className={styles.miniaturaEdicion}>
    <button type="button" className={styles.secondary} aria-expanded={!plegada} aria-controls="miniatura-edicion" onClick={() => {
      const siguiente = contenedor.current?.dataset.plegada !== 'true';
      setPlegada(siguiente);
      if (contenedor.current) contenedor.current.dataset.plegada = String(siguiente);
      try { sessionStorage.setItem('miniatura-plegada', siguiente ? 'si' : 'no'); } catch { /* Preferencia solo durante esta edición. */ }
    }}>{plegada ? 'Mostrar miniatura' : 'Plegar miniatura'}</button>
    <button id="miniatura-edicion" type="button" className={styles.miniaturaBoton} aria-label="Ver la pieza en Revisar" onClick={revisar}><canvas ref={replica} width="1" height="1" aria-hidden="true" /></button>
  </div>;
}
