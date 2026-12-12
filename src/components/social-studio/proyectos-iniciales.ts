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

const MARCA_SEMILLAS = 'sagrada-cena-semillas-v9';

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
  {
    id: 'semilla-formacion-rosario-2026',
    nombre: 'Formación · Rezo del Santo Rosario (diez composiciones)',
    modelo: 'libre',
    creadoEn: '2026-12-10T13:00:00.000Z',
    actualizadoEn: '2026-12-10T13:00:00.000Z',
    fichaRuta: '/proyectos-iniciales/formacion-rosario/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/formacion-rosario/miniatura.png',
    recursos: [
      { clave: 'libre-0-foto', nombre: 'besamanos-subterraneo-20.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-20.jpg' },
      { clave: 'libre-1-foto', nombre: 'besamanos-subterraneo-23.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-23.jpg' },
      { clave: 'libre-2-foto', nombre: 'besamanos-subterraneo-18.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-18.jpg' },
      { clave: 'libre-3-foto', nombre: 'besamanos-subterraneo-07.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-07.jpg' },
      { clave: 'libre-4-foto', nombre: 'besamanos-subterraneo-19.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-19.jpg' },
      { clave: 'libre-5-foto', nombre: 'besamanos-subterraneo-07.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-07.jpg' },
      { clave: 'libre-6-foto', nombre: 'besamanos-subterraneo-20.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-20.jpg' },
      { clave: 'libre-8-foto', nombre: 'besamanos-subterraneo-17.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-17.jpg' },
      { clave: 'libre-8-foto-2', nombre: 'besamanos-subterraneo-24.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-24.jpg' },
      { clave: 'libre-9-foto', nombre: 'besamanos-subterraneo-19.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-19.jpg' },
      { clave: 'libre-9-foto-2', nombre: 'besamanos-subterraneo-06.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-06.jpg' },
      { clave: 'libre-9-foto-3', nombre: 'besamanos-subterraneo-24.jpg', ruta: '/proyectos-iniciales/formacion-rosario/besamanos-subterraneo-24.jpg' },
    ],
  },
  {
    id: 'semilla-bienvenida-contacto-2026',
    nombre: 'Bienvenida · Redes, contacto y Hazte hermano',
    modelo: 'libre',
    creadoEn: '2026-12-10T18:00:00.000Z',
    actualizadoEn: '2026-12-10T21:00:00.000Z',
    fichaRuta: '/proyectos-iniciales/bienvenida-contacto/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/bienvenida-contacto/miniatura.png',
    recursos: [],
  },
  {
    id: 'semilla-cronica-besamanos-subterraneo-2026',
    nombre: 'Crónica · Devoto Besamanos de Nuestra Señora del Subterráneo',
    modelo: 'carrusel-editorial',
    creadoEn: '2026-12-10T22:00:00.000Z',
    actualizadoEn: '2026-12-10T22:00:00.000Z',
    fichaRuta: '/proyectos-iniciales/cronica-besamanos-subterraneo/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/cronica-besamanos-subterraneo/miniatura.png',
    recursos: [
      { clave: 'foto-1', nombre: '01-portada-virgen.jpg', ruta: '/proyectos-iniciales/cronica-besamanos-subterraneo/01-portada-virgen.jpg' },
      { clave: 'foto-3', nombre: '03-altar-cultos.jpg', ruta: '/proyectos-iniciales/cronica-besamanos-subterraneo/03-altar-cultos.jpg' },
      { clave: 'foto-4', nombre: '04-besamanos.jpg', ruta: '/proyectos-iniciales/cronica-besamanos-subterraneo/04-besamanos.jpg' },
      { clave: 'foto-5', nombre: '05-misa-solemne.jpg', ruta: '/proyectos-iniciales/cronica-besamanos-subterraneo/05-misa-solemne.jpg' },
      { clave: 'foto-6', nombre: '06-ofrenda-exaltacion.jpg', ruta: '/proyectos-iniciales/cronica-besamanos-subterraneo/06-ofrenda-exaltacion.jpg' },
    ],
  },
  {
    id: 'semilla-miniatura-youtube-besamanos-2026',
    nombre: 'Miniatura de YouTube · Devoto Besamanos del Subterráneo',
    modelo: 'miniatura-youtube',
    creadoEn: '2026-12-11T20:00:00.000Z',
    actualizadoEn: '2026-12-11T23:00:00.000Z',
    fichaRuta: '/proyectos-iniciales/miniatura-youtube-besamanos/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/miniatura-youtube-besamanos/miniatura.png',
    recursos: [
      { clave: 'foto', nombre: 'virgen-subterraneo.jpg', ruta: '/proyectos-iniciales/miniatura-youtube-besamanos/virgen-subterraneo.jpg' },
    ],
  },
  {
    id: 'semilla-felicitacion-arzobispo-xxv-2026',
    nombre: 'Felicitación · XXV Aniversario de Ordenación Episcopal',
    modelo: 'libre',
    creadoEn: '2026-12-12T12:30:00.000Z',
    actualizadoEn: '2026-12-12T12:30:00.000Z',
    fichaRuta: '/proyectos-iniciales/felicitacion-arzobispo-xxv/ficha.json',
    miniaturaRuta: '/proyectos-iniciales/felicitacion-arzobispo-xxv/miniatura.png',
    recursos: [
      { clave: 'libre-0-foto', nombre: 'arzobispo-saiz-meneses.jpg', ruta: '/proyectos-iniciales/felicitacion-arzobispo-xxv/arzobispo-saiz-meneses.jpg' },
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
        // Se respeta la copia del usuario; solo se renueva un ejemplo nunca editado (actualizadoEn === creadoEn)
        // cuando la Hermandad publica una versión más reciente del mismo ejemplo.
        const intacto = previo && previo.actualizadoEn === previo.creadoEn;
        if (previo && previo.modelo === semilla.modelo && !(intacto && semilla.actualizadoEn > previo.actualizadoEn)) continue;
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
          // Ambas fechas iguales: así el ejemplo sigue contando como «intacto» para futuras renovaciones.
          creadoEn: semilla.actualizadoEn,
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
