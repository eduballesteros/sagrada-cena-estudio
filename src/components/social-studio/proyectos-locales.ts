import type { PublicacionFicha } from './ficha-trabajo';

export type FichaProyecto = { aplicacion: string; version: number; modelo: string; datos: Record<string, unknown>; publicacion: PublicacionFicha; recargar: string[] };
export type RecursoProyecto = { clave: string; nombre: string; blob: Blob };
export type ResumenProyecto = { id: string; nombre: string; modelo: string; creadoEn: string; actualizadoEn: string; miniatura: Blob | null; cantidadRecursos: number; bytesRecursos: number };
// Se conserva el contrato de recursos de v1, con su clave y nombre original.
export type ProyectoLocal = Omit<ResumenProyecto, 'cantidadRecursos' | 'bytesRecursos'> & { ficha: FichaProyecto; recursos: RecursoProyecto[] };
export type BorradorProyecto = { modelo: string; actualizadoEn: string; nombre: string; ficha: FichaProyecto };
type ContenidoProyecto = { id: string; ficha: FichaProyecto; recursos: Blob[]; referenciasRecursos: { clave: string; nombre: string }[] };
const base = 'sagrada-cena-proyectos';

export function errorProyecto(error: unknown) {
  return error instanceof DOMException && error.name === 'QuotaExceededError'
    ? 'No queda espacio para guardar este proyecto. Libera espacio o elimina una copia antigua. Tu trabajo sigue abierto; puedes guardar una ficha JSON.'
    : 'No se ha podido acceder a los proyectos de este navegador. Comprueba los permisos de almacenamiento y vuelve a intentarlo. Tu trabajo sigue abierto; puedes guardar una ficha JSON.';
}

function resumen(proyecto: ProyectoLocal): ResumenProyecto {
  const { id, nombre, modelo, creadoEn, actualizadoEn, miniatura } = proyecto;
  return { id, nombre, modelo, creadoEn, actualizadoEn, miniatura, cantidadRecursos: proyecto.recursos.length, bytesRecursos: proyecto.recursos.reduce((total, recurso) => total + recurso.blob.size, 0) };
}
function contenido(proyecto: ProyectoLocal): ContenidoProyecto {
  return { id: proyecto.id, ficha: proyecto.ficha, recursos: proyecto.recursos.map(r => r.blob), referenciasRecursos: proyecto.recursos.map(({ clave, nombre }) => ({ clave, nombre })) };
}

function abrirBase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const solicitud = indexedDB.open(base, 2);
    let bloqueada = false;
    solicitud.onupgradeneeded = () => {
      const db = solicitud.result, transaccion = solicitud.transaction!;
      if (!db.objectStoreNames.contains('proyectos')) db.createObjectStore('proyectos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('contenidos')) db.createObjectStore('contenidos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('borradores')) db.createObjectStore('borradores', { keyPath: 'modelo' });
      const proyectos = transaccion.objectStore('proyectos');
      if (!proyectos.indexNames.contains('actualizadoEn')) proyectos.createIndex('actualizadoEn', 'actualizadoEn');
      const cursor = proyectos.openCursor();
      cursor.onsuccess = () => {
        const fila = cursor.result;
        if (!fila) return;
        const antiguo = fila.value;
        if ('ficha' in antiguo || 'recursos' in antiguo) {
          const proyecto = { ...antiguo, recursos: antiguo.recursos ?? [] } as ProyectoLocal;
          transaccion.objectStore('contenidos').put(contenido(proyecto));
          fila.update(resumen(proyecto));
        }
        fila.continue();
      };
    };
    solicitud.onsuccess = () => {
      const db = solicitud.result;
      db.onversionchange = () => db.close();
      if (bloqueada) db.close(); else resolve(db);
    };
    solicitud.onerror = () => reject(solicitud.error);
    solicitud.onblocked = () => { bloqueada = true; reject(new Error('Almacenamiento bloqueado')); };
  });
}

