import { createContext, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { useCambioTrabajo } from './CambioTrabajo';
import { leerFicha, MAX_FICHA, type PublicacionFicha } from './ficha-trabajo';
import styles from './SocialStudio.module.css';

type ContextoFicha = { ediciones: PublicacionFicha; editar: Dispatch<SetStateAction<PublicacionFicha>>; capturar: (valor: PublicacionFicha) => void };
type Par<T> = readonly [T, (valor: T) => void];
type Pares<T> = { [K in keyof T]: Par<T[K]> };
export const ContextoPublicacion = createContext<ContextoFicha | null>(null);
export type FichaEditor = { acciones: React.ReactNode; avisos: React.ReactNode; publicacion: ContextoFicha; reiniciar: () => void };
/** Guardar descarga un archivo y abrir usa el selector local, sin almacenamiento persistente. */
export function useFichaTrabajo<T extends Record<string, unknown>>(modelo: string, pares: Pares<T>, cambio: ReturnType<typeof useCambioTrabajo>, opciones: {
  recargar?: string[]; preparar?: (datos: T) => Promise<() => void>;
} = {}): FichaEditor {
  const solicitud = useRef(0);
  useEffect(() => () => { solicitud.current++; }, [modelo]);
  const actual = useRef<PublicacionFicha | null>(null);
  const [ediciones, editar] = useState<PublicacionFicha>({});
  const [mensaje, setMensaje] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const datos = Object.fromEntries(Object.entries(pares).map(([k, par]) => [k, (par as Par<unknown>)[0]])) as T;
  function guardar() {
    try {
      const ficha = { aplicacion: 'Sagrada Cena', version: 1, modelo, datos, publicacion: actual.current ?? ediciones, recargar: opciones.recargar ?? [] };
      const contenido = JSON.stringify(ficha, null, 2);
      if (new Blob([contenido]).size > MAX_FICHA) throw new Error('La ficha supera 512 KiB. Reduce los textos.');
      leerFicha(contenido, modelo, datos);
      const url = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }));
      const enlace = document.createElement('a'); enlace.href = url; enlace.download = 'sagrada-cena-' + modelo + '.json'; enlace.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError(''); setMensaje('Ficha preparada. Comprueba la descarga. No contiene fotografías ni imágenes propias.');
    } catch (e) { setError(e instanceof Error ? e.message : 'No se ha podido guardar la ficha.'); }
  }
  async function abrir(archivo?: File) {
    if (!archivo) return;
    const numero = ++solicitud.current;
    setOcupado(true); setError(''); setMensaje('');
    try {
      if (archivo.size > MAX_FICHA) throw new Error('La ficha supera el máximo de 512 KiB.');
      const ficha = leerFicha(await archivo.text(), modelo, datos);
      const aplicarRecursos = await opciones.preparar?.(ficha.datos);
      if (numero !== solicitud.current) return;
      cambio.solicitar('la ficha seleccionada', () => {
        aplicarRecursos?.();
        for (const k of Object.keys(pares) as (keyof T)[]) pares[k][1](ficha.datos[k]);
        editar(ficha.publicacion);
        setMensaje(ficha.recargar.length ? 'Ficha abierta. Vuelve a cargar: ' + ficha.recargar.join('; ') + '. Revisa los encuadres y créditos.' : 'Ficha abierta. Revisa los datos antes de descargar.');
      }, entrada.current?.previousElementSibling as HTMLElement);
    } catch (e) { if (numero === solicitud.current) setError((e instanceof Error ? e.message : 'No se ha podido abrir la ficha.') + ' Se conserva tu trabajo en curso.'); }
    finally { if (numero === solicitud.current) setOcupado(false); }
  }
  const acciones = <>
    <button type="button" className={styles.secondary} disabled={ocupado} onClick={guardar}>Guardar ficha</button>
    <button type="button" className={styles.secondary} disabled={ocupado} onClick={() => entrada.current?.click()}>Abrir ficha</button>
    <input ref={entrada} type="file" accept=".json,application/json" aria-label="Archivo de ficha de trabajo" hidden onChange={evento => { void abrir(evento.target.files?.[0]); evento.target.value = ''; }} />
  </>;
  const avisos = error || mensaje ? <>
    {error && <p role="alert" className={styles.notice}>{error}</p>}
    {mensaje && <p role="status" className={styles.help}>{mensaje}</p>}
  </> : null;
  return { acciones, avisos, publicacion: { ediciones, editar, capturar: valor => { actual.current = valor; } }, reiniciar: () => { solicitud.current++; setOcupado(false); editar({}); actual.current = null; setMensaje(''); setError(''); } };
}
