/** Devuelve al navegador la memoria del bitmap, incluso si falla su preparación. */
export function liberarLienzo(canvas: HTMLCanvasElement): void {
  canvas.width = canvas.height = 0;
}

/** Auxiliar síncrono para medir una composición sin conservar su bitmap. */
export function conLienzo<T>(dibujar: (canvas: HTMLCanvasElement) => T): T {
  const canvas = document.createElement('canvas');
  try { return dibujar(canvas); }
  finally { liberarLienzo(canvas); }
}
