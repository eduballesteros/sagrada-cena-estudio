import { iniciarCajas, resultadoDibujo, textoConCaja } from './cajas';
import { dibujarFoto } from './encuadre';
import type { Problem } from './model';
import type { Assets, Composition, Fonts, Palette } from './render';
import { dibujarRecurso } from './remuestreo';
import { pintarTexto } from './texto-lienzo';
import { firmaYoutube, fotoPanelYoutube, medidasYoutube } from './youtube';

export const composicionesMiniatura = [
  { id: 'sangre', nombre: 'Foto a sangre con velo lateral' },
  { id: 'banda', nombre: 'Foto con banda izquierda' },
  { id: 'heraldica', nombre: 'Heráldica sin foto' },
] as const;
export type ComposicionMiniatura = typeof composicionesMiniatura[number]['id'];
export type DistintivoMiniatura = '' | '4K' | 'Estreno' | 'Resumen';
export type MiniaturaYoutubeDatos = { composicion: ComposicionMiniatura; distintivo: DistintivoMiniatura; fotoCompleta?: boolean };

function dividir(ctx: CanvasRenderingContext2D, texto: string, ancho: number) {
  return texto.split(/\r?\n/).flatMap(parrafo => {
    const lineas: string[] = [];
    let actual = '';
    for (const palabra of parrafo.trim().split(/\s+/).filter(Boolean)) {
      const prueba = [actual, palabra].filter(Boolean).join(' ');
      if (actual && ctx.measureText(prueba).width > ancho) { lineas.push(actual); actual = palabra; }
      else actual = prueba;
    }
    if (actual) lineas.push(actual);
    return lineas;
  });
}

/** Composición horizontal aislada; la firma, las guías y la exportación son comunes a Culto. */
export function dibujarMiniaturaYoutube(ctx: CanvasRenderingContext2D, pieza: Composition, p: Palette, fuentes: Fonts, assets: Assets) {
  iniciarCajas(ctx);
  const { composicion, distintivo } = pieza.miniaturaYoutube!;
  const claro = pieza.tema === 'claro';
  const fondo = claro ? p.paper : p['burgundy-deep'];
  const tinta = claro ? p.ink : p['on-dark'];
  const acento = claro ? p.burgundy : p['gold-light'];
  const avisos: Problem[] = [];
  const { ancho, alto } = medidasYoutube;
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, ancho, alto);
  if (composicion !== 'heraldica' && assets.photo) {
    if (composicion === 'sangre') {
      // La foto arranca bajo el velo opaco: el motivo queda centrado en la parte visible y no detrás del texto.
      dibujarFoto(ctx, assets.photo, pieza, 360, 0, ancho - 360, alto);
      const velo = ctx.createLinearGradient(0, 0, 820, 0);
      velo.addColorStop(0, fondo); velo.addColorStop(420 / 820, fondo);
      // El texto termina en x=680: el 97 % protege también frente a una foto adversa.
      velo.addColorStop(680 / 820, fondo + 'f7'); velo.addColorStop(1, fondo + '00');
      ctx.fillStyle = velo; ctx.fillRect(0, 0, ancho, alto);
    } else fotoPanelYoutube(ctx, assets.photo, pieza, 640, ancho - 640, pieza.miniaturaYoutube?.fotoCompleta);
  }
  if (composicion === 'banda') { ctx.fillStyle = p.gold; ctx.fillRect(636, 0, 4, alto); }
  if (composicion === 'heraldica') {
    const h = 340, w = h * assets.crest.naturalWidth / assets.crest.naturalHeight;
    dibujarRecurso(ctx, assets.crest, 280 - w / 2, 170, w, h);
  }
  avisos.push(...firmaYoutube(ctx, assets.crest, p, fuentes, pieza, composicion === 'banda' ? 584 : composicion === 'heraldica' ? 1224 : 680, composicion !== 'heraldica', composicion !== 'heraldica' && !!assets.photo));
  const x = composicion === 'heraldica' ? 560 : 56;
  const anchoTexto = composicion === 'banda' ? 528 : composicion === 'heraldica' ? 664 : 624;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.letterSpacing = '0px';
  function linea(campo: 'eyebrow' | 'reference', valor: string, y: number) {
    if (!valor.trim()) return;
    const antetitulo = campo === 'eyebrow';
    let tam = antetitulo ? 30 : 40;
    // El subtítulo baja hasta 28 px para que quepa la sede abreviada en una línea.
    const minimo = antetitulo ? 24 : 28;
    for (; tam >= minimo; tam--) {
      ctx.font = `${antetitulo ? '700' : 'italic 400'} ${tam}px ${antetitulo ? fuentes.text : fuentes.editorial}`;
      if (ctx.measureText(valor).width <= anchoTexto && !/[\r\n]/.test(valor)) break;
    }
    if (tam < minimo) { avisos.push({ field: campo, message: `El ${antetitulo ? 'antetítulo' : 'subtítulo'} no cabe en una línea. Acórtalo antes de descargar.` }); return; }
    ctx.fillStyle = antetitulo ? acento : tinta;
    textoConCaja(ctx, campo, valor, x, y);
  }
  linea('eyebrow', pieza.text.eyebrow.trim().toLocaleUpperCase('es'), 60);
  let tam = 96, lineas: string[] = [];
  for (; tam >= 58; tam--) {
    ctx.font = `400 ${tam}px ${fuentes.display}`; ctx.letterSpacing = `${-tam * .005}px`;
    lineas = dividir(ctx, pieza.text.title, anchoTexto);
    if (lineas.length * tam * 1.08 <= 330 && lineas.every(l => ctx.measureText(l).width <= anchoTexto)) break;
  }
  if (tam < 58) avisos.push({ field: 'title', message: 'El título no cabe a 58 px. Acorta el texto antes de descargar.' });
  else {
    ctx.fillStyle = tinta;
    lineas.forEach((l, i) => textoConCaja(ctx, 'title', l, x, 120 + i * tam * 1.08));
  }
  ctx.letterSpacing = '0px';
  linea('reference', pieza.text.reference.trim(), 478);
  if (distintivo) {
    ctx.fillStyle = acento; ctx.font = `700 26px ${fuentes.text}`;
    pintarTexto(ctx, distintivo, x, 516);
  }
  return Object.assign(resultadoDibujo(ctx, avisos), { lineasTitulo: lineas.length });
}
