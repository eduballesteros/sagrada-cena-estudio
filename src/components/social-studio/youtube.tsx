import type { ImagenTrabajo } from './imagenes-locales';
import type { Fonts, Palette, Composition } from './render';
import type { Problem } from './model';
import { sedeParaFirma } from './sede-canonica';
import { dibujarFoto } from './encuadre';
import { dibujarRecurso } from './remuestreo';
import { pintarTexto } from './texto-lienzo';
import { prepararPNG } from './useExportarPNG';
import styles from './SocialStudio.module.css';
import { geometriaEmblemaYoutube } from './emblema-parroquial';
import { velos, type NivelVelo } from './velos';
import Etiqueta from './Etiqueta';

/** Infraestructura horizontal compartida por las portadas de YouTube. */
export const medidasYoutube = { ancho: 1280, alto: 720, segura: { left: 56, right: 1224, top: 44, bottom: 676 } } as const;
export const superaLimiteYoutube = (blob: Blob) => blob.type === 'image/png' && blob.size > 2_097_152;
export const prepararImagenYoutube = (canvas: HTMLCanvasElement, jpg = false) => prepararPNG(canvas, 'No se puede preparar la imagen.', jpg ? 'image/jpeg' : 'image/png', .92);

/** Firma de publicaciones a escala 0,7; reserva fija antes de medir el contenido. */
export const inicioFirmaYoutube = 550;
export function firmaYoutube(ctx: CanvasRenderingContext2D, escudo: ImagenTrabajo, p: Palette, fuentes: Fonts, pieza: Composition, fin: number, conEscudo = true, conFoto = true, parroquia?: ImagenTrabajo | null): Problem[] {
  const s = .7, x = 56, y = inicioFirmaYoutube, fy = y + 24 * s;
  const avisos: Problem[] = [];
  const claro = pieza.tema === 'claro';
  const reserva = pieza.emblemaParroquial && pieza.emblemaParroquial !== 'ninguno' && parroquia ? geometriaEmblemaYoutube(parroquia).reserva : 0;
  ctx.save();
  ctx.letterSpacing = '0px'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = p.gold; ctx.fillRect(x, y, fin - x, s);
  if (conEscudo || reserva) {
    const h = 112 * s, w = h * escudo.naturalWidth / escudo.naturalHeight;
    dibujarRecurso(ctx, escudo, x + 46 * s - w / 2, fy, w, h);
  }
  ctx.fillStyle = p.gold; ctx.fillRect(x + 118 * s + reserva, fy + 8 * s, s, 96 * s);
  ctx.fillStyle = claro ? p.burgundy : p.white;
  ctx.font = `italic 400 ${35 * s}px ${fuentes.editorial}`;
  ['Sagrada', 'Cena', 'Sevilla'].forEach((l, i) => pintarTexto(ctx, l, x + 145 * s + reserva, fy + i * 35 * 1.05 * s));
  const credito = conFoto && pieza.credit.trim() ? `Foto: ${pieza.credit.trim()}` : '';
  const tamSede = 21 * s, minimo = 16 * s;
  const sede = sedeParaFirma(ctx, fuentes.text, credito, (fin - x) / s, 21, 16);
  ctx.font = `400 ${tamSede}px ${fuentes.text}`;
  const anchoSede = ctx.measureText(sede).width;
  ctx.fillStyle = claro ? p.muted : p['on-dark-muted'];
  if (anchoSede > fin - x) avisos.push({ field: 'credit', message: 'La sede no cabe en la firma de YouTube.' });
  else pintarTexto(ctx, sede, x, y + 148 * s);
  if (credito) {
    const disponible = fin - x - anchoSede - 24 * s;
    let tam = 20 * s;
    for (; tam > minimo; tam -= s) { ctx.font = `400 ${tam}px ${fuentes.text}`; if (ctx.measureText(credito).width <= disponible) break; }
    ctx.font = `400 ${Math.max(minimo, tam)}px ${fuentes.text}`;
    if (ctx.measureText(credito).width > disponible || /[\r\n]/.test(credito)) avisos.push({ field: 'credit', message: 'El crédito fotográfico no cabe junto a la sede. Acórtalo antes de descargar.' });
    else { ctx.textAlign = 'right'; pintarTexto(ctx, credito, fin, y + 148 * s); }
  }
  ctx.restore();
  return avisos;
}

/** La foto completa conserva el encuadre guardado, que vuelve a aplicarse al desactivarla. */
export function fotoPanelYoutube(ctx: CanvasRenderingContext2D, foto: ImagenTrabajo, pieza: Composition, x: number, ancho: number, completa = false) {
  if (!completa) { dibujarFoto(ctx, foto, pieza, x, 0, ancho, 720); return; }
  const escala = Math.min(ancho / foto.naturalWidth, 720 / foto.naturalHeight);
  const w = foto.naturalWidth * escala, h = foto.naturalHeight * escala;
  dibujarRecurso(ctx, foto, x + (ancho - w) / 2, (720 - h) / 2, w, h);
}

