import localFont from 'next/font/local';

export const serif = localFont({ src: '../../public/fonts/cinzel-latin-wght-normal.woff2', weight: '400 900', variable: '--font-serif', display: 'block' });
export const sans = localFont({ src: [
  { path: '../../public/fonts/lato-regular-latin.woff2', weight: '400', style: 'normal' },
  { path: '../../public/fonts/lato-bold-latin.woff2', weight: '700', style: 'normal' },
  { path: '../../public/fonts/lato-latin-300-italic.woff2', weight: '300', style: 'italic' },
  { path: '../../public/fonts/lato-latin-400-italic.woff2', weight: '400', style: 'italic' },
  { path: '../../public/fonts/lato-latin-700-italic.woff2', weight: '700', style: 'italic' },
], variable: '--font-sans', display: 'block' });
export const editorial = localFont({ src: [
  { path: '../../public/fonts/cormorant-garamond-latin-400-normal.woff2', weight: '400', style: 'normal' },
  { path: '../../public/fonts/cormorant-garamond-latin-700-normal.woff2', weight: '700', style: 'normal' },
  { path: '../../public/fonts/cormorant-garamond-latin-400-italic.woff2', weight: '400', style: 'italic' },
], variable: '--font-editorial', display: 'block' });


