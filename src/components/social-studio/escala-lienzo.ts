/** Separa las medidas editoriales de los píxeles del bitmap de entrega. */
const escalas = new WeakMap<HTMLCanvasElement, number>();

export function iniciarEscala(canvas: HTMLCanvasElement, escala: number) {
  if (!Number.isFinite(escala) || escala < 1 || !Number.isInteger(escala)) {
    throw new Error('La escala de exportación debe ser un entero positivo.');
  }
  escalas.set(canvas, escala);
}

export const escalaLienzo = (canvas: HTMLCanvasElement) => escalas.get(canvas) ?? 1;
export const alturaLogica = (ctx: CanvasRenderingContext2D) => ctx.canvas.height / escalaLienzo(ctx.canvas);

/** También funciona dentro de giros y traslaciones de los adornos. */
export function escalaTransformacion(ctx: CanvasRenderingContext2D): number {
  const { a, b, c, d } = ctx.getTransform();
  const escala = Math.max(Math.hypot(a, b), Math.hypot(c, d));
  // Evita que el error de coma flotante de un giro cambie el redondeo histórico.
  const entero = Math.round(escala);
  return Math.abs(escala - entero) < 1e-10 ? entero : escala;
}

export const redondearPixel = (valor: number, escala: number) => Math.round(valor * escala) / escala;
export const sueloPixel = (valor: number, escala: number) => Math.floor(valor * escala) / escala;
