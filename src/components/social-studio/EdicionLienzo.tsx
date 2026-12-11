import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CajaBloque } from './cajas';
import styles from './SocialStudio.module.css';
import { MiniaturaEdicion } from './MiniaturaEdicion';
import { ConfirmacionDescarga } from './ConfirmacionDescarga';
import { desplegarCampo } from './SeccionEditor';

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Contexto = { activo: string; enfocar: (id: string) => void; resolver: (campo: string) => string };
const ContextoLienzo = createContext<Contexto>({ activo: '', enfocar: () => {}, resolver: campo => campo });

/** Comparte con la revisión de identidad el salto accesible de P04. */
export function useSaltoCampo() { return useContext(ContextoLienzo).enfocar; }

/** Conserva los nodos del formulario y del lienzo al alternar las dos vistas. */
export function EspacioEdicion({ children, acciones, avisos, descarga, tipo = 'texto' }: { children: ReactNode; acciones?: ReactNode; avisos?: ReactNode; descarga?: ReactNode; tipo?: string }) {
  const [vista, setVista] = useState<'editar' | 'revisar'>('editar');
  const [activo, setActivo] = useState('');
  const raiz = useRef<HTMLElement>(null);
  const posiciones = useRef({ editar: 0, revisar: 0 });
  const ultimo = useRef<Control | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resaltado = useRef<HTMLElement | null>(null);
  // Las barras pueden ocupar varias filas al ampliar texto o estrechar la pantalla.
  useEffect(() => {
    const nodo = raiz.current!;
    const vistas = nodo.querySelector<HTMLElement>('nav')!;
    const acciones = nodo.querySelector<HTMLElement>('[data-barra-acciones]')!;
    const miniatura = nodo.querySelector<HTMLElement>(`.${styles.miniaturaEdicion}`)!;
    const guardado = nodo.querySelector<HTMLElement>(`.${styles.filaGuardado}`);
    const descarga = nodo.querySelector<HTMLElement>(`.${styles.descargaMovil}`);
    const medir = () => {
      nodo.style.setProperty('--altura-vistas', `${vistas.getBoundingClientRect().height}px`);
      if (descarga) nodo.style.setProperty('--altura-descarga', `${descarga.getBoundingClientRect().height}px`);
      const movil = window.matchMedia('(max-width: 640px)').matches;
      const tableta = window.matchMedia('(max-width: 900px)').matches;
      const alturaFija = movil ? guardado?.getBoundingClientRect().height ?? 0 : tableta ? vistas.getBoundingClientRect().height + miniatura.getBoundingClientRect().height : acciones.getBoundingClientRect().height;
      nodo.style.setProperty('--altura-barras', `${alturaFija}px`);
    };
    const observador = new ResizeObserver(medir);
    observador.observe(vistas); observador.observe(acciones); observador.observe(miniatura); medir();
    if (guardado) observador.observe(guardado);
    if (descarga) observador.observe(descarga);
    window.addEventListener('resize', medir);
    return () => { observador.disconnect(); window.removeEventListener('resize', medir); };
  }, []);
  useEffect(() => () => { if (temporizador.current) clearTimeout(temporizador.current); resaltado.current?.removeAttribute('data-salto-lienzo'); }, []);
  function resolver(campo: string) {
    if (campo.startsWith('secciones-') || campo.startsWith('cabecera-') || campo.startsWith('evento-') || campo.startsWith('programa-') || campo.startsWith('editorial-')) return campo;
    if (tipo === 'cronica') return ({ title: 'cronica-titulo', details: 'cronica-fecha', credit: 'cronica-credito' } as Record<string, string>)[campo] ?? campo;
    if (campo === 'credit') return tipo === 'texto' ? 'credit' : tipo + '-credito';
    return tipo + '-' + campo;
  }
  function cambiar(destino: 'editar' | 'revisar', id?: string) {
    const estrecho = matchMedia('(max-width: 900px)').matches;
    if (estrecho && vista !== destino) { posiciones.current[vista] = window.scrollY; setVista(destino); }
    requestAnimationFrame(() => {
      if (estrecho && vista !== destino) window.scrollTo({ top: posiciones.current[destino], behavior: 'instant' });
      const campo = id ? document.getElementById(id) as Control | null : destino === 'editar' ? ultimo.current : null;
      if (!campo || !raiz.current?.contains(campo)) return;
      desplegarCampo(campo);
      campo.focus({ preventScroll: true });
      if (id) {
        campo.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        resaltado.current?.removeAttribute('data-salto-lienzo');
        if (temporizador.current) clearTimeout(temporizador.current);
        resaltado.current = campo; campo.setAttribute('data-salto-lienzo', 'true');
        temporizador.current = setTimeout(() => campo.removeAttribute('data-salto-lienzo'), 1400);
      }
    });
  }
  return <ContextoLienzo.Provider value={{ activo, resolver, enfocar: id => cambiar('editar', id) }}>
    <main ref={raiz} className={styles.workspace} data-vista={vista} onFocusCapture={evento => {
      const campo = evento.target;
      if (campo instanceof HTMLInputElement || campo instanceof HTMLTextAreaElement || campo instanceof HTMLSelectElement) { ultimo.current = campo; setActivo(campo.id); }
    }}>
      <a className={styles.skip} href="#lienzo" onClick={evento => {
        evento.preventDefault(); cambiar('revisar');
        requestAnimationFrame(() => { const lienzo = document.getElementById('lienzo'); lienzo?.setAttribute('tabindex', '-1'); lienzo?.focus(); });
      }}>Saltar a la vista previa</a>
      <nav className={styles.vistasLienzo} aria-label="Vista de trabajo">
        <button type="button" className={styles.secondary} aria-pressed={vista === 'editar'} onClick={() => cambiar('editar')}>Editar</button>
        <button type="button" className={styles.secondary} aria-pressed={vista === 'revisar'} onClick={() => cambiar('revisar')}>Revisar</button>
      </nav>

      <div data-barra-acciones className={styles.restartBar}>{acciones}<a className={styles.quickGuide} href="/guia-comunicacion.html" target="_blank" rel="noreferrer" aria-label="Guía rápida (se abre en otra pestaña)">Guía rápida</a></div>
      <MiniaturaEdicion raiz={raiz} revisar={() => cambiar('revisar')} />
      {avisos && <div className={styles.fichaAvisos}>{avisos}</div>}
      {children}
      {descarga && <aside className={styles.descargaMovil} aria-label="Descarga rápida"><button type="button" className={styles.secondary} onClick={() => cambiar('revisar')}>Ver</button>{descarga}</aside>}
      <ConfirmacionDescarga editar={() => cambiar('editar')} />
    </main>
  </ContextoLienzo.Provider>;
}