/** Solo se confirma la operación cuando todos los almacenes completan la transacción. */
async function operar<T>(almacenes: string[], modo: IDBTransactionMode, accion: (transaccion: IDBTransaction, resultado: (valor: T) => void) => void): Promise<T> {
  const db = await abrirBase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaccion = db.transaction(almacenes, modo);
      let resultado: T;
      transaccion.oncomplete = () => resolve(resultado);
      transaccion.onabort = () => reject(transaccion.error ?? new Error('Operación cancelada'));
      transaccion.onerror = () => reject(transaccion.error);
      try { accion(transaccion, valor => { resultado = valor; }); }
      catch (error) { transaccion.abort(); reject(error); }
    });
  } finally { db.close(); }
}
export const listarProyectos = () => operar<ResumenProyecto[]>(['proyectos'], 'readonly', (t, resultado) => {
  const solicitud = t.objectStore('proyectos').index('actualizadoEn').getAll();
  solicitud.onsuccess = () => resultado((solicitud.result as ResumenProyecto[]).reverse());
});
export const obtenerProyecto = (id: string) => operar<ProyectoLocal>(['proyectos', 'contenidos'], 'readonly', (t, resultado) => {
  const metadatos = t.objectStore('proyectos').get(id), contenido = t.objectStore('contenidos').get(id);
  let leidos = 0;
  const completar = () => {
    if (++leidos !== 2) return;
    if (!metadatos.result || !contenido.result) { t.abort(); return; }
    const datos = contenido.result as ContenidoProyecto;
    resultado({ ...metadatos.result, ficha: datos.ficha, recursos: datos.recursos.map((blob, i) => ({ ...datos.referenciasRecursos[i], blob })) });
  };
  metadatos.onsuccess = completar; contenido.onsuccess = completar;
});
export async function guardarProyecto(proyecto: ProyectoLocal) {
  await operar<void>(['proyectos', 'contenidos'], 'readwrite', t => {
    t.objectStore('proyectos').put(resumen(proyecto));
    t.objectStore('contenidos').put(contenido(proyecto));
  });
  notificarCambioProyectos();
}
export async function eliminarProyecto(id: string) {
  await operar<void>(['proyectos', 'contenidos'], 'readwrite', t => {
    t.objectStore('proyectos').delete(id); t.objectStore('contenidos').delete(id);
  });
  notificarCambioProyectos();
}
export async function renombrarProyecto(id: string, nombre: string) {
  if (!nombre.trim()) throw new Error('Escribe un nombre para el proyecto.');
  await operar<void>(['proyectos'], 'readwrite', t => {
    const almacen = t.objectStore('proyectos'), solicitud = almacen.get(id);
    solicitud.onsuccess = () => {
      if (!solicitud.result) { t.abort(); return; }
      almacen.put({ ...solicitud.result, nombre: nombre.trim().slice(0, 160), actualizadoEn: new Date().toISOString() });
    };
  });
  notificarCambioProyectos();
}
export const obtenerBorrador = (modelo: string) => operar<BorradorProyecto | undefined>(['borradores'], 'readonly', (t, resultado) => {
  const solicitud = t.objectStore('borradores').get(modelo);
  solicitud.onsuccess = () => resultado(solicitud.result);
});
export const guardarBorrador = (borrador: BorradorProyecto) => operar<void>(['borradores'], 'readwrite', t => { t.objectStore('borradores').put(borrador); });
export const eliminarBorrador = (modelo: string) => operar<void>(['borradores'], 'readwrite', t => { t.objectStore('borradores').delete(modelo); });

export function crearIdProyecto(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
export function copiarProyecto(proyecto: ProyectoLocal): ProyectoLocal {
  const ahora = new Date().toISOString();
  return { ...proyecto, id: crearIdProyecto(), nombre: proyecto.nombre.slice(0, 152) + ' · Copia', creadoEn: ahora, actualizadoEn: ahora };
}
let persistenciaSolicitada = false;
export async function solicitarPersistenciaAlmacenamiento(): Promise<boolean> {
  if (persistenciaSolicitada) return false;
  persistenciaSolicitada = true;
  try { return await navigator.storage?.persist?.() ?? false; } catch { return false; }
}
export async function estimarAlmacenamiento(): Promise<StorageEstimate | undefined> {
  try { return await navigator.storage?.estimate?.(); } catch { return undefined; }
}
export function notificarCambioProyectos() {
  try { const canal = new BroadcastChannel(base); canal.postMessage('cambio'); canal.close(); } catch { /* Disponible solo en navegadores compatibles. */ }
}
export function suscribirCambiosProyectos(cb: () => void): () => void {
  try {
    const canal = new BroadcastChannel(base);
    canal.onmessage = () => cb();
    return () => canal.close();
  } catch { return () => {}; }
}
