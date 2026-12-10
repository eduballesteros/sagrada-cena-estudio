import { createContext, useMemo, useState, type ReactNode } from 'react';
import type { ProyectoLocal } from './proyectos-locales';

export const ContextoProyectos = createContext<{ pendiente: ProyectoLocal | null; abrir: (proyecto: ProyectoLocal | null) => void }>({ pendiente: null, abrir: () => {} });
export function ProveedorProyectos({ children }: { children: ReactNode }) {
  const [pendiente, abrir] = useState<ProyectoLocal | null>(null);
  // Solo contiene el proyecto completo solicitado al pulsar Abrir; nunca el catálogo de recursos.
  const contexto = useMemo(() => ({ pendiente, abrir }), [pendiente]);
  return <ContextoProyectos.Provider value={contexto}>{children}</ContextoProyectos.Provider>;
}
