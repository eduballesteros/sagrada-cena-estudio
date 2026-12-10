import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const COOKIE_SESION = 'estudio_sesion';
export const DURACION_SESION = 12 * 60 * 60;
export const OPCIONES_COOKIE = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  secure: process.env.NODE_ENV === 'production',
};

export function obtenerPassword(): string {
  const valor = process.env.ESTUDIO_PASSWORD ?? '';
  return valor.trim() ? valor : '';
}

export function passwordValida(valor: string): boolean {
  const resumen = (texto: string) => createHash('sha256').update(texto).digest();
  return timingSafeEqual(resumen(valor), resumen(obtenerPassword()));
}

function firmar(contenido: string): string {
  return createHmac('sha256', obtenerPassword())
    .update(`estudio-sesion-v1:${contenido}`).digest('hex');
}

export function crearSesion(): string {
  const contenido = `${Math.floor(Date.now() / 1000) + DURACION_SESION}.${randomBytes(24).toString('hex')}`;
  return `${contenido}.${firmar(contenido)}`;
}

export function sesionValida(valor?: string): boolean {
  if (!obtenerPassword()) return true;
  if (!valor || !/^\d{10}\.[a-f0-9]{48}\.[a-f0-9]{64}$/.test(valor)) return false;
  const [caducidad, aleatorio, firma] = valor.split('.');
  const ahora = Math.floor(Date.now() / 1000);
  if (Number(caducidad) <= ahora || Number(caducidad) > ahora + DURACION_SESION) return false;
  return timingSafeEqual(Buffer.from(firma, 'hex'), Buffer.from(firmar(`${caducidad}.${aleatorio}`), 'hex'));
}

export function sesionDePeticion(request: Request): boolean {
  const cookie = request.headers.get('cookie')?.split(';')
    .map(parte => parte.trim()).find(parte => parte.startsWith(`${COOKIE_SESION}=`));
  return sesionValida(cookie?.slice(COOKIE_SESION.length + 1));
}
