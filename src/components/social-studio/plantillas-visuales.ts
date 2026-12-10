import type { Assets, Composition, Fonts, Palette } from './render';
import { geometriaPie, medidasFormato, safeArea, type FieldId, type Problem } from './model';
import { resolverTema, microcabecera, remateSuperior, temaPlantilla } from './identidad';
import { dibujarImagenNitida, dibujarRecorte, rectanguloNitido, registrarResolucion } from './remuestreo';
import { parametrosVelo } from './velos';
import { limitar, registrarFoto } from './encuadre';
import { textoConCaja } from './cajas';

/** Medidas lógicas de los bocetos aprobados. La firma permanece en el motor común. */
export function dibujarPlantillaVisual(ctx: CanvasRenderingContext2D, c: Composition, a: Assets, p: Palette, f: Fonts): Problem[] {
  const historia = c.format === '9-16', h = medidasFormato(c.format).alto;
  const tema = c.tema ?? temaPlantilla(c.template, c.variant), r = resolverTema(p, tema), id = c.template;
  const seguro = safeArea(c.format), fin = Math.min(geometriaPie(c.format).footerLineY - 24, historia ? seguro.bottom : 1078);
  const avisos: Problem[] = [], minimo = historia ? 28 : 26;
  const foto = (pos: number, x: number, y: number, w: number, alto: number) => {
    ctx.fillStyle = p.chapel; rectanguloNitido(ctx, x, y, w, alto);
    const imagen = pos === 0 ? a.photo : a.fotosVisuales?.[pos - 1];
    if (!imagen) { avisos.push({ field: 'photo', message: `Falta la fotografía ${pos + 1} de esta lámina.` }); return; }
    const encuadre = c.encuadresFotos?.[pos]?.[c.format] ?? (pos ? { zoom: 1, positionX: 50, positionY: 50 } : c);
    const escala = Math.max(w / imagen.naturalWidth, alto / imagen.naturalHeight) * limitar(encuadre.zoom, 1, 3);
    dibujarRecorte(ctx, imagen, x, y, w, alto, escala, limitar(encuadre.positionX ?? 50) / 100, limitar(encuadre.positionY) / 100, `fotografía ${pos + 1}`);
    if (pos === (c.fotoActiva ?? 0)) registrarFoto(ctx, x, y, w, alto, imagen.naturalWidth * escala, imagen.naturalHeight * escala);
  };
  type Bloque = { campo: FieldId; tamano: number; familia?: string; cursiva?: boolean; color?: string; mayusculas?: boolean; divisor?: boolean; tracking?: number; peso?: string; leading?: number };
  const titular = (tamano: number): Bloque => ({ campo: 'title', tamano, familia: f.display, color: r.titulo, leading: 1.14 });
  const tracking = (b: Bloque, tamano: number) => b.campo === 'title' && b.familia === f.display ? -.005 * tamano : b.tracking ?? 0;
  const antetitulo: Bloque = { campo: 'eyebrow', tamano: 26, mayusculas: true, color: r.acento, tracking: 3.64 };
  const cuerpo = (tamano = 30, cursiva = false): Bloque => ({ campo: 'body', tamano, cursiva, familia: cursiva ? f.editorial : f.text, leading: cursiva ? 1.25 : 1.4 });
  const referencia: Bloque = { campo: 'reference', tamano: 30, familia: f.editorial, cursiva: true, color: r.secundario };
  const anchoTinta = (valor: string) => {
    const m = ctx.measureText(valor);
    return Math.max(m.width, Math.max(0, m.actualBoundingBoxLeft) + m.actualBoundingBoxRight);
  };
  type Equilibrio = { proporcion?: number; reserva?: number; limite?: number; antes?: (inicioTexto: number) => void };
  function componer(x: number, y: number, w: number, bloques: Bloque[], centro = false, huecoInicial = 16, fondoTitular = false, { proporcion = historia ? .4 : 0, reserva = 0, limite = fin, antes }: Equilibrio = {}) {
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const activos = bloques.filter(b => c.text[b.campo].trim());
    function medir(reduccion: number, hueco: number) {
      const medidas = activos.map(b => {
        const tam = Math.max(minimo, b.tamano - reduccion);
        ctx.font = `${b.cursiva ? 'italic ' : ''}${b.peso ?? (b.campo === 'eyebrow' ? '700' : '400')} ${tam}px ${b.familia ?? f.text}`;
        ctx.letterSpacing = `${tracking(b, tam)}px`;
        const fuente = ctx.font, valor = b.mayusculas ? c.text[b.campo].toLocaleUpperCase('es') : c.text[b.campo];
        const lineas: string[] = [];
        let excede = false;
        for (const parrafo of valor.split('\n')) {
          let linea = '';
          for (const palabra of parrafo.trim().split(/\s+/)) {
            if (anchoTinta(palabra) > w) excede = true;
            const prueba = linea ? linea + ' ' + palabra : palabra;
            if (linea && anchoTinta(prueba) > w) { lineas.push(linea); linea = palabra; } else linea = prueba;
          }
          lineas.push(linea);
        }
        const metricas = lineas.map(l => ctx.measureText(l || 'Ágj'));
        const ascenso = Math.max(...metricas.map(m => m.actualBoundingBoxAscent)), descenso = Math.max(...metricas.map(m => m.actualBoundingBoxDescent));
        const alto = ascenso + descenso + Math.max(0, lineas.length - 1) * tam * (b.leading ?? 1.25);
        return { b, tam, fuente, lineas, alto, ascenso, excede };
      });
      return { medidas, alto: medidas.reduce((n, m) => n + m.alto, 0) + Math.max(0, medidas.length - 1) * hueco };
    }
    let hueco = huecoInicial, reduccion = 0, ajuste = medir(0, hueco);
    const disponible = limite - y - reserva;
    while (ajuste.alto > disponible && hueco > 4) ajuste = medir(0, --hueco);
    while ((ajuste.alto > disponible || ajuste.medidas.some(m => m.excede)) && reduccion < 120) ajuste = medir(++reduccion, hueco);
    if (ajuste.alto > disponible || ajuste.medidas.some(m => m.excede)) {
      avisos.push({ field: ajuste.medidas.find(m => m.excede)?.b.campo ?? (c.text.body ? 'body' : 'title'), message: 'El contenido no cabe al tamaño mínimo. Acórtalo o divídelo en otra lámina antes de descargar.' });
      ctx.restore();
      return false;
    }
    // El sobrante se reparte después de ajustar: nunca empuja la tinta hacia la firma.
    y += reserva + Math.max(0, disponible - ajuste.alto) * proporcion;
    if (antes) {
      ctx.save(); antes(y); ctx.restore();
    }
    for (const m of ajuste.medidas) {
      ctx.font = m.fuente; ctx.letterSpacing = `${tracking(m.b, m.tam)}px`;
      if (fondoTitular && m.b.campo === 'title') {
        ctx.fillStyle = r.fondo;
        rectanguloNitido(ctx, x - 20, y - 10, Math.min(w + 40, Math.max(...m.lineas.map(anchoTinta)) + 40), m.alto + 20);
      }
      if (m.b.divisor) {
        const izquierda = centro ? x + w / 2 - 40 : x, alto = y - hueco / 2;
        ctx.fillStyle = p.gold; rectanguloNitido(ctx, izquierda, alto, 80, 1);
        ctx.save(); ctx.translate(izquierda + 40, alto); ctx.rotate(Math.PI / 4); rectanguloNitido(ctx, -4, -4, 8, 8); ctx.restore();
      }
      ctx.fillStyle = m.b.color ?? r.texto;
      m.lineas.forEach((l, i) => textoConCaja(ctx, m.b.campo, l, x + (centro ? (w - anchoTinta(l)) / 2 : 0) + Math.max(0, ctx.measureText(l).actualBoundingBoxLeft), y + m.ascenso + i * m.tam * (m.b.leading ?? 1.25)));
      y += m.alto + hueco;
    }
    ctx.restore();
    return true;
  }
  if (id === 'M09') {
    foto(0, 0, 0, 1080, h);
    const inicio = historia ? 820 : 520, primerTexto = historia ? 1100 : 720;
    const velo = ctx.createLinearGradient(0, inicio, 0, h);
    const tono = p['burgundy-band'];
    velo.addColorStop(0, tono + '00'); velo.addColorStop((primerTexto - inicio) / (h - inicio), tono + 'f5'); velo.addColorStop(1, tema === 'oscuro' ? p['burgundy-deep'] : tono);
    ctx.fillStyle = velo; rectanguloNitido(ctx, 0, inicio, 1080, h - inicio);
    componer(80, primerTexto, 920, [{ ...antetitulo, color: p['gold-light'] }, { ...titular(88), leading: 1.02, color: p.white }, { ...cuerpo(34, true), color: p['on-dark'] }, { ...referencia, color: p['on-dark-muted'] }], false, 18);
  } else if (id === 'M10') {
    const y = historia ? 300 : 120, alto = historia ? 920 : 760;
    foto(0, 120, y, 840, alto);
    ctx.strokeStyle = p.gold; ctx.lineWidth = 1; ctx.strokeRect(110, y - 10, 860, alto + 20);
    componer(80, y + alto + 50, 920, [antetitulo, titular(46), { ...cuerpo(30, true), color: r.secundario }, referencia], true, 10);
  } else if (id === 'M11') {
    const banda = historia ? 1040 : 700;
    foto(0, 0, 0, 1080, banda);
    const fondo = ctx.createLinearGradient(0, banda, 0, h);
    fondo.addColorStop(0, p['burgundy-band']); fondo.addColorStop(1, p['burgundy-deep']);
    ctx.fillStyle = tema === 'claro' ? p['burgundy-band'] : fondo; rectanguloNitido(ctx, 0, banda, 1080, h - banda);
    ctx.fillStyle = p.gold; rectanguloNitido(ctx, 0, banda, 1080, 4);
    componer(80, banda + 40, 920, [{ ...antetitulo, color: p['gold-light'] }, { ...titular(70), leading: 1.04, color: p.white }, { ...cuerpo(30, true), color: p['on-dark'] }, { ...referencia, color: p['on-dark-muted'] }], false, 14);
  } else if (id === 'M12') {
    foto(0, 600, historia ? seguro.top : 0, 400, historia ? fin - seguro.top : 1078);
    componer(80, seguro.top, 480, [antetitulo, { ...titular(66), leading: 1.05 }, { ...cuerpo(), divisor: true }, referencia], false, 24, false, { proporcion: historia ? .4 : .5, limite: historia ? fin : fin - seguro.top });
  } else if (id === 'M13') {
    const inicio = historia ? 310 : 132, alto = historia ? 820 : 620;
    if (!historia) foto(0, 80, inicio, 920, alto);
    const dibujado = componer(80, inicio + alto - 62, 900, [{ ...titular(120), leading: 1 }, { ...antetitulo, familia: f.editorial, tamano: 36, peso: '400', tracking: 0, cursiva: true, mayusculas: false, color: r.secundario }, cuerpo(28), referencia], false, 24, true, { antes: historia ? y => foto(0, 80, inicio, 920, y - inicio + 62) : undefined });
    if (historia && !dibujado) foto(0, 80, inicio, 920, alto);
  } else if (id === 'M14') {
    const imagen = a.texture, escala = Math.max(1080 / imagen.naturalWidth, h / imagen.naturalHeight);
    registrarResolucion(ctx, imagen, escala, 'fondo de M14');
    const sw = 1080 / escala, sh = h / escala;
    ctx.save(); ctx.globalAlpha = Math.min(tema === 'claro' ? .10 : .21, parametrosVelo(c.nivelVelo).imagenPatrimonial * (tema === 'claro' ? .25 : 1));
    dibujarImagenNitida(ctx, imagen, (imagen.naturalWidth - sw) / 2, (imagen.naturalHeight - sh) / 2, sw, sh, 0, 0, 1080, h); ctx.restore();
    remateSuperior(ctx, p, tema); microcabecera(ctx, p, f, tema, seguro.top);
    componer(110, seguro.top + 80, 860, [antetitulo, { campo: 'title', tamano: 60, cursiva: true, familia: f.editorial, leading: 1.2 }, cuerpo(40, true), { campo: 'reference', tamano: 26, familia: f.text, peso: '700', tracking: 5.2, mayusculas: true, color: r.acento, divisor: true }], true, 32, false, { proporcion: .5, reserva: 88, antes: y => {
      ctx.font = `italic 120px ${f.editorial}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = tema === 'claro' ? p['gold-text'] : p.gold;
      textoConCaja(ctx, undefined, '“', 540, y - 88);
    } });
  } else if (id === 'M15' || id === 'M16') {
    remateSuperior(ctx, p, tema); microcabecera(ctx, p, f, tema, seguro.top);
    const y = historia ? 310 : 132, extra = historia ? 250 : 0;
    if (id === 'M15') { foto(0, 80, y, 452, 660 + extra); foto(1, 548, y, 452, 660 + extra); }
    else { foto(0, 80, y, 524, 696 + extra); foto(1, 620, y, 380, 340 + extra / 2); foto(2, 620, y + 356 + extra / 2, 380, 340 + extra / 2); }
    componer(80, y + (id === 'M15' ? 694 : 728) + extra, 920, [antetitulo, titular(id === 'M15' ? 44 : 42), { ...cuerpo(28, id === 'M16'), color: id === 'M16' ? r.secundario : r.texto, divisor: id === 'M15' }, referencia], false, 16);
  }
  return avisos;
}
