import { escalaTransformacion, redondearPixel } from './escala-lienzo';
import { liberarLienzo } from './lienzos';
import { temaPlantilla } from './identidad';
import { geometriaPie, safeArea } from './model';
import { dibujarRecurso, registrarResolucion } from './remuestreo';
import type { Assets, Composition } from './render';

export type PosicionDetalle =
  | 'ninguno'
  | 'inferior-izquierda'
  | 'inferior-derecha'
  | 'superior-derecha'
  | 'centro-inferior';

export const POSICIONES_DETALLE = [
  'ninguno',
  'inferior-izquierda',
  'inferior-derecha',
  'superior-derecha',
  'centro-inferior',
] as const satisfies readonly PosicionDetalle[];

export type TamanoDetalle = 'pequeno' | 'mediano' | 'grande';

export const TAMANOS_DETALLE = [
  'pequeno',
  'mediano',
  'grande',
] as const satisfies readonly TamanoDetalle[];

export type ConfigDetalle = {
  posicion: PosicionDetalle;
  tamano: TamanoDetalle;
  fundir: boolean;
};

export const DETALLE_INICIAL: ConfigDetalle = {
  posicion: 'ninguno',
  tamano: 'mediano',
  fundir: true,
};

const TAMANOS_PX: Record<TamanoDetalle, number> = {
  pequeno: 180,
  mediano: 250,
  grande: 330,
};

/** Dibuja el detalle ilustrado opcional respetando las zonas seguras y el pie institucional. */
export function dibujarDetalleIlustrado(
  ctx: CanvasRenderingContext2D,
  assets: Assets,
  composition: Composition,
): void {
  const detalle = composition.detalle;
  const imagen = assets.detalle;
  if (!imagen || !detalle?.posicion || detalle.posicion === 'ninguno') return;

  const natW = imagen.naturalWidth;
  const natH = imagen.naturalHeight;
  if (!natW || !natH) return;

  const k = escalaTransformacion(ctx);
  const maxLado = TAMANOS_PX[detalle.tamano ?? 'mediano'];
  const escala = maxLado / Math.max(natW, natH);
  const ancho = Math.max(1, redondearPixel(natW * escala, k));
  const alto = Math.max(1, redondearPixel(natH * escala, k));

  const safe = safeArea(composition.format, composition.template === 'M06');
  const limiteInferior = geometriaPie(composition.format).footerLineY - 24;

  let x = safe.left;
  let y = limiteInferior - alto;

  if (detalle.posicion === 'inferior-derecha') {
    x = safe.right - ancho;
    y = limiteInferior - alto;
  } else if (detalle.posicion === 'superior-derecha') {
    x = safe.right - ancho;
    y = Math.min(safe.top + 48, limiteInferior - alto);
  } else if (detalle.posicion === 'centro-inferior') {
    x = redondearPixel((safe.left + safe.right - ancho) / 2, k);
    y = limiteInferior - alto;
  }

  y = Math.max(safe.top, Math.min(y, limiteInferior - alto));

  const tema = composition.tema ?? (composition.evento ? 'claro' : temaPlantilla(composition.template, composition.variant));

  if (!detalle.fundir) {
    dibujarRecurso(ctx, imagen, x, y, ancho, alto, 'detalle ilustrado');
    return;
  }

  if (tema === 'claro') {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    dibujarRecurso(ctx, imagen, x, y, ancho, alto, 'detalle ilustrado');
    ctx.restore();
    return;
  }

  // En tema oscuro aplicamos una máscara radial suave en un canvas auxiliar para difuminar los bordes.
  const aux = document.createElement('canvas');
  try {
    aux.width = Math.ceil(ancho * k);
    aux.height = Math.ceil(alto * k);
    const auxCtx = aux.getContext('2d', { colorSpace: 'srgb' });
    if (!auxCtx) {
      dibujarRecurso(ctx, imagen, x, y, ancho, alto, 'detalle ilustrado');
      return;
    }

    auxCtx.setTransform(k, 0, 0, k, 0, 0);
    registrarResolucion(ctx, imagen, Math.max(ancho / natW, alto / natH), 'detalle ilustrado');
    dibujarRecurso(auxCtx, imagen, 0, 0, ancho, alto);
    auxCtx.save();
    auxCtx.globalCompositeOperation = 'destination-in';
    auxCtx.translate(ancho / 2, alto / 2);
    auxCtx.scale(1, alto / ancho);
    const radio = ancho / 2;
    const mascara = auxCtx.createRadialGradient(0, 0, radio * 0.48, 0, 0, radio);
    mascara.addColorStop(0, 'rgba(0, 0, 0, 1)');
    mascara.addColorStop(0.74, 'rgba(0, 0, 0, 0.92)');
    mascara.addColorStop(0.92, 'rgba(0, 0, 0, 0.35)');
    mascara.addColorStop(1, 'rgba(0, 0, 0, 0)');
    auxCtx.fillStyle = mascara;
    auxCtx.fillRect(-radio, -radio, radio * 2, radio * 2);
    auxCtx.restore();

    ctx.drawImage(aux, redondearPixel(x, k), redondearPixel(y, k), ancho, alto);
  } finally { liberarLienzo(aux); }
}
