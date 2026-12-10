import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { ContextoProyectos } from './ContextoProyectos';
import styles from './SocialStudio.module.css';

type Incidencia = { campo: string; mensaje: string };
type Estado = Record<string, boolean>;
const Contexto = createContext({ estado: {} as Estado, proyectoAbierto: false, cambiar: (_clave: string, _abierta: boolean) => {}, incidencias: [] as Incidencia[] });

/** Abre también los subgrupos antes de enfocar desde un aviso o desde el lienzo. */
export function desplegarCampo(campo: HTMLElement | null) {
  for (let padre = campo?.parentElement; padre; padre = padre.parentElement) {
    if (padre instanceof HTMLDetailsElement) padre.open = true;
  }
}

export function enfocarCampo(id: string) {
  const campo = document.getElementById(id);
  desplegarCampo(campo);
  campo?.focus({ preventScroll: true });
  campo?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

/** El plegado pertenece a la sesión del modelo y nunca forma parte del proyecto. */
export function SeccionesEditor({ modelo, incidencias = [], children }: { modelo: string; incidencias?: Incidencia[]; children: ReactNode }) {
  const proyectos = useContext(ContextoProyectos);
  const [proyectoAbierto] = useState(() => !!proyectos.pendiente);
  const [estado, setEstado] = useState<Estado>({});
  const cargado = useRef(false);
  useEffect(() => {
    let guardado: Estado = {};
    try {
      const datos: unknown = JSON.parse(sessionStorage.getItem('secciones-editor:' + modelo) ?? '{}');
      if (datos && typeof datos === 'object' && !Array.isArray(datos)) guardado = Object.fromEntries(Object.entries(datos).filter(([, valor]) => typeof valor === 'boolean'));
    } catch { /* El editor sigue disponible si el almacenamiento está bloqueado. */ }
    const frame = requestAnimationFrame(() => { cargado.current = true; setEstado(guardado); });
    return () => cancelAnimationFrame(frame);
  }, [modelo]);
  function cambiar(clave: string, abierta: boolean) {
    if (!cargado.current) return;
    setEstado(anterior => {
      if (anterior[clave] === abierta) return anterior;
      const siguiente = { ...anterior, [clave]: abierta };
      try { sessionStorage.setItem('secciones-editor:' + modelo, JSON.stringify(siguiente)); } catch { /* Persistencia opcional de la interfaz. */ }
      return siguiente;
    });
  }
  return <Contexto.Provider value={{ estado, proyectoAbierto, cambiar, incidencias }}>{children}</Contexto.Provider>;
}

export function ControlesSecciones() {
  function todas(boton: HTMLButtonElement, abierta: boolean) {
    boton.closest('main')?.querySelectorAll<HTMLDetailsElement>('details[data-seccion-editor]').forEach(seccion => { seccion.open = abierta; });
  }
  return <div className={styles.accionesSecciones} role="group" aria-label="Secciones del editor">
    <button type="button" className={styles.secondary} onClick={evento => todas(evento.currentTarget, true)}>Desplegar todo</button>
    <button type="button" className={styles.secondary} onClick={evento => todas(evento.currentTarget, false)}>Plegar todo</button>
  </div>;
}

/** Conserva los controles montados, sus identificadores y la semántica fieldset/legend. */
export function SeccionEditor({ titulo, seccion, contenido = false, laminas = false, resumen: resumenExplicito, children, className, ...props }: ComponentProps<'fieldset'> & { titulo: ReactNode; seccion: string; contenido?: boolean; laminas?: boolean; resumen?: string }) {
  const { estado, proyectoAbierto, cambiar, incidencias } = useContext(Contexto);
  const id = useId();
  const clave = seccion + (props.id ? ':' + props.id : '');
  const abierta = estado[clave] ?? (laminas || contenido && !proyectoAbierto);
  const grupo = useRef<HTMLFieldSetElement>(null);
  const destinoAviso = useRef<HTMLElement | null>(null);
  const [lectura, setLectura] = useState({ resumen: '', destino: '', avisos: 0 });
  useEffect(() => {
    const nodo = grupo.current!;
    function medir() {
      const controles = [...nodo.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')];
      const valores = controles.flatMap(control => {
        if (control instanceof HTMLInputElement && ['checkbox', 'radio', 'hidden', 'file'].includes(control.type)) return control.type === 'file' ? [...control.files ?? []].map(f => f.name) : [];
        if (!control.value.trim()) return [];
        if (control instanceof HTMLSelectElement) return [control.selectedOptions[0]?.textContent?.trim() ?? ''];
        if (control instanceof HTMLInputElement && control.type === 'range') return [];
        return [control.value];
      });
      const elegidos = [...nodo.querySelectorAll<HTMLElement>('button[aria-pressed="true"], button[aria-current="step"]')].map(boton => boton.textContent?.trim() ?? '');
      const titular = controles.find(control => /title|titulo|nombre/.test(control.id) && control.value.trim());
      const zoom = controles.find(control => control instanceof HTMLInputElement && control.type === 'range' && /zoom/i.test(control.labels?.[0]?.textContent ?? control.getAttribute('aria-label') ?? ''));
      const resumen = (resumenExplicito ?? [...new Set([...(titular ? [titular.value] : []), ...elegidos, ...valores, ...(zoom ? ['zoom ' + Number(zoom.value).toLocaleString('es-ES')] : [])])].join(' · ')).replace(/\s+/g, ' ').slice(0, 180);
      const invalidos = controles.filter(control => control.getAttribute('aria-invalid') === 'true' || !(control instanceof HTMLInputElement && control.type === 'file') && (control.validity.valueMissing || control.validity.typeMismatch));
      const propias = incidencias.filter(aviso => { const campo = document.getElementById(aviso.campo); return campo && nodo.contains(campo); });
      const alertas = [...nodo.querySelectorAll<HTMLElement>('[role="alert"]')].filter(alerta => alerta.textContent?.trim());
      const destino = propias[0]?.campo ?? invalidos[0]?.id ?? '';
      destinoAviso.current = propias.length ? document.getElementById(propias[0].campo) : invalidos[0] ?? (nodo.getAttribute('aria-invalid') === 'true' ? nodo : alertas.length ? controles[0] : null);
      const avisos = propias.length + invalidos.filter(control => !propias.some(aviso => aviso.campo === control.id)).length + alertas.length + (nodo.getAttribute('aria-invalid') === 'true' && !propias.length && !invalidos.length ? 1 : 0);
      setLectura(anterior => anterior.resumen === resumen && anterior.destino === destino && anterior.avisos === avisos ? anterior : { resumen, destino, avisos });
    }
    const frame = requestAnimationFrame(medir);
    const observador = new MutationObserver(medir);
    observador.observe(nodo, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['value', 'aria-invalid', 'aria-pressed', 'aria-current', 'required'] });
    nodo.addEventListener('input', medir); nodo.addEventListener('change', medir);
    return () => { cancelAnimationFrame(frame); observador.disconnect(); nodo.removeEventListener('input', medir); nodo.removeEventListener('change', medir); };
  }, [children, incidencias, resumenExplicito]);
  return <div className={styles.seccionEditor}>
    <details data-seccion-editor={clave} open={abierta} onToggle={evento => cambiar(clave, evento.currentTarget.open)}>
      <summary className={styles.cabeceraSeccion}>
        <span className={styles.tituloSeccion}>{titulo}</span>
        <span className={styles.resumenSeccion}>{lectura.resumen || 'Sin contenido'}</span>
        <span className={styles.chevronSeccion} aria-hidden="true">⌄</span>
      </summary>
      <fieldset {...props} ref={grupo} className={`${className ?? ''} ${styles.grupoSeccion}`} aria-labelledby={id}>
        <legend id={id} className={styles.srOnly}>{titulo}</legend>{children}
      </fieldset>
    </details>
    {lectura.avisos > 0 && <button type="button" className={styles.avisoSeccion} onClick={() => {
      const campo = destinoAviso.current;
      if (campo) { desplegarCampo(campo); campo.focus({ preventScroll: true }); campo.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
    }}>⚠ {lectura.avisos} {lectura.avisos === 1 ? 'aviso' : 'avisos'} · Revisar <span className={styles.srOnly}>{titulo}</span></button>}
  </div>;
}
