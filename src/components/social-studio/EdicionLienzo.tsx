import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CajaBloque } from './cajas';
import styles from './SocialStudio.module.css';

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Contexto = { activo: string; enfocar: (id: string) => void; resolver: (campo: string) => string };
const ContextoLienzo = createContext<Contexto>({ activo: '', enfocar: () => {}, resolver: campo => campo });

/** Relaciona los campos con los botones HTML del lienzo. */
export function EspacioEdicion({ children, tipo = 'texto' }: { children: ReactNode; tipo?: string }) {
  const [activo, setActivo] = useState('');
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (temporizador.current) clearTimeout(temporizador.current); }, []);
  function resolver(campo: string) {
    if (campo.startsWith('secciones-') || campo.startsWith('cabecera-') || campo.startsWith('evento-')) return campo;
    if (tipo === 'cronica') return ({ title: 'cronica-titulo', details: 'cronica-fecha', credit: 'cronica-credito' } as Record<string, string>)[campo] ?? campo;
    if (campo === 'credit') return tipo === 'texto' ? 'credit' : tipo + '-credito';
    return tipo + '-' + campo;
  }

  function enfocar(id: string) {
    const campo = document.getElementById(id);
    if (!campo) return;
    campo.focus(); campo.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    campo.setAttribute('data-salto-lienzo', 'true');
    temporizador.current = setTimeout(() => campo.removeAttribute('data-salto-lienzo'), 1400);
  }
  return <ContextoLienzo.Provider value={{ activo, resolver, enfocar }}>
    <main className={styles.workspace} onFocusCapture={evento => { if (evento.target instanceof HTMLInputElement || evento.target instanceof HTMLTextAreaElement || evento.target instanceof HTMLSelectElement) setActivo(evento.target.id); }}>{children}</main>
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
