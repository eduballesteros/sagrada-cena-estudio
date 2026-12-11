import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_SESION, obtenerPassword, sesionValida } from './lib/estudio-sesion';

export function proxy(request: NextRequest) {
  if (!obtenerPassword()) return NextResponse.next();
  const ruta = request.nextUrl.pathname;
  if (ruta === '/acceso' || ruta === '/api/acceso' || ruta === '/robots.txt'
    || ruta === '/directo/overlay' || ruta === '/images/institucional/escudo.webp'
    || ruta.startsWith('/_next/') || ruta.startsWith('/fonts/')) return NextResponse.next();

  const respuesta = sesionValida(request.cookies.get(COOKIE_SESION)?.value)
    ? NextResponse.next()
    : ruta === '/api/ia' || ruta.startsWith('/api/ia/')
      ? NextResponse.json({ error: 'Debes acceder con la contraseña del equipo para utilizar la IA.' }, { status: 401 })
      : NextResponse.redirect(new URL('/acceso', request.url));
  respuesta.headers.set('Cache-Control', 'private, no-store');
  return respuesta;
}

export const config = { matcher: '/:path*' };
