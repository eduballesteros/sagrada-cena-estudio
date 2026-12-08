import { createContext, useState, type ReactNode } from 'react';
import type { ProyectoLocal } from './proyectos-locales';

export const ContextoProyectos = createContext<{ pendiente: ProyectoLocal | null; abrir: (proyecto: ProyectoLocal | null) => void }>({ pendiente: null, abrir: () => {} });
export function ProveedorProyectos({ children }: { children: ReactNode }) {
  const [pendiente, abrir] = useState<ProyectoLocal | null>(null);
  return <ContextoProyectos.Provider value={{ pendiente, abrir }}>{children}</ContextoProyectos.Provider>;
}