export function GuiasYoutube() {
  return <div aria-hidden="true" className={styles.safeGuide} style={{ left: '4.375%', right: '4.375%', top: '6.1111%', bottom: '6.1111%' }}><span style={{ top: 'auto', bottom: '100%', left: 'auto', right: 0 }}>ZONA SEGURA</span></div>;
}

export function DescargaYoutube({ bloqueado, ocupado, progreso, grande, descargar }: { bloqueado: boolean; ocupado: boolean; progreso: string; grande: boolean; descargar: (jpg: boolean) => void }) {
  return <section className={styles.panelDescarga} aria-label="Descargar imágenes"><button type="button" className={styles.primary} disabled={bloqueado} onClick={() => descargar(false)}>{ocupado ? progreso : 'Descargar imagen'}</button><p className={styles.help}>PNG de 1280 × 720 px · para YouTube.</p>{grande && <><p role="status">El PNG supera 2 MB. Puedes descargar un JPG de calidad 0,92.</p><button type="button" className={styles.secondary} disabled={bloqueado} onClick={() => descargar(true)}>Descargar JPG (calidad 0,92)</button></>}</section>;
}

/** Velo lateral protector compartido por las portadas fotográficas a sangre. */
export function veloLateralYoutube(ctx: CanvasRenderingContext2D, fondo: string, nivel: NivelVelo = 'medio', claro = false) {
  // Seis paradas ease: borde oculto, protección AA y salida gradual sobre la figura.
  // Marcado termina en 920 (980 en claro) para no superar 32 pp cada 100 px.
  const curvas = claro ? {
    sutil: { fin: 1040, alfas: [1, .97, .90, .715, .40, 0] },
    medio: { fin: 1000, alfas: [1, .95, .90, .65, .33, 0] },
    marcado: { fin: 980, alfas: [1, .94, .90, .60, .30, 0] },
  } : {
    sutil: { fin: 1040, alfas: [1, .92, .85, .58, .28, 0] },
    medio: { fin: 980, alfas: [1, .87, .76, .44, .15, 0] },
    marcado: { fin: 920, alfas: [1, .82, .75, .435, .115, 0] },
  };
  const { fin, alfas } = curvas[nivel];
  const velo = ctx.createLinearGradient(340, 0, fin, 0);
  [340, 580, 680, 780, 880, fin].forEach((x, i) => {
    // Redondear hacia arriba conserva los suelos AA al cuantizar a un byte.
    const alfa = Math.ceil(alfas[i] * 255).toString(16).padStart(2, '0');
    velo.addColorStop((x - 340) / (fin - 340), fondo + alfa);
  });
  ctx.save();
  ctx.fillStyle = velo; ctx.fillRect(0, 0, medidasYoutube.ancho, medidasYoutube.alto);
  ctx.restore();
}

/** Velo opcional de panel partido, continuo con el panel opaco en la división. */
export function veloBurdeosYoutube(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, inicioFoto = 640) {
  if (!pieza.veloBurdeosYoutube) return;
  const color = pieza.tema === 'claro' ? p.paper : p['burgundy-deep'];
  const alcance = { sutil: 360, medio: 300, marcado: 240 }[pieza.nivelVelo ?? 'medio'];
  const degradado = ctx.createLinearGradient(inicioFoto, 0, inicioFoto + alcance, 0);
  [1, .72, .38, .12, 0].forEach((alfa, i) => {
    degradado.addColorStop(i / 4, color + Math.round(alfa * 255).toString(16).padStart(2, '0'));
  });
  ctx.save();
  ctx.fillStyle = degradado;
  ctx.fillRect(inicioFoto, 0, medidasYoutube.ancho - inicioFoto, medidasYoutube.alto);
  ctx.restore();
}

export function ControlVeloYoutube({ activo, cambiar, nivel, cambiarNivel, soloNivel = false }: {
  activo: boolean; cambiar: (valor: boolean) => void; nivel: NivelVelo; cambiarNivel: (valor: NivelVelo) => void; soloNivel?: boolean;
}) {
  return <>
    {!soloNivel && <label className={styles.check}><input type="checkbox" checked={activo} onChange={e => cambiar(e.target.checked)} />Velo burdeos</label>}
    {(soloNivel || activo) && <Etiqueta className={styles.field}>Nivel de velo · {velos.find(v => v.id === nivel)?.nombre}
      <input aria-label="Nivel de velo" type="range" min="0" max="2" step="1" value={velos.findIndex(v => v.id === nivel)} onChange={e => cambiarNivel(velos[Number(e.target.value)].id)} aria-valuetext={velos.find(v => v.id === nivel)?.nombre} />
    </Etiqueta>}
  </>;
}