const sinCajas: CajaBloque[] = [];
export function SeleccionLienzo({ cajas = sinCajas, alto }: { cajas?: CajaBloque[]; alto: number }) {
  const { activo, enfocar, resolver } = useContext(ContextoLienzo);
  const [controles, setControles] = useState<{ caja: CajaBloque; id: string; nombre: string }[]>([]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setControles(cajas.flatMap(caja => {
      const id = resolver(caja.campo), control = document.getElementById(id) as Control | null;
      if (!control || control.disabled) return [];
      const nombre = control.getAttribute('aria-label') ?? control.labels?.[0]?.childNodes[0]?.textContent?.trim() ?? 'texto';
      return [{ caja, id, nombre }];
    })));
    return () => cancelAnimationFrame(frame);
  }, [cajas, resolver]);
  return <div className={styles.seleccionLienzo} data-total-cajas={cajas.length} role="group" aria-label="Bloques editables de la vista previa">
    {controles.map(({ caja, id, nombre }) => <button key={caja.campo} type="button" className={styles.bloqueLienzo} data-campo={id} data-activo={activo === id || id.startsWith('secciones-') && id.endsWith('-texto') && activo === id.slice(0, -5) + 'titulo' ? 'true' : undefined} aria-label={'Editar ' + nombre.toLocaleLowerCase('es')} onClick={() => enfocar(id)} style={{ left: `${caja.x / 1080 * 100}%`, top: `${caja.y / alto * 100}%`, width: `${caja.ancho / 1080 * 100}%`, height: `${caja.alto / alto * 100}%` }} />)}
  </div>;
}
