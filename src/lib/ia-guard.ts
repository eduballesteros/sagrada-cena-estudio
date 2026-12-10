import { isIP } from 'node:net';
import { sesionDePeticion } from './estudio-sesion';

const HORA = 60 * 60 * 1000;
type Registro = { tiempos: number[]; ventana: number };
type Almacen = { entradas: Map<string, Registro>; limpieza?: ReturnType<typeof setInterval> };
const globalEstudio = globalThis as typeof globalThis & { limitesEstudio?: Almacen };
const almacen: Almacen = globalEstudio.limitesEstudio ??= { entradas: new Map<string, Registro>() };

function limpiar() {
  const ahora = Date.now();
  for (const [clave, registro] of almacen.entradas) {
    registro.tiempos = registro.tiempos.filter(tiempo => tiempo > ahora - registro.ventana);
    if (!registro.tiempos.length) almacen.entradas.delete(clave);
  }
}

// Cada proceso conserva su propia ventana; no se comparte entre réplicas.
almacen.limpieza ??= setInterval(limpiar, 60_000);
almacen.limpieza.unref();

export function comprobarOrigen(request: Request): Response | null {
  const origen = request.headers.get('origin');
  if (origen === null) return null;
  try {
    const url = new URL(origen);
    const host = request.headers.get('host') ?? new URL(request.url).host;
    if (['http:', 'https:'].includes(url.protocol) && url.origin === origen && url.host === host.toLowerCase()) {
      return null;
    }
  } catch { /* Un origen mal formado se rechaza igual que uno externo. */ }
  return Response.json({ error: 'La solicitud debe proceder del mismo origen que el Estudio.' }, { status: 403 });
}

function obtenerIP(request: Request): string {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')?.trim() || 'local';
  return isIP(ip) ? ip : 'local';
}

export function comprobarLimite(request: Request, grupo: string, maximo: number, ventana = HORA, registrar = true): Response | null {
  const ahora = Date.now();
  const clave = `${grupo}:${obtenerIP(request)}`;
  const tiempos = (almacen.entradas.get(clave)?.tiempos ?? []).filter(tiempo => tiempo > ahora - ventana);
  if (tiempos.length >= maximo) {
    const segundos = Math.max(1, Math.ceil((tiempos[0] + ventana - ahora) / 1000));
    return Response.json(
      { error: `Has alcanzado el límite de solicitudes. Inténtalo de nuevo dentro de ${segundos} segundos.` },
      { status: 429, headers: { 'Retry-After': String(segundos), 'Cache-Control': 'no-store' } },
    );
  }
  if (registrar) tiempos.push(ahora);
  if (tiempos.length) almacen.entradas.set(clave, { tiempos, ventana });
  else almacen.entradas.delete(clave);
  return null;
}

export function comprobarSesionIA(request: Request): Response | null {
  return sesionDePeticion(request) ? null : Response.json(
    { error: 'Debes acceder con la contraseña del equipo para utilizar la IA.' },
    { status: 401, headers: { 'Cache-Control': 'no-store' } },
  );
}

export function protegerIA(request: Request, tipo: 'detalle' | 'texto'): Response | null {
  const rechazo = comprobarSesionIA(request) ?? comprobarOrigen(request);
  if (rechazo) return rechazo;
  const valor = Number(tipo === 'detalle' ? process.env.IA_DETALLE_MAX_POR_HORA : process.env.IA_TEXTO_MAX_POR_HORA);
  const maximo = Number.isSafeInteger(valor) && valor > 0 ? valor : tipo === 'detalle' ? 20 : 60;
  return comprobarLimite(request, `ia-${tipo}`, maximo);
}
