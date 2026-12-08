import { dibujarRecurso } from './remuestreo';
import { dibujarFoto, registrarFoto } from './encuadre';
import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { nombreDescarga, SEDE_CANONICA, emptyText, geometriaPie, safeArea, type FieldId, type Format, type Problem } from './model';
import { divisorIdentidad, medirIdentidad, pintarIdentidad, resolverTema, type TextoIdentidad } from './identidad';
import type { Assets, Composition, Fonts, Palette } from './render';

export const textoCampana = { ...emptyText, eyebrow: 'Lotería de Navidad', title: '', number: 'N.º 41.230', details: 'Décimo 23 € · 3 € de donativo', reference: 'Mayordomía y Secretaría · Casa Hermandad', openingHours: 'Hasta el 18 de diciembre · M y J de 19:30 a 21:30 h' };
export const camposCampana = { eyebrow: 'Antetítulo / tipo de campaña', title: 'Lema grande', number: 'Dato destacado', details: 'Precio o donativo', reference: 'Dónde adquirirla o entregar', openingHours: 'Fechas u horario', body: 'Nota breve' };
export const tiposCampana = ['Lotería de Navidad', 'Bolsa de Caridad', 'Recogida de alimentos'];
export const lugaresCampana = ['Mayordomía y Secretaría · Casa Hermandad', SEDE_CANONICA];
export function nombreCampana(fecha: string, formato: Format) {
  return nombreDescarga('campana', formato, fecha);
}

/** Composición editorial: imagen rectangular libre de texto y datos sobre el fondo continuo. */
function componerCampana(ctx: CanvasRenderingContext2D, c: Composition, assets: Assets, p: Palette, fuentes: Fonts): Problem[] {
  const segura = safeArea(c.format), roles = resolverTema(p, c.tema ?? 'oscuro');
  const historia = c.format === '9-16';
  const inicio = segura.top + (historia ? 80 : 64), fin = geometriaPie(c.format).contentEnd;
  const imagenes = assets.photo ? [assets.photo, ...(assets.fotosExtra ?? [])].slice(0, 3) : [];
  const conEscudo = c.campana?.escudo !== false;
  const altoEscudo = !conEscudo ? 0 : imagenes.length ? (historia ? 110 : 92) : (historia ? 144 : 120);
  const anchoEscudo = conEscudo ? altoEscudo * assets.crest.naturalWidth / assets.crest.naturalHeight : 0;
  const aireEscudo = Math.ceil(anchoEscudo * .25);
  const baseFoto = imagenes.length ? (historia ? 270 : 210) : 0;
  let altoFoto = baseFoto;
  const definir = (campo: FieldId, tamano: number, minimo: number, color = roles.texto, familia = fuentes.text, peso = '400'): TextoIdentidad => ({ campo, valor: c.text[campo], tamano, minimo, color, familia, peso });
  const cabecera = [definir('eyebrow', historia ? 34 : 30, historia ? 30 : 26, roles.acento, fuentes.text, '700'), definir('title', historia ? 78 : 66, historia ? 48 : 42, roles.titulo, fuentes.display, '600')].filter(item => item.valor.trim());
  const datos = [definir('number', historia ? 62 : 54, historia ? 44 : 38, roles.acento, fuentes.display, '600'), definir('details', historia ? 40 : 36, historia ? 32 : 28, roles.texto, fuentes.text, '700'), definir('reference', historia ? 38 : 32, historia ? 32 : 28), definir('openingHours', historia ? 38 : 32, historia ? 32 : 28), definir('body', historia ? 34 : 30, historia ? 30 : 28, roles.secundario)].filter(item => item.valor.trim());
  let reduccion = 0;
  const medir = () => [...cabecera, ...datos].map(item => medirIdentidad(ctx, item, 920, reduccion));
  let bloques = medir();
  const fijo = () => altoEscudo + aireEscudo + (altoFoto ? altoFoto + 20 : 0) + (datos.length ? 40 : 0);
  const altura = () => fijo() + bloques.reduce((suma, item) => suma + item.alto, 0) + Math.max(0, bloques.length - 1) * 18;
  while ((altura() > fin - inicio || bloques.some(item => item.excede)) && reduccion < 40) { reduccion++; bloques = medir(); }
  if (altura() > fin - inicio || bloques.some(item => item.excede)) return [{ field: 'title', message: 'La campaña no cabe al tamaño mínimo legible. Acorta los textos o divídelos en otra pieza; la descarga está bloqueada.' }];
  // La imagen crece con el espacio libre real: «Estándar» deja aire entre bloques; «Protagonista» lo da casi todo a la imagen.
  if (imagenes.length) {
    const protagonista = c.campana?.tamano === 'protagonista';
    const sobrante = fin - inicio - altura() - (bloques.length + 2) * (protagonista ? 12 : 30);
    const maximo = protagonista ? (historia ? 1200 : 860) : (historia ? 560 : 420);
    if (sobrante > 0) altoFoto = Math.min(Math.max(baseFoto, maximo), baseFoto + sobrante);
  }
  const aire = Math.min(42, Math.max(0, (fin - inicio - altura()) / (bloques.length + 2)));
  let y = inicio + aire;
  if (conEscudo) { dibujarRecurso(ctx, assets.crest, 540 - anchoEscudo / 2, y, anchoEscudo, altoEscudo); y += altoEscudo + aireEscudo + aire; }
  bloques.slice(0, cabecera.length).forEach(item => { pintarIdentidad(ctx, item, 80, y, 920, true); y += item.alto + 18 + aire; });
  if (imagenes.length) {
    // Varias imágenes se apilan sin recortar, con separación uniforme; una sola respeta el modo elegido.
    const hueco = 16, alto = (altoFoto - hueco * (imagenes.length - 1)) / imagenes.length;
    const entero = imagenes.length > 1 || c.campana?.modo === 'entera';
    imagenes.forEach((imagen, i) => {
      const yi = y + i * (alto + hueco);
      ctx.save(); ctx.beginPath(); ctx.rect(80, yi, 920, alto); ctx.clip();
      if (entero) {
        const escala = Math.min(920 / imagen.naturalWidth, alto / imagen.naturalHeight);
        const w = imagen.naturalWidth * escala, h = imagen.naturalHeight * escala;
        dibujarRecurso(ctx, imagen, 80 + (920 - w) / 2, yi + (alto - h) / 2, w, h, 'fotografía');
        if (i === 0) { const cover = Math.max(920 / imagen.naturalWidth, alto / imagen.naturalHeight); registrarFoto(ctx, 80, yi, 920, alto, imagen.naturalWidth * cover, imagen.naturalHeight * cover); }
      } else dibujarFoto(ctx, imagen, c, 80, yi, 920, alto);
      ctx.restore();
    });
    y += altoFoto + 20;
  }
  if (datos.length) { divisorIdentidad(ctx, p, y + 8); y += 40; }
  bloques.slice(cabecera.length).forEach((item, i, lista) => { pintarIdentidad(ctx, item, 80, y, 920, true); y += item.alto + (i < lista.length - 1 ? 18 + aire : 0); });
  return [];
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarCampana(...argumentos: Parameters<typeof componerCampana>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerCampana(...argumentos));
}
