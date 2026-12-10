import { useState } from 'react';
import { MAX_LAMINAS_LIBRES, nuevaLaminaLibre, type LaminaLibre } from './laminas-libres';

/** El formulario conserva la pieza activa; las demás son instantáneas independientes. */
export function useLaminasLibres(actual: LaminaLibre, aplicar: (lamina: LaminaLibre) => void, reordenarPublicacion: (indices: (number | null)[]) => void) {
  const [guardadas, setGuardadas] = useState<LaminaLibre[]>([]);
  const [activa, setActiva] = useState(0);
  const laminas = guardadas.length ? guardadas.map((lamina, i) => i === activa ? actual : lamina) : [actual];
  function sustituir(nuevas: LaminaLibre[], indice: number) {
    setGuardadas(nuevas); setActiva(indice); aplicar(nuevas[indice]);
    requestAnimationFrame(() => document.getElementById(`lamina-libre-${indice}`)?.focus());
  }
  return {
    laminas, activa, sustituir,
    reiniciar: () => { setGuardadas([]); setActiva(0); },
    elegir: (indice: number) => sustituir(laminas, indice),
    anadir: (plantilla: LaminaLibre['datos']['template']) => {
      if (laminas.length >= MAX_LAMINAS_LIBRES) return;
      reordenarPublicacion([...laminas.map((_, i) => i), null]);
      sustituir([...laminas, nuevaLaminaLibre(actual, plantilla)], laminas.length);
    },
    duplicar: () => {
      if (laminas.length >= MAX_LAMINAS_LIBRES) return;
      reordenarPublicacion([...laminas.map((_, i) => i).slice(0, activa + 1), activa, ...laminas.map((_, i) => i).slice(activa + 1)]);
      sustituir([...laminas.slice(0, activa + 1), { ...actual, datos: structuredClone(actual.datos), fotosAdicionales: actual.fotosAdicionales?.slice(), nombresAdicionales: actual.nombresAdicionales?.slice() }, ...laminas.slice(activa + 1)], activa + 1);
    },
    eliminar: () => {
      if (laminas.length <= 1) return;
      reordenarPublicacion(laminas.map((_, i) => i).filter(i => i !== activa));
      sustituir(laminas.filter((_, i) => i !== activa), Math.min(activa, laminas.length - 2));
    },
    mover: (paso: number) => {
      const destino = activa + paso;
      if (destino < 0 || destino >= laminas.length) return;
      const nuevas = [...laminas];
      const indices = laminas.map((_, i) => i);
      [indices[activa], indices[destino]] = [indices[destino], indices[activa]];
      reordenarPublicacion(indices);
      [nuevas[activa], nuevas[destino]] = [nuevas[destino], nuevas[activa]];
      sustituir(nuevas, destino);
    },
  };
}
