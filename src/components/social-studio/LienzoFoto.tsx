import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { limitar, zonaFoto, type EncuadreFoto, type ZonaFoto } from './encuadre';
import styles from './SocialStudio.module.css';

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode; foto: boolean; encuadre: EncuadreFoto;
  cambiar: (encuadre: EncuadreFoto) => void; activar?: () => void;
};
type Punto = { x: number; y: number };

/** Controles HTML independientes del bitmap y de los bloques editables de P04. */
export function LienzoFoto({ children, foto, encuadre, cambiar, activar, ...atributos }: Props) {
  const [moverFoto, setMoverFoto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const actual = useRef({ encuadre, cambiar, activar });
  useEffect(() => { actual.current = { encuadre, cambiar, activar }; });
  useEffect(() => {
    const nodo = raiz.current;
    if (!nodo || !foto) return;
    const puntos = new Map<number, Punto>();
    let inicio: Punto | undefined, origen = actual.current.encuadre, zona: ZonaFoto | undefined;
    let distancia = 0, zoomInicial = 1, arrastrando = false, omitirClic = false;
    let bloque: HTMLButtonElement | null = null;
    const canvas = () => nodo.querySelector('canvas');
    const coordenadas = (x: number, y: number) => {
      const c = canvas(), r = c?.getBoundingClientRect();
      return c && r ? { x: (x - r.left) * c.width / r.width, y: (y - r.top) * c.height / r.height } : undefined;
    };
    const contiene = (x: number, y: number) => {
      const c = canvas(), p = coordenadas(x, y), z = c && zonaFoto(c);
      return p && z && p.x >= z.x && p.x <= z.x + z.ancho && p.y >= z.y && p.y <= z.y + z.alto
        && (!z.contorno || c?.getContext('2d')?.isPointInPath(z.contorno, p.x, p.y)) ? z : undefined;
    };
    const aplicar = (valor: EncuadreFoto) => {
      const siguiente = { zoom: Math.round(limitar(valor.zoom, 1, 3) * 100) / 100, positionX: Math.round(limitar(valor.positionX)), positionY: Math.round(limitar(valor.positionY)) };
      actual.current = { ...actual.current, encuadre: siguiente };
      actual.current.activar?.(); actual.current.cambiar(siguiente);
    };
    const longitud = () => { const [a, b] = [...puntos.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
    const capturar = (id: number) => { if (!nodo.hasPointerCapture(id)) nodo.setPointerCapture(id); };
    const abajo = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && !moverFoto) return;
      if (e.button !== 0 || !contiene(e.clientX, e.clientY)) return;
      if (!puntos.size) {
        inicio = { x: e.clientX, y: e.clientY }; origen = { ...actual.current.encuadre }; zona = contiene(e.clientX, e.clientY); arrastrando = false; omitirClic = false;
        bloque = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button[data-campo]') : null;
      }
      puntos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      capturar(e.pointerId);
      if (puntos.size === 2) { distancia = longitud(); zoomInicial = actual.current.encuadre.zoom; arrastrando = true; omitirClic = true; for (const id of puntos.keys()) capturar(id); }
      if (!(e.target instanceof Element && e.target.closest('button'))) nodo.focus({ preventScroll: true });
    };
    const mover = (e: PointerEvent) => {
      nodo.dataset.sobreFoto = contiene(e.clientX, e.clientY) ? 'true' : undefined;
      if (!puntos.has(e.pointerId) || !inicio || !zona) return;
      puntos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (puntos.size >= 2) {
        e.preventDefault(); nodo.dataset.arrastrando = 'true';
        if (distancia > 0) aplicar({ ...actual.current.encuadre, zoom: zoomInicial * longitud() / distancia });
        return;
      }
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      if (!arrastrando && Math.hypot(dx, dy) < 6) return;
      arrastrando = true; omitirClic = true; capturar(e.pointerId); e.preventDefault();
      nodo.dataset.arrastrando = 'true';
      const c = canvas(), r = c?.getBoundingClientRect();
      if (!c || !r) return;
      aplicar({ ...origen,
        positionX: zona.anchoImagen > zona.ancho + .01 ? origen.positionX - dx * c.width / r.width * 100 / (zona.anchoImagen - zona.ancho) : origen.positionX,
        positionY: zona.altoImagen > zona.alto + .01 ? origen.positionY - dy * c.height / r.height * 100 / (zona.altoImagen - zona.alto) : origen.positionY,
      });
    };
    const terminar = (e: PointerEvent) => {
      if (!puntos.has(e.pointerId)) return;
      puntos.delete(e.pointerId);
      // La captura retiene el clic en el contenedor: recupera P04 si fue un toque.
      if (e.type === 'pointerup' && !puntos.size && !arrastrando && bloque) { bloque.click(); omitirClic = true; }
      if (nodo.hasPointerCapture(e.pointerId)) nodo.releasePointerCapture(e.pointerId);
      if (puntos.size) {
        const [p] = puntos.values(); inicio = p; origen = { ...actual.current.encuadre };
        const c = canvas(); zona = c ? zonaFoto(c) : undefined;
      } else { inicio = undefined; arrastrando = false; delete nodo.dataset.arrastrando; }
    };
    const clic = (e: MouseEvent) => { if (omitirClic && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); omitirClic = false; } };
    const rueda = (e: WheelEvent) => {
      if (!contiene(e.clientX, e.clientY)) return;
      e.preventDefault(); aplicar({ ...actual.current.encuadre, zoom: actual.current.encuadre.zoom * Math.exp(-e.deltaY * .002) });
    };
    const teclado = (e: KeyboardEvent) => {
      if (e.target !== nodo || !canvas() || !zonaFoto(canvas()!)) return;
      const paso = e.shiftKey ? 5 : 1, v = { ...actual.current.encuadre };
      if (e.key === 'ArrowLeft') v.positionX -= paso;
      else if (e.key === 'ArrowRight') v.positionX += paso;
      else if (e.key === 'ArrowUp') v.positionY -= paso;
      else if (e.key === 'ArrowDown') v.positionY += paso;
      else if (e.key === '+' || e.key === '=') v.zoom += .05;
      else if (e.key === '-') v.zoom -= .05;
      else return;
      e.preventDefault(); aplicar(v);
    };
    nodo.addEventListener('pointerdown', abajo, true); nodo.addEventListener('pointermove', mover);
    nodo.addEventListener('pointerup', terminar); nodo.addEventListener('pointercancel', terminar);
    nodo.addEventListener('lostpointercapture', terminar); nodo.addEventListener('click', clic, true);
    nodo.addEventListener('wheel', rueda, { passive: false }); nodo.addEventListener('keydown', teclado);
    return () => {
      nodo.removeEventListener('pointerdown', abajo, true); nodo.removeEventListener('pointermove', mover);
      nodo.removeEventListener('pointerup', terminar); nodo.removeEventListener('pointercancel', terminar);
      nodo.removeEventListener('lostpointercapture', terminar); nodo.removeEventListener('click', clic, true);
      nodo.removeEventListener('wheel', rueda); nodo.removeEventListener('keydown', teclado);
      for (const id of puntos.keys()) if (nodo.hasPointerCapture(id)) nodo.releasePointerCapture(id);
      delete nodo.dataset.arrastrando; delete nodo.dataset.sobreFoto;
    };
  }, [foto, moverFoto]);
  return <>
    <div {...atributos} ref={raiz} data-foto={foto || undefined} data-encuadrando={foto && moverFoto || undefined} tabIndex={foto ? 0 : undefined} role={foto ? 'group' : undefined} aria-label={foto ? 'Encuadre de la fotografía. Flechas para mover, Mayús para pasos de cinco por ciento, más y menos para zoom.' : undefined}>{children}</div>
    {foto && <div className={styles.ayudaEncuadre}>
      <button type="button" className={styles.secondary} aria-pressed={moverFoto} onClick={() => setMoverFoto(valor => !valor)}>Mover foto con el dedo</button>
      <p className={styles.help}>{moverFoto ? 'Arrastra o pellizca la foto para encuadrarla. Desactiva el control para desplazar la página.' : 'Puedes desplazar la página sobre la foto. Activa el control para encuadrar con el dedo.'}</p>
      <label className={styles.field}>Zoom <output>{encuadre.zoom.toFixed(2)}×</output><input type="range" min="1" max="3" step="0.01" value={encuadre.zoom} onChange={e => { activar?.(); cambiar({ ...encuadre, zoom: Number(e.target.value) }); }} /></label>
      <label className={styles.field}>Posición vertical <output>{Math.round(encuadre.positionY)}%</output><input type="range" min="0" max="100" value={encuadre.positionY} onChange={e => { activar?.(); cambiar({ ...encuadre, positionY: Number(e.target.value) }); }} /></label>
      <label className={styles.field}>Posición horizontal <output>{Math.round(encuadre.positionX)}%</output><input type="range" min="0" max="100" value={encuadre.positionX} onChange={e => { activar?.(); cambiar({ ...encuadre, positionX: Number(e.target.value) }); }} /></label>
      <button type="button" className={styles.secondary} onClick={() => { activar?.(); cambiar({ zoom: 1, positionX: 50, positionY: 50 }); }}>Centrar encuadre</button>
      <p className={styles.srOnly} aria-live="polite" aria-atomic="true">Encuadre horizontal {Math.round(encuadre.positionX)} %, vertical {Math.round(encuadre.positionY)} %, zoom {encuadre.zoom.toFixed(2)}.</p>
    </div>}
  </>;
}
