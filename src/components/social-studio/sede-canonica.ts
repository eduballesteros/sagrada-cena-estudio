import { SEDE_CANONICA } from './model';

/** Conserva el nombre completo salvo que el crédito necesite la abreviatura autorizada. */
export function sedeParaFirma(ctx: CanvasRenderingContext2D, familia: string, credito: string, ancho: number, tamano = 21, minimoCredito = 16): string {
  if (!credito) return SEDE_CANONICA;
  ctx.save();
  ctx.letterSpacing = '0px';
  ctx.font = `400 ${minimoCredito}px ${familia}`;
  const anchoCredito = ctx.measureText(credito).width;
  ctx.font = `400 ${tamano}px ${familia}`;
  const cabe = ctx.measureText(SEDE_CANONICA).width + 24 + anchoCredito <= ancho;
  ctx.restore();
  return cabe ? SEDE_CANONICA : 'Iglesia de Ntra. Sra. de Consolación (Los Terceros)';
}
