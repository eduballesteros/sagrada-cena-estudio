import type { PublicacionFicha } from './ficha-trabajo';

export type FichaProyecto = { aplicacion: string; version: number; modelo: string; datos: Record<string, unknown>; publicacion: PublicacionFicha; recargar: string[] };
export type RecursoProyecto = { clave: string; nombre: string; blob: Blob };
export type ProyectoLocal = { id: string; nombre: string; modelo: string; creadoEn: string; actualizadoEn: string; ficha: FichaProyecto; recursos: RecursoProyecto[]; miniatura: Blob | null };
const base = 'sagrada-cena-proyectos';

export function errorProyecto(error: unknown) {
  return error instanceof DOMException && error.name === 'QuotaExceededError'
    ? 'No queda espacio para guardar este proyecto. Libera espacio o elimina una copia antigua. Tu trabajo sigue abierto; puedes guardar una ficha JSON.'
    : 'No se ha podido acceder a los proyectos de este navegador. Comprueba los permisos de almacenamiento y vuelve a intentarlo. Tu trabajo sigue abierto; puedes guardar una ficha JSON.';
}

/** Cada operación termina al confirmar la transacción, nunca solo al completar la petición. */
async function operar<T>(modo: IDBTransactionMode, accion: (almacen: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const solicitud = indexedDB.open(base, 1);
    let bloqueada = false;
    solicitud.onupgradeneeded = () => solicitud.result.createObjectStore('proyectos', { keyPath: 'id' });
    solicitud.onsuccess = () => { if (bloqueada) solicitud.result.close(); else resolve(solicitud.result); };
    solicitud.onerror = () => reject(solicitud.error);
    solicitud.onblocked = () => { bloqueada = true; reject(new Error('Almacenamiento bloqueado')); };
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaccion = db.transaction('proyectos', modo);
      const solicitud = accion(transaccion.objectStore('proyectos'));
      transaccion.oncomplete = () => resolve(solicitud.result);
      transaccion.onabort = () => reject(transaccion.error ?? solicitud.error);
      transaccion.onerror = () => reject(transaccion.error ?? solicitud.error);
    });
  } finally { db.close(); }
}
export const listarProyectos = async () => (await operar('readonly', a => a.getAll()) as ProyectoLocal[]).sort((a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn));
export const guardarProyecto = (proyecto: ProyectoLocal) => operar('readwrite', a => a.put(proyecto));
export const eliminarProyecto = (id: string) => operar('readwrite', a => a.delete(id));
export function copiarProyecto(proyecto: ProyectoLocal): ProyectoLocal {
  const ahora = new Date().toISOString();
  return { ...proyecto, id: crypto.randomUUID(), nombre: proyecto.nombre.slice(0, 152) + ' · Copia', creadoEn: ahora, actualizadoEn: ahora };
}
