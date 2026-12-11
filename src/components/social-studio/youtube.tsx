import type { ImagenTrabajo } from './imagenes-locales';
import type { Fonts } from './render';
import { dibujarRecurso } from './remuestreo';
import { pintarTexto } from './texto-lienzo';
import { prepararPNG } from './useExportarPNG';
import styles from './SocialStudio.module.css';

/** Infraestructura horizontal compartida por las dos portadas de YouTube. */
export const medidasYoutube = { ancho: 1280, alto: 720, segura: { left: 56, right: 1224, top: 44, bottom: 676 } } as const;
export const superaLimiteYoutube = (blob: Blob) => blob.type === 'image/png' && blob.size > 2_097_152;
export const prepararImagenYoutube = (canvas: HTMLCanvasElement, jpg = false) => prepararPNG(canvas, 'No se puede preparar la imagen.', jpg ? 'image/jpeg' : 'image/png', .92);

/** Con conEscudo = false (composición heráldica) solo se escribe el nombre, para no repetir el escudo. */
export function firmaYoutube(ctx: CanvasRenderingContext2D, escudo: ImagenTrabajo, tinta: string, fuentes: Fonts, conEscudo = true) {
  const altoEscudo = 60;
  const anchoEscudo = conEscudo ? altoEscudo * escudo.naturalWidth / escudo.naturalHeight : -20;
  if (conEscudo) dibujarRecurso(ctx, escudo, 56, 44, anchoEscudo, altoEscudo);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = tinta; ctx.font = `700 26px ${fuentes.text}`;
  pintarTexto(ctx, 'Sagrada Cena · Sevilla', 56 + anchoEscudo + 20, 61);
}

export function GuiasYoutube() {
  return <><div aria-hidden="true" className={styles.safeGuide} style={{ left: '4.375%', right: '4.375%', top: '6.1111%', bottom: '6.1111%' }}><span>ZONA SEGURA</span></div><div aria-hidden="true" className={styles.safeGuide} style={{ left: '79.6875%', right: 0, top: '84.7222%', bottom: 0 }}><span>DURACIÓN</span></div></>;
}

export function DescargaYoutube({ bloqueado, ocupado, progreso, grande, descargar }: { bloqueado: boolean; ocupado: boolean; progreso: string; grande: boolean; descargar: (jpg: boolean) => void }) {
  return <section className={styles.panelDescarga} aria-label="Descargar imágenes"><button type="button" className={styles.primary} disabled={bloqueado} onClick={() => descargar(false)}>{ocupado ? progreso : 'Descargar imagen'}</button><p className={styles.help}>PNG de 1280 × 720 px · para YouTube.</p>{grande && <><p role="status">El PNG supera 2 MB. Puedes descargar un JPG de calidad 0,92.</p><button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => descargar(true)}>Descargar JPG (calidad 0,92)</button></>}</section>;
}
