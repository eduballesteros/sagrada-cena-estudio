import sharp from 'sharp';

// El estado obligatorio/opcional forma parte del nombre accesible desde M01.
// Se delimita el nombre completo para no confundir fecha y fecha en texto.
export const nombreCampo = nombre => new RegExp('^' + RegExp.escape(nombre) + '(?: \\((?:obligatori[oa]|opcional)\\))?$');

export const urlEstudio = process.env.ESTUDIO_URL || 'http://127.0.0.1:3103';

/** Compara dos PNG por sus píxeles decodificados (independiente del nivel de compresión zlib). */
export async function mismosPixeles(a, b) {
  if (a.equals(b)) return true;
  const [ra, rb] = await Promise.all([
    sharp(a).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
    sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
  ]);
  return ra.info.width === rb.info.width && ra.info.height === rb.info.height && ra.data.equals(rb.data);
}

/** Registra las tintas dibujadas en el lienzo principal, incluyendo los glifos cacheados en texto-lienzo.ts. */
export function instalarRegistroTintas() {
  const proto = CanvasRenderingContext2D.prototype;
  if (proto.__tintasInstaladas) return;
  proto.__tintasInstaladas = true;
  const pintar = proto.fillText, fondo = proto.fillRect, estampar = proto.drawImage;
  proto.fillRect = function(x, y, w, h) {
    if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) this.canvas.tintas = [];
    return fondo.apply(this, arguments);
  };
  proto.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    (this.canvas.tintas ??= []).push({
      valor,
      color: this.fillStyle,
      x0: x - m.actualBoundingBoxLeft,
      x1: x + m.actualBoundingBoxRight,
      y0: y - m.actualBoundingBoxAscent,
      y1: y + m.actualBoundingBoxDescent,
    });
    if (!window.ocultarAuditoria || this.canvas.width !== 1080) return pintar.apply(this, arguments);
  };
  proto.drawImage = function(img, dx, dy) {
    if (img instanceof HTMLCanvasElement && img.tintas?.length && arguments.length === 3) {
      const lista = (this.canvas.tintas ??= []);
      for (const t of img.tintas) {
        lista.push({
          valor: t.valor,
          color: t.color,
          x0: t.x0 + dx,
          x1: t.x1 + dx,
          y0: t.y0 + dy,
          y1: t.y1 + dy,
        });
      }
      if (window.ocultarAuditoria && this.canvas.width === 1080) return;
    }
    return estampar.apply(this, arguments);
  };
}
