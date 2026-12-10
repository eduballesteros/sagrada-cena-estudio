import { useEffect, useRef, useState } from 'react';
import { modelos } from './modelos';
import { copiarProyecto, eliminarProyecto, errorProyecto, guardarProyecto, listarProyectos, obtenerProyecto, renombrarProyecto, estimarAlmacenamiento, suscribirCambiosProyectos, type ResumenProyecto, type ProyectoLocal } from './proyectos-locales';
import { asegurarProyectosIniciales } from './proyectos-iniciales';
import styles from './SocialStudio.module.css';

export const nombreModeloProyecto = (modelo: string) => modelos.find(m => m.id === modelo)?.nombre ?? (modelo === 'libre' ? 'Composición libre' : modelo);

function Miniatura({ blob }: { blob: Blob | null }) {
  const imagen = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!blob || !imagen.current) return;
    const direccion = URL.createObjectURL(blob); imagen.current.src = direccion;
    return () => URL.revokeObjectURL(direccion);
  }, [blob]);
  // El nombre del proyecto acompaña a la vista previa decorativa.
  // eslint-disable-next-line @next/next/no-img-element
  return blob ? <img ref={imagen} alt="" className={styles.proyectoMiniatura} /> : <div className={styles.proyectoMiniatura} aria-hidden="true" />;
}

export default function TrabajosGuardados({ abrir }: { abrir: (proyecto: ProyectoLocal) => void }) {
  const [trabajos, setTrabajos] = useState<ResumenProyecto[]>([]);
  const [busqueda, setBusqueda] = useState(''), [error, setError] = useState(''), [estado, setEstado] = useState('');
  const [cargando, setCargando] = useState(true), [ocupado, setOcupado] = useState(false);
  const [accion, setAccion] = useState<{ tipo: 'renombrar' | 'eliminar'; proyecto: ResumenProyecto; origen: HTMLElement } | null>(null);
  const [espacio, setEspacio] = useState<number | undefined>();
  async function actualizar() { setTrabajos(await listarProyectos()); setEspacio((await estimarAlmacenamiento())?.usage); }
  useEffect(() => {
    let activo = true;
    async function refrescar(inicial = false) {
      try {
        if (inicial) await asegurarProyectosIniciales();
        const [lista, estimacion] = await Promise.all([listarProyectos(), estimarAlmacenamiento()]);
        if (activo) { setTrabajos(lista); setEspacio(estimacion?.usage); }
      } catch (e) { if (activo) setError(errorProyecto(e)); }
      finally { if (activo) setCargando(false); }
    }
    void refrescar(true);
    const cancelar = suscribirCambiosProyectos(() => { void refrescar(); });
    return () => { activo = false; cancelar(); };
  }, []);
  async function ejecutar(operacion: () => Promise<unknown>, mensaje: string) {
    setOcupado(true); setError('');
    try { await operacion(); await actualizar(); setEstado(mensaje); return true; }
    catch (e) { setError(errorProyecto(e)); return false; }
    finally { setOcupado(false); }
  }
  async function abrirGuardado(id: string) {
    setOcupado(true); setError('');
    try { abrir(await obtenerProyecto(id)); }
    catch (e) { setError(errorProyecto(e)); }
    finally { setOcupado(false); }
  }
  const normalizar = (valor: string) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const visibles = trabajos.filter(p => normalizar(p.nombre + ' ' + nombreModeloProyecto(p.modelo) + ' ' + p.modelo).includes(normalizar(busqueda)));
  function cerrar() { const origen = accion?.origen; setAccion(null); requestAnimationFrame(() => { if (origen?.isConnected) origen.focus(); else document.getElementById('buscar-trabajos')?.focus(); }); }
  return <section className={styles.trabajos} aria-labelledby="trabajos-titulo">
    <h2 id="trabajos-titulo">Trabajos guardados</h2>
    <p className={styles.help}>Mis trabajos · Se guardan con sus fotografías solo en este navegador. Conserva una ficha JSON y las imágenes originales como copia de seguridad. Al borrar los datos del navegador también se eliminan estos proyectos.{espacio !== undefined && <> Espacio aproximado ocupado en este origen: {(espacio / (1024 * 1024)).toLocaleString('es', { maximumFractionDigits: 1 })} MB.</>}</p>
    <label className={styles.field}>Buscar por nombre o modelo<input id="buscar-trabajos" type="search" value={busqueda} onChange={evento => setBusqueda(evento.target.value)} /></label>
    {cargando ? <p role="status">Cargando trabajos…</p> : !trabajos.length ? <p className={styles.help}>Todavía no hay trabajos guardados. Abre un editor y pulsa «Guardar proyecto» para retomarlo en este navegador.</p> : !visibles.length ? <p role="status">No hay trabajos que coincidan con la búsqueda.</p> : <div className={styles.proyectosLista}>
      {visibles.map(proyecto => <article key={proyecto.id} className={styles.proyectoTarjeta} aria-label={proyecto.nombre}>
        <Miniatura blob={proyecto.miniatura} /><div>
          <h3>{proyecto.nombre}</h3><p className={styles.help}>{nombreModeloProyecto(proyecto.modelo)}</p>
          <p className={styles.help}>Guardado <time dateTime={proyecto.actualizadoEn}>{new Date(proyecto.actualizadoEn).toLocaleString('es')}</time></p>
          <div className={styles.buttonRow}>
            <button type="button" className={styles.secondary} disabled={ocupado} onClick={() => void abrirGuardado(proyecto.id)}>Abrir</button>
            <button type="button" className={styles.secondary} disabled={ocupado} onClick={() => void ejecutar(async () => guardarProyecto(copiarProyecto(await obtenerProyecto(proyecto.id))), 'Proyecto duplicado.')}>Duplicar</button>
            <button type="button" className={styles.secondary} disabled={ocupado} onClick={evento => setAccion({ tipo: 'renombrar', proyecto, origen: evento.currentTarget })}>Renombrar</button>
            <button type="button" className={styles.secondary} disabled={ocupado} onClick={evento => setAccion({ tipo: 'eliminar', proyecto, origen: evento.currentTarget })}>Eliminar</button>
          </div>
        </div>
      </article>)}
    </div>}
    {ocupado && <p role="status" className={styles.help}>Procesando proyecto…</p>}
    {estado && <p role="status" className={styles.help}>{estado}</p>}
    {error && <p role="alert" className={styles.notice}>{error}</p>}
    {accion && <DialogoProyecto key={accion.proyecto.id + accion.tipo} tipo={accion.tipo} nombre={accion.proyecto.nombre} ocupado={ocupado} error={error} cerrar={cerrar} confirmar={async nombre => {
      const resultado = await ejecutar(() => accion.tipo === 'eliminar' ? eliminarProyecto(accion.proyecto.id) : renombrarProyecto(accion.proyecto.id, nombre), accion.tipo === 'eliminar' ? 'Proyecto eliminado.' : 'Proyecto renombrado.');
      if (resultado) cerrar();
    }} />}
  </section>;
}

