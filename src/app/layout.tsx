import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '@/styles/variables.css';
import styles from './layout.module.css';

const serif = localFont({ src: '../../public/fonts/cinzel-latin-wght-normal.woff2', weight: '400 900', variable: '--font-serif', display: 'block' });
const sans = localFont({ src: [
  { path: '../../public/fonts/lato-regular-latin.woff2', weight: '400', style: 'normal' },
  { path: '../../public/fonts/lato-bold-latin.woff2', weight: '700', style: 'normal' },
  { path: '../../public/fonts/lato-latin-300-italic.woff2', weight: '300', style: 'italic' },
  { path: '../../public/fonts/lato-latin-400-italic.woff2', weight: '400', style: 'italic' },
  { path: '../../public/fonts/lato-latin-700-italic.woff2', weight: '700', style: 'italic' },
], variable: '--font-sans', display: 'block' });
const editorial = localFont({ src: [
  { path: '../../public/fonts/cormorant-garamond-latin-400-normal.woff2', weight: '400', style: 'normal' },
  { path: '../../public/fonts/cormorant-garamond-latin-700-normal.woff2', weight: '700', style: 'normal' },
  { path: '../../public/fonts/cormorant-garamond-latin-400-italic.woff2', weight: '400', style: 'italic' },
], variable: '--font-editorial', display: 'block' });

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const metadata: Metadata = {
  title: 'Estudio de Redes · Sagrada Cena de Sevilla',
  description: 'Herramienta interna de comunicación de la Hermandad de la Sagrada Cena de Sevilla.',
  robots: { index: false, follow: false, noarchive: true },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${serif.variable} ${sans.variable} ${editorial.variable}`}><body className={styles.body}>{children}</body></html>;
}
