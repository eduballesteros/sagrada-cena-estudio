import { NextResponse } from 'next/server';
import { COOKIE_SESION, DURACION_SESION, OPCIONES_COOKIE, crearSesion, obtenerPassword, passwordValida } from '@/lib/estudio-sesion';
import { comprobarLimite, comprobarOrigen } from '@/lib/ia-guard';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const origen = comprobarOrigen(request);
  if (origen) return origen;
  if (!obtenerPassword()) return NextResponse.json({ acceso: true }, { headers: { 'Cache-Control': 'no-store' } });
  const limite = comprobarLimite(request, 'acceso-fallido', 5, 15 * 60_000, false);
  if (limite) return limite;

  let password: unknown;
  try {
    // Lectura acotada para no aceptar cuerpos arbitrariamente grandes en el acceso público.
    const lector = request.body?.getReader();
    if (!lector) throw new Error('Falta el cuerpo de la solicitud.');
    const partes: Uint8Array[] = [];
    let longitud = 0;
    while (true) {
      const { done, value } = await lector.read();
      if (done) break;
      longitud += value.byteLength;
      if (longitud > 8192) { await lector.cancel(); throw new Error('Solicitud demasiado grande.'); }
      partes.push(value);
    }
    password = JSON.parse(Buffer.concat(partes).toString('utf8'))?.password;
  } catch { password = null; }

  if (typeof password !== 'string' || password.length > 1024 || !passwordValida(password)) {
    const bloqueo = comprobarLimite(request, 'acceso-fallido', 5, 15 * 60_000);
    return bloqueo ?? NextResponse.json({ error: 'La contraseña no es correcta.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  const respuesta = NextResponse.json({ acceso: true }, { headers: { 'Cache-Control': 'no-store' } });
  respuesta.cookies.set(COOKIE_SESION, crearSesion(), { ...OPCIONES_COOKIE, maxAge: DURACION_SESION });
  return respuesta;
}

export async function DELETE(request: Request) {
  const origen = comprobarOrigen(request);
  if (origen) return origen;
  const respuesta = NextResponse.json({ mensaje: 'Sesión cerrada.' }, { headers: { 'Cache-Control': 'no-store' } });
  respuesta.cookies.set(COOKIE_SESION, '', { ...OPCIONES_COOKIE, maxAge: 0 });
  return respuesta;
}
