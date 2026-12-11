import type { Metadata, Viewport } from 'next';
import { serif, sans, editorial } from '@/styles/fuentes';
import '@/styles/variables.css';
import styles from './layout.module.css';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const metadata: Metadata = {
  title: 'Estudio de Redes · Sagrada Cena de Sevilla',
  description: 'Herramienta interna de comunicación de la Hermandad de la Sagrada Cena de Sevilla.',
  robots: { index: false, follow: false, noarchive: true },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${serif.variable} ${sans.variable} ${editorial.variable}`}><body className={styles.body}>{children}</body></html>;
}

