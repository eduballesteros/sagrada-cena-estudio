import { liberarLienzo } from './lienzos';
import { createContext, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { ContextoProyectos } from './ContextoProyectos';
import { guardarProyecto, errorProyecto, crearIdProyecto, obtenerBorrador, guardarBorrador, eliminarBorrador, solicitarPersistenciaAlmacenamiento, type BorradorProyecto, type ProyectoLocal, type FichaProyecto } from './proyectos-locales';
import { modelos } from './modelos';
import { archivoImagen, localImage, liberarImagen, type ImagenTrabajo } from './imagenes-locales';
import type { useCambioTrabajo } from './CambioTrabajo';
import { leerFicha, MAX_FICHA, type PublicacionFicha } from './ficha-trabajo';
import { fijarNombreProyecto } from './descargas';
import styles from './SocialStudio.module.css';
import { camposRevision, sustituirTextoRevision, type CampoRevision, type RevisionFicha } from './revision-campos';

type ContextoFicha = { ediciones: PublicacionFicha; editar: Dispatch<SetStateAction<PublicacionFicha>>; capturar: (valor: PublicacionFicha) => void; revision: RevisionFicha; modelo: string; datos: Record<string, unknown> };
type Par<T> = readonly [T, (valor: T) => void];
type Pares<T> = { [K in keyof T]: Par<T[K]> };
export const ContextoPublicacion = createContext<ContextoFicha | null>(null);
export type FichaEditor = { acciones: React.ReactNode; opciones: React.ReactNode; laminasModificadas: boolean[]; avisos: React.ReactNode; publicacion: ContextoFicha; reiniciar: (limpiarBorrador?: boolean) => void };
type RecursosAbiertos = Record<string, { imagen: ImagenTrabajo; nombre: string }>;
/** Fichas portátiles y proyectos completos: toda la persistencia se realiza en el navegador. */
export function useFichaTrabajo<T extends Record<string, unknown>>(modelo: string, pares: Pares<T>, cambio: ReturnType<typeof useCambioTrabajo>, opciones: {
  laminas?: string[];
  recargar?: string[]; preparar?: (datos: T) => Promise<() => void>;
  recursos?: Record<string, ImagenTrabajo | null | undefined>;
  restaurarRecursos?: (recursos: RecursosAbiertos, datos: T) => void;
  cargando?: boolean;
  activo?: boolean;
  aplicarRevision?: (campo: CampoRevision, texto: string) => boolean;
  elegirRevision?: (campo: CampoRevision) => void;
} = {}): FichaEditor {
  const proyectos = useContext(ContextoProyectos);
  const [proyecto, setProyecto] = useState<ProyectoLocal | null>(null);
  const [nombre, setNombre] = useState('');
  useEffect(() => { fijarNombreProyecto(nombre); return () => fijarNombreProyecto(''); }, [nombre]);
  const [guardada, setGuardada] = useState<string | null>(null);
  const [borrador, setBorrador] = useState<BorradorProyecto | null>(null);
  const [borradorLeido, setBorradorLeido] = useState(false);
  const restaurando = useRef(false);
  const solicitud = useRef(0);
  useEffect(() => () => { solicitud.current++; }, [modelo]);
  const actual = useRef<PublicacionFicha | null>(null);
  const [ediciones, editar] = useState<PublicacionFicha>({});
  const [guardando, setGuardando] = useState(false);
  const escritura = useRef(false);
  const intentoAutomatico = useRef('');
  const [mensaje, setMensaje] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const datos = Object.fromEntries(Object.entries(pares).map(([k, par]) => [k, (par as Par<unknown>)[0]])) as T;
  const clave = JSON.stringify([modelo, datos, ediciones, nombre, Object.entries(opciones.recursos ?? {}).map(([k, imagen]) => [k, imagen?.src]), opciones.laminas ?? []]);
  if (guardada === null) setGuardada(clave);
  const hayCambios = guardada !== null && guardada !== clave;
  const laminasGuardadas: string[] = guardada ? JSON.parse(guardada)[5] ?? [] : [];
  const laminasModificadas = (opciones.laminas ?? []).map((lamina, i) => lamina !== laminasGuardadas[i]);
  const establecerPendientes = cambio.establecerPendientes;
  useLayoutEffect(() => { establecerPendientes(hayCambios); }, [hayCambios, establecerPendientes]);
  const claveVigente = useRef(clave);
  useEffect(() => { claveVigente.current = clave; });
  // La carga se consume una sola vez; la instancia conserva su identidad al volver a guardar.
  const restaurarPendiente = useEffectEvent((pendiente: ProyectoLocal) => {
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
    if (proyectos.pendiente?.modelo === modelo) restaurarPendiente(proyectos.pendiente);
  }, [proyectos.pendiente, modelo]);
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
  const consultarBorrador = useEffectEvent(() => {
    let activo = true;
    if (opciones.activo === false) return () => {};
    const numero = solicitud.current;
    const vigente = () => activo && numero === solicitud.current;
    const abriendoProyecto = proyectos.pendiente?.modelo === modelo;
    Promise.resolve().then(async () => {
      if (!vigente()) return;
      setBorrador(null); setBorradorLeido(false);
      return abriendoProyecto ? undefined : obtenerBorrador(modelo);
    }).then(valor => { if (vigente()) setBorrador(valor ?? null); })
      .catch(() => { /* El guardado explícito sigue disponible si falla la recuperación. */ })
      .finally(() => { if (vigente()) setBorradorLeido(true); });
    return () => { activo = false; };
  });
  useEffect(() => consultarBorrador(), [modelo, opciones.activo]);
  const autoguardar = useEffectEvent(() => {
    try {
      const ficha = crearFicha();
      void guardarBorrador({ modelo, nombre, ficha, actualizadoEn: new Date().toISOString() })
        .catch(() => setMensaje('No se ha podido guardar el borrador automático. Puedes guardar el proyecto o una ficha JSON.'));
    } catch { /* Una ficha incompleta se volverá a intentar tras la siguiente edición. */ }
  });
  useEffect(() => {
    if (proyecto || !hayCambios || ocupado || opciones.cargando || opciones.activo === false || !borradorLeido || borrador) return;
    const temporizador = window.setTimeout(() => autoguardar(), 2500);
    return () => window.clearTimeout(temporizador);
  }, [clave, proyecto, hayCambios, ocupado, opciones.cargando, opciones.activo, borradorLeido, borrador]);
  async function descartarBorrador() {
    try { await eliminarBorrador(modelo); setBorrador(null); }
    catch (e) { setError(errorProyecto(e)); }
  }
  async function recuperarBorrador() {
    if (!borrador) return;
    const numero = ++solicitud.current;
    setOcupado(true); setError('');
    try {
      const ficha = leerFicha(JSON.stringify(borrador.ficha), modelo, datos);
      const aplicar = await opciones.preparar?.(ficha.datos);
      if (numero !== solicitud.current) return;
      aplicar?.();
      for (const k of Object.keys(pares) as (keyof T)[]) pares[k][1](ficha.datos[k]);
      editar(ficha.publicacion); actual.current = ficha.publicacion;
      setNombre(borrador.nombre); setBorrador(null);
      setMensaje('Borrador recuperado. Las fotografías no se incluyen en el autoguardado: vuelve a seleccionarlas antes de guardar el proyecto.');
    } catch (e) { if (numero === solicitud.current) setError(e instanceof Error ? e.message : errorProyecto(e)); }
    finally { if (numero === solicitud.current) setOcupado(false); }
  }
  async function guardarLocal(copia = false) {
    if (escritura.current || ocupado || opciones.cargando || opciones.activo === false) return;
    const nombreGuardado = nombre.trim() || ((modelos.find(m => m.id === modelo)?.nombre ?? (modelo === 'libre' ? 'Composición libre' : modelo)) + ' · ' + new Date().toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }));
    let ficha: FichaProyecto;
    try { ficha = crearFicha(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Revisa los datos antes de guardar el proyecto.'); return; }
    escritura.current = true; setGuardando(true);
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
        const reducido = document.createElement('canvas');
        try {
          reducido.width = 216; reducido.height = Math.round(lienzo.height * 216 / lienzo.width);
          reducido.getContext('2d')?.drawImage(lienzo, 0, 0, reducido.width, reducido.height);
          miniatura = await new Promise<Blob | null>(resolve => reducido.toBlob(resolve, 'image/webp', 0.7));
        } finally { liberarLienzo(reducido); }
      }
      const ahora = new Date().toISOString();
      const guardado: ProyectoLocal = { id: !copia && proyecto ? proyecto.id : crearIdProyecto(), nombre: nombreGuardado, modelo, creadoEn: !copia && proyecto ? proyecto.creadoEn : ahora, actualizadoEn: ahora, ficha, recursos, miniatura };
      void solicitarPersistenciaAlmacenamiento();
      await guardarProyecto(guardado);
      let borradorLimpio = true;
      try { await eliminarBorrador(modelo); } catch { borradorLimpio = false; }
      if (numero !== solicitud.current) return;
      setProyecto(guardado); setBorrador(null);
      // El nombre sugerido pertenece al estado guardado, sin ocultar ediciones durante la escritura.
      const partes = JSON.parse(clave); partes[3] = nombreGuardado;
      setGuardada(JSON.stringify(partes));
      if (claveVigente.current === clave) setNombre(nombreGuardado);
      if (claveVigente.current === clave) cambio.establecerInicio();
      setMensaje(borradorLimpio ? '' : 'No se ha podido limpiar el borrador anterior.');
    } catch (e) { if (numero === solicitud.current) setError(errorProyecto(e)); }
    finally { escritura.current = false; if (numero === solicitud.current) { setOcupado(false); setGuardando(false); } }
  }
  const guardarVigente = useEffectEvent(() => { void guardarLocal(); });
  useEffect(() => {
    if (!proyecto || !hayCambios || ocupado || opciones.cargando || opciones.activo === false || restaurando.current || intentoAutomatico.current === clave) return;
    const temporizador = window.setTimeout(() => { intentoAutomatico.current = clave; guardarVigente(); }, 1500);
    return () => window.clearTimeout(temporizador);
  }, [proyecto, hayCambios, ocupado, opciones.cargando, opciones.activo, clave]);
  const guardarAtajo = useEffectEvent((evento: KeyboardEvent) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 's' && opciones.activo !== false) {
      evento.preventDefault();
      if (!proyecto || hayCambios || error) guardarVigente();
    }
  });
  useEffect(() => {
    const escuchar = (evento: KeyboardEvent) => guardarAtajo(evento);
    window.addEventListener('keydown', escuchar);
    return () => window.removeEventListener('keydown', escuchar);
  }, []);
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
        actual.current = ficha.publicacion; setProyecto(null); setNombre('');
        setMensaje(ficha.recargar.length ? 'Ficha abierta. Vuelve a cargar: ' + ficha.recargar.join('; ') + '. Revisa los encuadres y créditos.' : 'Ficha abierta. Revisa los datos antes de descargar.');
      }, entrada.current?.previousElementSibling as HTMLElement);
    } catch (e) { if (numero === solicitud.current) setError((e instanceof Error ? e.message : 'No se ha podido abrir la ficha.') + ' Se conserva tu trabajo en curso.'); }
    finally { if (numero === solicitud.current) setOcupado(false); }
  }
  const numeros = laminasModificadas.flatMap((modificada, i) => modificada ? [i + 1] : []);
  const estado = error ? 'error' : guardando ? 'guardando' : !proyecto ? 'nuevo' : hayCambios || opciones.cargando ? 'pendiente' : 'guardado';
  const textoEstado = estado === 'error' ? 'Error al guardar · ' + error : estado === 'guardando' ? 'Guardando…' : estado === 'nuevo' ? 'Trabajo nuevo · sin guardar' : estado === 'pendiente' ? 'Cambios sin guardar' + (numeros.length ? ' · en láminas ' + numeros.join(', ').replace(/, ([^,]*)$/, ' y $1') : '') : 'Guardado · ' + new Date(proyecto!.actualizadoEn).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  const estadoCompacto = estado === 'guardado' ? new Date(proyecto!.actualizadoEn).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : estado === 'guardando' ? 'Guardando…' : estado === 'error' ? 'Error al guardar' : 'Sin guardar';
  const acciones = <div className={styles.barraProyecto}>
    <label className={styles.nombreProyecto}>Nombre del proyecto<input aria-label="Nombre del proyecto" maxLength={160} value={nombre} placeholder="Nombre del trabajo" onChange={evento => setNombre(evento.target.value)} /></label>
    <div className={styles.filaGuardado}>
      <p role="status" aria-live="polite" aria-atomic="true" className={styles.estadoProyecto} data-estado={estado}><span aria-hidden="true">{estado === 'guardado' ? '✓' : estado === 'error' ? '!' : estado === 'guardando' ? '◷' : '●'}</span> <span className={styles.estadoCompleto}>{textoEstado}</span><span className={styles.soloMovil} aria-hidden="true">{estadoCompacto}</span></p>
      <button type="button" className={styles.primary} aria-label={proyecto && !hayCambios && !opciones.cargando && !error ? 'Guardado' : 'Guardar proyecto'} disabled={ocupado || opciones.cargando || (!!proyecto && !hayCambios && !error)} onClick={() => void guardarLocal()}><span className={styles.soloEscritorio}>{proyecto && !hayCambios && !opciones.cargando && !error ? 'Guardado' : 'Guardar proyecto'}</span><span className={styles.soloMovil} aria-hidden="true">Guardar</span></button>
    </div>
  </div>;
  const opcionesMenu = <>
    <button type="button" className={styles.secondary} disabled={ocupado || opciones.cargando} onClick={() => void guardarLocal(true)}>Guardar copia</button>
    <button type="button" className={styles.secondary} disabled={ocupado} onClick={guardar}>Guardar ficha</button>
    <button type="button" className={styles.secondary} disabled={ocupado} onClick={() => entrada.current?.click()}>Abrir ficha</button>
    <input ref={entrada} type="file" accept=".json,application/json" aria-label="Archivo de ficha de trabajo" hidden onChange={evento => { void abrir(evento.target.files?.[0]); evento.target.value = ''; }} />
  </>;
  const avisos = <>
    {borrador && !proyecto && <div className={styles.notice}><p>Hay un borrador anterior de este modelo, sin fotografías.</p><div className={styles.buttonRow}><button type="button" className={styles.secondary} disabled={ocupado} onClick={() => void recuperarBorrador()}>Recuperar borrador</button><button type="button" className={styles.secondary} disabled={ocupado} onClick={() => void descartarBorrador()}>Descartar</button></div></div>}
    {mensaje && <p role="status" className={styles.help}>{mensaje}</p>}
  </>;
  return {
    acciones, opciones: opcionesMenu, laminasModificadas, avisos, publicacion: { ediciones, editar, capturar: valor => { actual.current = valor; }, modelo, datos,
      revision: {
        campos: camposRevision(modelo, datos),
        aplicar: (campo, texto) => {
          const vigente = camposRevision(modelo, datos).find(c => JSON.stringify(c.ruta) === JSON.stringify(campo.ruta));
          if (!vigente || vigente.texto !== campo.texto || ocupado || opciones.cargando) return;
          if (opciones.aplicarRevision?.(campo, texto)) return;
          const [raiz, ...resto] = campo.ruta;
          const par = pares[raiz as keyof T];
          if (par) par[1](sustituirTextoRevision(par[0], resto, texto));
        },
        elegir: campo => {
          opciones.elegirRevision?.(campo);
          if (['laminas', 'fotos'].includes(String(campo.ruta[0]))) {
            const lista = datos[String(campo.ruta[0])] as { id: number }[];
            const id = lista[Number(campo.ruta[1])]?.id;
            if (id !== undefined && pares.activa) (pares.activa as Par<unknown>)[1](id);
          }
        },
      },
    },
    reiniciar: (limpiarBorrador = true) => {
      solicitud.current++; intentoAutomatico.current = ''; setGuardando(false);
      setProyecto(null); setNombre(''); setGuardada(null); setBorrador(null); setBorradorLeido(true);
      if (limpiarBorrador) void eliminarBorrador(modelo).catch(() => setError('No se ha podido limpiar el borrador anterior.'));
      setOcupado(false); editar({}); actual.current = null; setMensaje(''); setError('');
    },
  };
}