function DialogoProyecto({ tipo, nombre, ocupado, error, cerrar, confirmar }: { tipo: 'renombrar' | 'eliminar'; nombre: string; ocupado: boolean; error: string; cerrar: () => void; confirmar: (nombre: string) => Promise<void> }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [nuevo, setNuevo] = useState(nombre);
  useEffect(() => { const nodo = dialogo.current!; nodo.showModal(); return () => nodo.close(); }, []);
  return <dialog ref={dialogo} className={styles.changeDialog} aria-labelledby="dialogo-proyecto-titulo" aria-describedby="dialogo-proyecto-texto" onCancel={evento => { evento.preventDefault(); if (!ocupado) cerrar(); }}>
    <form onSubmit={evento => { evento.preventDefault(); if (!ocupado && nuevo.trim()) void confirmar(nuevo.trim()); }}>
      <h2 id="dialogo-proyecto-titulo">{tipo === 'eliminar' ? '¿Eliminar este proyecto?' : 'Renombrar proyecto'}</h2>
      <p id="dialogo-proyecto-texto">{tipo === 'eliminar' ? 'Se eliminará «' + nombre + '» con sus imágenes guardadas. Esta acción no se puede deshacer.' : 'Escribe el nombre con el que quieres encontrar este trabajo.'}</p>
      {tipo === 'renombrar' && <label className={styles.field}>Nombre del proyecto<input autoFocus required maxLength={160} value={nuevo} disabled={ocupado} onChange={evento => setNuevo(evento.target.value)} /></label>}
      <div className={styles.buttonRow}><button type="button" autoFocus={tipo === 'eliminar'} className={styles.secondary} disabled={ocupado} onClick={cerrar}>Cancelar</button><button type="submit" className={styles.secondary} disabled={ocupado || !nuevo.trim()}>{tipo === 'eliminar' ? 'Eliminar proyecto' : 'Guardar nombre'}</button></div>
      {error && <p role="alert" className={styles.notice}>{error}</p>}
    </form>
  </dialog>;
}
