import { guardarProyecto, listarProyectos, type FichaProyecto, type ProyectoLocal, type RecursoProyecto } from './proyectos-locales';

type DefinicionSemilla = {
  id: string;
  nombre: string;
  modelo: string;
  creadoEn: string;
  actualizadoEn: string;
  fichaRuta: string;
  miniaturaRuta: string;
  recursos: { clave: string; nombre: string; ruta: string }[];
};

const MARCA_SEMILLAS = 'sagrada-cena-semillas-v2';

const SEMILLAS: DefinicionSemilla[] = [
  {
    id: 'semilla-cronica-humildad-2026',
    nombre: 'Carrusel · Vuelta del Cristo de Humildad y Paciencia',
    modelo: 'carrusel-editorial',
    creadoEn: '2026-12-09T18:00:00.000Z',
    actualizadoEn: '2026-12-09T18:00:00.000Z',
    fichaRuta: '/proyectos-iniciales/cronica-humildad/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/cronica-humildad/miniatura.png',
    recursos: [
      { clave: 'foto-1', nombre: '01-portada-cristo.jpg', ruta: '/proyectos-iniciales/cronica-humildad/01-portada-cristo.jpg' },
      { clave: 'foto-3', nombre: '03-restauracion-pie-iaph.jpg', ruta: '/proyectos-iniciales/cronica-humildad/03-restauracion-pie-iaph.jpg' },
      { clave: 'foto-4', nombre: '04-veneracion-los-terceros.jpg', ruta: '/proyectos-iniciales/cronica-humildad/04-veneracion-los-terceros.jpg' },
    ],
  },
  {
    id: 'semilla-retiro-adviento-2026',
    nombre: 'Retiro de Adviento · Sábado 19 de diciembre',
    modelo: 'agenda-culto',
    creadoEn: '2026-12-09T19:00:00.000Z',
    actualizadoEn: '2026-12-09T19:00:00.000Z',
    fichaRuta: '/proyectos-iniciales/retiro-adviento/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/retiro-adviento/miniatura.png',
    recursos: [
      { clave: 'foto', nombre: 'convento-santa-maria-jesus.png', ruta: '/proyectos-iniciales/retiro-adviento/convento-santa-maria-jesus.png' },
    ],
  },
];

let enCurso: Promise<void> | null = null;

async function descargarBlob(ruta: string): Promise<Blob | null> {
  try {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) return null;
    return await respuesta.blob();
  } catch {
    return null;
  }
}

/**
 * Incorpora una sola vez por origen los proyectos iniciales de ejemplo con sus
 * fotografías locales en IndexedDB. Si el usuario los edita o elimina después,
 * no vuelven a sobrescribirse ni a reaparecer.
 */
export function asegurarProyectosIniciales(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  try {
    if (window.localStorage.getItem(MARCA_SEMILLAS) === '1') return Promise.resolve();
  } catch {
    return Promise.resolve();
  }
  if (enCurso) return enCurso;

  enCurso = (async () => {
    try {
      const existentes = new Map((await listarProyectos()).map(p => [p.id, p]));
      for (const semilla of SEMILLAS) {
        const previo = existentes.get(semilla.id);
        if (previo && previo.modelo === semilla.modelo) continue;
        const respFicha = await fetch(semilla.fichaRuta);
        if (!respFicha.ok) continue;
        const ficha = (await respFicha.json()) as FichaProyecto;
        const miniatura = await descargarBlob(semilla.miniaturaRuta);
        const recursos: RecursoProyecto[] = [];
        for (const r of semilla.recursos) {
          const blob = await descargarBlob(r.ruta);
          if (blob) recursos.push({ clave: r.clave, nombre: r.nombre, blob });
        }
        const proyecto: ProyectoLocal = {
          id: semilla.id,
          nombre: semilla.nombre,
          modelo: semilla.modelo,
          creadoEn: semilla.creadoEn,
          actualizadoEn: semilla.actualizadoEn,
          ficha,
          recursos,
          miniatura,
        };
        await guardarProyecto(proyecto);
      }
      try {
        window.localStorage.setItem(MARCA_SEMILLAS, '1');
      } catch {
        /* Si localStorage no permite escritura, no se interrumpe la carga. */
      }
    } catch {
      /* Si falla la carga inicial, el listado normal sigue funcionando. */
    } finally {
      enCurso = null;
    }
  })();

  return enCurso;
}
