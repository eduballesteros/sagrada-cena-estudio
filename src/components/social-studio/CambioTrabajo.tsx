'use client';

import { useEffect, useLayoutEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import styles from './SocialStudio.module.css';

type Cambio = { descripcion?: string; nombre: string; ejecutar: () => void; disparador: HTMLElement | null; arriba: number; izquierda: number };

// La comparación incluye todo el contenido persistente en memoria, también las láminas ocultas.
export function useCambioTrabajo(clave: string) {
  const [inicial, setInicial] = useState<string | null>(clave);
  const [cambio, setCambio] = useState<Cambio | null>(null);
  // El nuevo estado se captura antes de aceptar otra interacción, sin esperar un fotograma.
  if (inicial === null) setInicial(clave);
  const vigente = useRef({ clave, inicial });
  useLayoutEffect(() => { vigente.current = { clave, inicial }; }, [clave, inicial]);
  const [pendientes, establecerPendientes] = useState<boolean | null>(null);
  const hayCambios = pendientes ?? (inicial !== null && clave !== inicial);
  useEffect(() => {
    if (!hayCambios) return;
    const avisarSalida = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', avisarSalida);
    return () => window.removeEventListener('beforeunload', avisarSalida);
  }, [hayCambios]);
  function solicitar(nombre: string, ejecutar: () => void, disparador = document.activeElement as HTMLElement | null, descripcion?: string) {
    if (pendientes === false || (pendientes === null && (vigente.current.inicial === null || vigente.current.clave === vigente.current.inicial))) { disparador?.focus({ preventScroll: true }); ejecutar(); return; }
    const rect = disparador?.getBoundingClientRect();
    setCambio({ nombre, ejecutar, disparador, descripcion, arriba: rect?.bottom ?? 24, izquierda: rect?.left ?? 24 });
  }
  return {
    solicitar, establecerPendientes,
    establecerInicio: () => setInicial(null),
    dialogo: cambio && <DialogoCambio cambio={cambio} cerrar={() => setCambio(null)} />,
  };
}

function DialogoCambio({ cambio, cerrar }: { cambio: Cambio; cerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId(), descripcion = useId();
  useEffect(() => {
    const nodo = dialogo.current!;
    nodo.showModal();
    function colocar() {
      const rect = nodo.getBoundingClientRect();
      nodo.style.top = `${Math.max(16, Math.min(cambio.arriba + 8, window.innerHeight - rect.height - 16))}px`;
      nodo.style.left = `${Math.max(16, Math.min(cambio.izquierda, window.innerWidth - rect.width - 16))}px`;
    }
    colocar();
    window.addEventListener('resize', colocar);
    return () => { window.removeEventListener('resize', colocar); nodo.close(); };
  }, [cambio]);
  function terminar(descartar: boolean) {
    dialogo.current?.close();
    cerrar();
    cambio.disparador?.focus({ preventScroll: true });
    if (descartar) cambio.ejecutar();
  }
  function atraparFoco(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const botones = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
    const primero = botones[0], ultimo = botones[botones.length - 1];
    if (event.shiftKey && document.activeElement === primero) { event.preventDefault(); ultimo.focus(); }
    else if (!event.shiftKey && document.activeElement === ultimo) { event.preventDefault(); primero.focus(); }
  }
  return <dialog ref={dialogo} className={styles.changeDialog} aria-labelledby={titulo} aria-describedby={descripcion} onKeyDown={atraparFoco} onCancel={event => { event.preventDefault(); terminar(false); }}>
    <h2 id={titulo}>¿Cambiar el trabajo en curso?</h2>
    <p id={descripcion}>{cambio.descripcion ?? 'Se descartarán los textos, fotografías y láminas de este trabajo. Guarda el proyecto para conservarlo con sus fotos en este navegador, o guarda una ficha JSON y los originales como copia. Los proyectos ya guardados se conservan. Las fotografías permanecen en tu navegador y no se suben al servidor.'}</p>
    <div className={styles.buttonRow}>
      <button type="button" className={styles.secondary} autoFocus onClick={() => terminar(false)}>Conservar mi trabajo</button>
      <button type="button" className={styles.primary} onClick={() => terminar(true)}>Descartar y cambiar a {cambio.nombre}</button>
    </div>
  </dialog>;
}
