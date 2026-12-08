import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { ContextoProyectos } from './ContextoProyectos';
import { guardarProyecto, errorProyecto, type ProyectoLocal, type FichaProyecto } from './proyectos-locales';
import { archivoImagen, localImage, liberarImagen, type ImagenTrabajo } from './imagenes-locales';
import type { useCambioTrabajo } from './CambioTrabajo';
import { leerFicha, MAX_FICHA, type PublicacionFicha } from './ficha-trabajo';
import styles from './SocialStudio.module.css';

type ContextoFicha = { ediciones: PublicacionFicha; editar: Dispatch<SetStateAction<PublicacionFicha>>; capturar: (valor: PublicacionFicha) => void };
type Par<T> = readonly [T, (valor: T) => void];
type Pares<T> = { [K in keyof T]: Par<T[K]> };
export const ContextoPublicacion = createContext<ContextoFicha | null>(null);
export type FichaEditor = { acciones: React.ReactNode; avisos: React.ReactNode; publicacion: ContextoFicha; reiniciar: () => void };
type RecursosAbiertos = Record<string, { imagen: ImagenTrabajo; nombre: string }>;
/** Fichas portátiles y proyectos completos: toda la persistencia se realiza en el navegador. */
export function useFichaTrabajo<T extends Record<string, unknown>>(modelo: string, pares: Pares<T>, cambio: ReturnType<typeof useCambioTrabajo>, opciones: {
  recargar?: string[]; preparar?: (datos: T) => Promise<() => void>;
  recursos?: Record<string, ImagenTrabajo | null | undefined>;
  restaurarRecursos?: (recursos: RecursosAbiertos, datos: T) => void;
  cargando?: boolean;
} = {}): FichaEditor {
  const proyectos = useContext(ContextoProyectos);
  const [proyecto, setProyecto] = useState<ProyectoLocal | null>(null);
  const [nombre, setNombre] = useState('');
  const [guardada, setGuardada] = useState('');
  const restaurando = useRef(false);
  const solicitud = useRef(0);
  useEffect(() => () => { solicitud.current++; }, [modelo]);
  const actual = useRef<PublicacionFicha | null>(null);
  const [ediciones, editar] = useState<PublicacionFicha>({});
  const [mensaje, setMensaje] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const datos = Object.fromEntries(Object.entries(pares).map(([k, par]) => [k, (par as Par<unknown>)[0]])) as T;
  const clave = JSON.stringify([modelo, datos, ediciones, nombre, Object.entries(opciones.recursos ?? {}).map(([k, imagen]) => [k, imagen?.src])]);
  const claveVigente = useRef(clave);
  useEffect(() => { claveVigente.current = clave; });
  // La carga se consume una sola vez; la instancia conserva su identidad al volver a guardar.
  useEffect(() => {
    const pendiente = proyectos.pendiente;
    if (!pendiente || pendiente.modelo !== modelo) return;
    proyectos.abrir(null);
    const numero = ++solicitud.current;
    const abiertos: RecursosAbiertos = {};
    async function restaurar() {
      setOcupado(true); setError('');
      try {
        const ficha = leerFicha(JSON.stringify(pendiente!.ficha), modelo, datos);
        for (const recurso of pendiente!.recursos) {
          abiertos[recurso.clave] = { imagen: await localImage(new File([recurso.blob], recurso.nombre, { type: recurso.blob.type })), nombre: recurso.nombre };
        }
        const aplicar = await opciones.preparar?.(ficha.datos);
        if (numero !== solicitud.current) { Object.values(abiertos).forEach(r => liberarImagen(r.imagen)); return; }
        aplicar?.();
        for (const k of Object.keys(pares) as (keyof T)[]) pares[k][1](ficha.datos[k]);
        opciones.restaurarRecursos?.(abiertos, ficha.datos);
        editar(ficha.publicacion); actual.current = ficha.publicacion;
        setProyecto(pendiente); setNombre(pendiente!.nombre);
        restaurando.current = true;
        setMensaje('Proyecto abierto con sus imágenes locales. Revisa los datos antes de descargar.');
        requestAnimationFrame(() => {
          const cabecera = document.querySelector<HTMLElement>('main h1, #editor-title');
          cabecera?.setAttribute('tabindex', '-1'); cabecera?.focus({ preventScroll: true });
          window.scrollTo({ top: 0 });
        });
      } catch (e) {
        Object.values(abiertos).forEach(r => liberarImagen(r.imagen));
        if (numero === solicitud.current) setError(e instanceof Error ? e.message : errorProyecto(e));
      } finally { if (numero === solicitud.current) setOcupado(false); }
    }
    void restaurar();
  });
  useEffect(() => {
    if (restaurando.current) { restaurando.current = false; setGuardada(clave); cambio.establecerInicio(); }
  }, [clave, cambio]);
  function crearFicha(): FichaProyecto {
    const ficha = { aplicacion: 'Sagrada Cena', version: 1, modelo, datos, publicacion: actual.current ?? ediciones, recargar: opciones.recargar ?? [] };
    const contenido = JSON.stringify(ficha);
    if (new Blob([contenido]).size > MAX_FICHA) throw new Error('La ficha supera 512 KiB. Reduce los textos.');
    leerFicha(contenido, modelo, datos);
    return ficha;
  }
  async function guardarLocal(copia = false) {
    if (!nombre.trim()) { setError('Escribe un nombre para el proyecto.'); return; }
    let ficha: FichaProyecto;
    try { ficha = crearFicha(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Revisa los datos antes de guardar el proyecto.'); return; }
    setOcupado(true); setError(''); setMensaje('');
    const numero = solicitud.current;
    try {
      const recursos = [];
      for (const [clave, imagen] of Object.entries(opciones.recursos ?? {})) {
        if (!imagen) continue;
        let archivo = archivoImagen(imagen);
        if (!archivo) {
          // Solo se leen recursos oficiales del mismo origen; las fotos locales ya tienen su File.
          const direccion = new URL(imagen.src, location.href);
          if (direccion.origin !== location.origin) throw new Error('Recurso ajeno al navegador');
          const respuesta = await fetch(direccion);
          if (!respuesta.ok) throw new Error('Recurso no disponible');
          const blob = await respuesta.blob();
          archivo = new File([blob], direccion.pathname.split('/').at(-1) || 'imagen', { type: blob.type });
        }
        recursos.push({ clave, nombre: archivo.name, blob: archivo });
      }
      const lienzo = document.querySelector<HTMLCanvasElement>('#lienzo canvas');
      let miniatura: Blob | null = null;
      if (lienzo?.width) {
        const reducido = document.createElement('canvas'); reducido.width = 216; reducido.height = Math.round(lienzo.height * 216 / lienzo.width);
        reducido.getContext('2d')?.drawImage(lienzo, 0, 0, reducido.width, reducido.height);
        miniatura = await new Promise<Blob | null>(resolve => reducido.toBlob(resolve, 'image/webp', 0.7));
      }
      const ahora = new Date().toISOString();
      const guardado: ProyectoLocal = { id: !copia && proyecto ? proyecto.id : crypto.randomUUID(), nombre: nombre.trim(), modelo, creadoEn: !copia && proyecto ? proyecto.creadoEn : ahora, actualizadoEn: ahora, ficha, recursos, miniatura };
      await guardarProyecto(guardado);
      if (numero !== solicitud.current) return;
      setProyecto(guardado); setGuardada(clave);
      if (claveVigente.current === clave) cambio.establecerInicio();
      setMensaje(copia ? 'Copia guardada en este navegador.' : 'Proyecto guardado en este navegador.');
    } catch (e) { if (numero === solicitud.current) setError(errorProyecto(e)); }
    finally { if (numero === solicitud.current) setOcupado(false); }
  }
  function guardar() {
    try {
      const ficha = crearFicha();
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
        actual.current = ficha.publicacion; setProyecto(null); setGuardada(''); setNombre('');
        setMensaje(ficha.recargar.length ? 'Ficha abierta. Vuelve a cargar: ' + ficha.recargar.join('; ') + '. Revisa los encuadres y créditos.' : 'Ficha abierta. Revisa los datos antes de descargar.');
      }, entrada.current?.previousElementSibling as HTMLElement);
    } catch (e) { if (numero === solicitud.current) setError((e instanceof Error ? e.message : 'No se ha podido abrir la ficha.') + ' Se conserva tu trabajo en curso.'); }
    finally { if (numero === solicitud.current) setOcupado(false); }
  }
  const acciones = <>
    <label className={styles.nombreProyecto}>Nombre del proyecto<input aria-label="Nombre del proyecto" maxLength={160} value={nombre} disabled={ocupado} placeholder="Crónica · Nombre del acto" onChange={evento => setNombre(evento.target.value)} /></label>
    <button type="button" className={styles.secondary} disabled={ocupado || opciones.cargando} onClick={() => void guardarLocal()}>Guardar proyecto</button>
    <button type="button" className={styles.secondary} disabled={ocupado || opciones.cargando} onClick={() => void guardarLocal(true)}>Guardar copia</button>
    <button type="button" className={styles.secondary} disabled={ocupado} onClick={guardar}>Guardar ficha</button>
    <button type="button" className={styles.secondary} disabled={ocupado} onClick={() => entrada.current?.click()}>Abrir ficha</button>
    <input ref={entrada} type="file" accept=".json,application/json" aria-label="Archivo de ficha de trabajo" hidden onChange={evento => { void abrir(evento.target.files?.[0]); evento.target.value = ''; }} />
  </>;
  const avisos = <>
    <p role="status" className={styles.help}>{proyecto && guardada === clave && !opciones.cargando ? 'Guardado en este navegador · ' + new Date(proyecto.actualizadoEn).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : 'Cambios sin guardar'}</p>
    {error && <p role="alert" className={styles.notice}>{error}</p>}
    {mensaje && <p role="status" className={styles.help}>{mensaje}</p>}
  </>;
  return { acciones, avisos, publicacion: { ediciones, editar, capturar: valor => { actual.current = valor; } }, reiniciar: () => { solicitud.current++; setProyecto(null); setNombre(''); setGuardada(''); setOcupado(false); editar({}); actual.current = null; setMensaje(''); setError(''); } };
}
