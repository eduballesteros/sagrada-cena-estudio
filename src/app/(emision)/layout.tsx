import type { Metadata } from 'next';
import { serif, sans, editorial } from '@/styles/fuentes';
import '@/styles/variables.css';
import './transparencia.css';

export const metadata: Metadata = {
  title: 'Directo · Overlay OBS',
  robots: { index: false, follow: false, noarchive: true },
};

export default function EmisionLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${serif.variable} ${sans.variable} ${editorial.variable}`}><body>{children}</body></html>;
}
