import { alturaLogica } from './escala-lienzo';
import { resultadoDibujo, textoConCaja, type ResultadoDibujo } from './cajas';
import { limitar, registrarFoto } from './encuadre';
import { imagenFiltrada } from './filtros';
import { tipoFondo } from './fondos';
import { divisorIdentidad, medirIdentidad, microcabecera, pintarIdentidad, remateInferior, remateSuperior, resolverTema } from './identidad';
import { geometriaPie, nombreDescarga, safeArea, type Format, type Problem } from './model';
import { sedeParaFirma } from './sede-canonica';
import { dibujarImagenNitida, dibujarRecurso, rectanguloNitido, registrarResolucion } from './remuestreo';
import type { Assets, Composition, Fonts, Palette, Tema } from './render';
import { pintarTexto } from './texto-lienzo';
import { parametrosVelo, type NivelVelo } from './velos';

export type TipoLaminaEditorial = 'portada' | 'cronologia' | 'foto-relato' | 'cierre';

export type HitoEditorial = {
  id: string;
  etiqueta: string;
  descripcion: string;
};

export type EncuadreEditorial = {
  zoom: number;
  positionX: number;
  positionY: number;
};

export type LaminaEditorialDatos = {
  id: number;
  tipo: TipoLaminaEditorial;
  tema: Tema;
  antetitulo: string;
  titulo: string;
  subtitulo: string;
  cuerpo: string;
  cta: string;
  hitos: HitoEditorial[];
  nivelVelo: NivelVelo;
  fondoLiso: boolean;
  fondoCatalogo: string;
  credito: string;
  encuadres: Record<Format, EncuadreEditorial>;
};

export const tiposLaminaEditorial: readonly { id: TipoLaminaEditorial; nombre: string; descripcion: string }[] = [
  { id: 'portada', nombre: 'Portada', descripcion: 'Fotografía a sangre con titular en Cinzel, divisor oro y subtítulo.' },
  { id: 'cronologia', nombre: 'Cronología', descripcion: 'Antetítulo, titular y lista de hitos en dos columnas limpias.' },
  { id: 'foto-relato', nombre: 'Foto-relato', descripcion: 'Banda fotográfica superior de borde a borde con relato debajo.' },
  { id: 'cierre', nombre: 'Cierre', descripcion: 'Cita o titular destacado, párrafo final y franja opcional con web.' },
];

export function etiquetaTipoLamina(tipo: TipoLaminaEditorial): string {
  return tiposLaminaEditorial.find(item => item.id === tipo)?.nombre ?? tipo;
}

export function laminaUsaFoto(tipo: TipoLaminaEditorial): boolean {
  return tipo === 'portada' || tipo === 'foto-relato';
}

export function laminaAdmiteFondo(tipo: TipoLaminaEditorial): boolean {
  return tipo !== 'portada';
}

export function encuadresInicialesEditorial(): Record<Format, EncuadreEditorial> {
  return {
    '4-5': { zoom: 1, positionX: 50, positionY: 50 },
    '9-16': { zoom: 1, positionX: 50, positionY: 50 },
  };
}

export function nuevaLaminaEditorial(id: number, tipo: TipoLaminaEditorial = 'foto-relato', tema?: Tema): LaminaEditorialDatos {
  const temaDefecto: Tema = tema ?? (tipo === 'portada' || tipo === 'cierre' ? 'oscuro' : 'claro');
  return {
    id,
    tipo,
    tema: temaDefecto,
    antetitulo: '',
    titulo: '',
    subtitulo: '',
    cuerpo: '',
    cta: '',
    hitos: tipo === 'cronologia' ? [{ id: 'hito-1', etiqueta: '', descripcion: '' }] : [],
    nivelVelo: 'medio',
    fondoLiso: true,
    fondoCatalogo: '',
    credito: '',
    encuadres: encuadresInicialesEditorial(),
  };
}

/** Inicio editorial limpio (P01): dos láminas listas para redactar. */
export function laminasInicialesEditorial(): LaminaEditorialDatos[] {
  return [
    nuevaLaminaEditorial(1, 'portada', 'oscuro'),
    nuevaLaminaEditorial(2, 'cierre', 'oscuro'),
  ];
}

/** Muestra exclusiva de galería; nunca inicializa el editor. */
export const muestraCarruselEditorial: LaminaEditorialDatos = {
  id: 1,
  tipo: 'portada',
  tema: 'oscuro',
  antetitulo: '',
  titulo: 'Carrusel editorial de la Hermandad',
  subtitulo: 'Crónica narrativa · 2 a 8 láminas',
  cuerpo: '',
  cta: '',
  hitos: [],
  nivelVelo: 'medio',
  fondoLiso: true,
  fondoCatalogo: '',
  credito: '',
  encuadres: encuadresInicialesEditorial(),
};

export function nombreCarruselEditorial(fecha: string, formato: Format, indice: number, tipo: TipoLaminaEditorial): string {
  const sufijo = `${String(indice + 1).padStart(2, '0')}-${tipo}`;
  return nombreDescarga('carrusel-editorial', formato, fecha, sufijo);
}

/** Divide texto en líneas respetando palabras completas; marca si alguna palabra excede el ancho. */
function dividirLineas(ctx: CanvasRenderingContext2D, valor: string, ancho: number): { filas: string[]; excedePalabra: boolean } {
  let excedePalabra = false;
  const filas: string[] = [];
  for (const parrafo of valor.trim().split('\n')) {
    if (!parrafo.trim()) {
      if (filas.length) filas.push('');
      continue;
    }
    let linea = '';
    for (const palabra of parrafo.trim().split(/\s+/)) {
      const prueba = linea ? `${linea} ${palabra}` : palabra;
      if (ctx.measureText(prueba).width <= ancho) {
        linea = prueba;
      } else {
        if (linea) filas.push(linea);
        if (ctx.measureText(palabra).width > ancho) excedePalabra = true;
        linea = palabra;
      }
    }
    if (linea) filas.push(linea);
  }
  return { filas, excedePalabra };
}

/** Motor de composición autocontenido para las cuatro tipologías del Carrusel editorial. */
export function dibujarCarruselEditorial(
  ctx: CanvasRenderingContext2D,
  pieza: Composition,
  assets: Assets,
  p: Palette,
  fuentes: Fonts,
): ResultadoDibujo {
  const datos = pieza.carruselEditorial!;
  const lamina = datos.lamina;
  const tema: Tema = lamina.tema;
  const claro = tema === 'claro';
  const roles = resolverTema(p, tema);
  const formato = pieza.format;
  const historia = formato === '9-16';
  const alto = alturaLogica(ctx);
  const segura = safeArea(formato);
  const { footerY, footerLineY, contentEnd, creditoY, sede } = geometriaPie(formato);
  const avisos: Problem[] = [];
  const paginacion = `${String(datos.pagina + 1).padStart(2, '0')} | ${String(datos.total).padStart(2, '0')}`;
  const heading = roles.firma;

  function font(size: number, family = fuentes.text, weight = '400', italic = false) {
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  }

  function cover(imagen: NonNullable<Assets['photo']>, x: number, y: number, w: number, h: number, framing: boolean, fuente: NonNullable<Assets['photo']> | HTMLCanvasElement = imagen) {
    const escala = Math.max(w / imagen.naturalWidth, h / imagen.naturalHeight) * (framing ? limitar(pieza.zoom, 1, 3) : 1);
    const dw = imagen.naturalWidth * escala;
    const dh = imagen.naturalHeight * escala;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const sw = w / escala;
    const sh = h / escala;
    const sx = (imagen.naturalWidth - sw) * (framing ? limitar(pieza.positionX ?? 50) / 100 : 0.5);
    const sy = (imagen.naturalHeight - sh) * (framing ? limitar(pieza.positionY) / 100 : 0.5);
    dibujarImagenNitida(ctx, fuente, sx, sy, sw, sh, x, y, w, h);
    if (framing) {
      registrarResolucion(ctx, imagen, escala);
      registrarFoto(ctx, x, y, w, h, dw, dh);
    }
    ctx.restore();
  }

  // 1. Fondo base según tipo y tema
  if (lamina.tipo === 'portada') {
    ctx.fillStyle = p.chapel;
    rectanguloNitido(ctx, 0, 0, 1080, alto);
    if (assets.photo) cover(assets.photo, 0, 0, 1080, alto, true);
  } else {
    if (claro) {
      ctx.fillStyle = p.paper;
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, alto);
      grad.addColorStop(0, p['burgundy-band']);
      grad.addColorStop(1, p['burgundy-deep']);
      ctx.fillStyle = grad;
    }
    rectanguloNitido(ctx, 0, 0, 1080, alto);

    const usaPatrimonio = !lamina.fondoLiso && !!assets.texture;
    const tipoPat = usaPatrimonio ? tipoFondo(assets.texture.src) : 'foto-oscura';
    const patrimonioVisible = usaPatrimonio && (!claro || tipoPat !== 'foto-oscura');
    if (patrimonioVisible) {
      ctx.fillStyle = claro ? p.paper : p['burgundy-band'];
      rectanguloNitido(ctx, 0, 0, 1080, alto);
      const param = parametrosVelo(lamina.nivelVelo);
      ctx.save();
      ctx.globalAlpha = param.imagenPatrimonial;
      const fuente = tipoPat === 'textura' ? assets.texture : imagenFiltrada(ctx, assets.texture);
      cover(assets.texture, 0, 0, 1080, alto, false, fuente);
      ctx.restore();
      const velo = ctx.createLinearGradient(0, 0, 0, alto);
      velo.addColorStop(0, claro ? p.paper : p['burgundy-band']);
      velo.addColorStop(1, claro ? p.paper : p['burgundy-deep']);
      const minimo = claro ? 0.90 : tipoPat === 'foto-clara' ? 0.78 : param.veloPatrimonial;
      ctx.save();
      ctx.globalAlpha = Math.max(param.veloPatrimonial, minimo);
      ctx.fillStyle = velo;
      rectanguloNitido(ctx, 0, 0, 1080, alto);
      ctx.restore();
    }
  }

  // 2. Composición específica por tipo de lámina
  if (lamina.tipo === 'portada') {
    const colorVelo = claro ? p.paper : p['burgundy-deep'];
    const alfa = Math.round(parametrosVelo(lamina.nivelVelo).foto * 255).toString(16).padStart(2, '0');

    // Medimos primero titular y subtítulo para ajustar el arranque del bloque y del velo
    const tamTitulo = historia ? 76 : 64;
    const minTitulo = historia ? 44 : 40;
    let titulo = medirIdentidad(ctx, {
      campo: 'editorial-titulo',
      valor: lamina.titulo.toLocaleUpperCase('es'),
      familia: fuentes.display,
      tamano: tamTitulo,
      minimo: minTitulo,
      color: roles.titulo,
    }, 920);
    for (let red = 1; red <= tamTitulo - minTitulo && (titulo.excede || titulo.filas.length > 3); red++) {
      titulo = medirIdentidad(ctx, titulo.texto, 920, red);
    }
    const tieneSubtitulo = !!lamina.subtitulo.trim();
    const tamSub = historia ? 52 : 46;
    const minSub = historia ? 36 : 32;
    let subtitulo = tieneSubtitulo ? medirIdentidad(ctx, {
      campo: 'editorial-subtitulo',
      valor: lamina.subtitulo,
      familia: fuentes.editorial,
      tamano: tamSub,
      minimo: minSub,
      cursiva: true,
      color: roles.acento,
    }, 920) : null;
    if (subtitulo) {
      for (let red = 1; red <= tamSub - minSub && (subtitulo.excede || subtitulo.filas.length > 2); red++) {
        subtitulo = medirIdentidad(ctx, subtitulo.texto, 920, red);
      }
    }

    const altoBloque = titulo.alto + (subtitulo ? 44 + subtitulo.alto : 0);
    const inicioBase = geometriaPie(formato).bottom - (historia ? 500 : 450);
    const inicio = Math.min(inicioBase, contentEnd - altoBloque - 20);
    const minimoInicio = segura.top + (historia ? 260 : 200);

    if (titulo.excede || titulo.filas.length > 3) {
      avisos.push({ field: 'title', message: `El titular de la portada no cabe en tres líneas al mínimo de ${minTitulo} px. Acórtalo.` });
    }
    if (subtitulo && (subtitulo.excede || subtitulo.filas.length > 2)) {
      avisos.push({ field: 'details', message: 'El subtítulo de la portada no cabe en dos líneas. Acórtalo antes de descargar.' });
    }
    if (inicio < minimoInicio) {
      avisos.push({ field: 'title', message: 'El bloque de portada es demasiado alto para la zona segura. Acorta el titular o el subtítulo.' });
    }

    // Velos protectores (superior para microcabecera e inferior para bloque + firma)
    const veloCabecera = ctx.createLinearGradient(0, segura.top - 64, 0, segura.top + 100);
    veloCabecera.addColorStop(0, colorVelo + '00');
    veloCabecera.addColorStop(0.38, colorVelo + alfa);
    veloCabecera.addColorStop(0.65, colorVelo + alfa);
    veloCabecera.addColorStop(1, colorVelo + '00');
    ctx.fillStyle = veloCabecera;
    rectanguloNitido(ctx, 0, segura.top - 64, 1080, 164);

    const inicioVelo = Math.max(segura.top + 110, inicio - 170);
    const veloInf = ctx.createLinearGradient(0, inicioVelo, 0, Math.max(inicioVelo + 40, inicio - 24));
    veloInf.addColorStop(0, colorVelo + '00');
    veloInf.addColorStop(1, colorVelo + alfa);
    ctx.fillStyle = veloInf;
    rectanguloNitido(ctx, 0, inicioVelo, 1080, alto - inicioVelo);

    microcabecera(ctx, p, fuentes, tema, segura.top, Number.NaN);

    if (!avisos.length) {
      pintarIdentidad(ctx, titulo, 80, inicio, 920);
      if (subtitulo) {
        const divY = inicio + titulo.alto + 20;
        divisorIdentidad(ctx, p, divY, 140);
        pintarIdentidad(ctx, subtitulo, 80, divY + 24, 920);
      }
    }
  } else {
    // Microcabecera con filete en cronología, foto-relato y cierre
    microcabecera(ctx, p, fuentes, tema, segura.top);
    let y = segura.top + 60;

    if (lamina.tipo === 'foto-relato') {
      const altoFoto = historia ? 480 : 388;
      ctx.fillStyle = p.chapel;
      rectanguloNitido(ctx, 0, y, 1080, altoFoto);
      if (assets.photo) cover(assets.photo, 0, y, 1080, altoFoto, true);
      y += altoFoto + 38;
    }

    // Antetítulo opcional
    if (lamina.antetitulo.trim()) {
      const tamAnte = historia ? 28 : 26;
      ctx.save();
      font(tamAnte, fuentes.text, '700', false);
      ctx.letterSpacing = '4px';
      ctx.fillStyle = roles.acento;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const medAnte = dividirLineas(ctx, lamina.antetitulo.trim().toLocaleUpperCase('es'), 920);
      if (medAnte.filas.length > 2 || medAnte.excedePalabra) {
        avisos.push({ field: 'eyebrow', message: 'El antetítulo es demasiado largo. Resúmelo en una o dos líneas.' });
      }
      medAnte.filas.slice(0, 2).forEach((fila, i) => {
        textoConCaja(ctx, 'editorial-antetitulo', fila, 80, y + i * tamAnte * 1.3);
      });
      y += Math.min(medAnte.filas.length, 2) * tamAnte * 1.3 + 18;
      ctx.restore();
    }

    // Titular Cinzel
    const maxFilasTit = lamina.tipo === 'cierre' ? 4 : 3;
    const tamTitInicial = lamina.tipo === 'foto-relato' ? (historia ? 72 : 64) : (historia ? 78 : 72);
    const minTit = 38;
    let titulo = medirIdentidad(ctx, {
      campo: 'editorial-titulo',
      valor: lamina.titulo.toLocaleUpperCase('es'),
      familia: fuentes.display,
      tamano: tamTitInicial,
      minimo: minTit,
      color: roles.titulo,
    }, 920);
    for (let red = 1; red <= tamTitInicial - minTit && (titulo.excede || titulo.filas.length > maxFilasTit); red++) {
      titulo = medirIdentidad(ctx, titulo.texto, 920, red);
    }
    if (titulo.excede || titulo.filas.length > maxFilasTit) {
      avisos.push({ field: 'title', message: `El titular no cabe en ${maxFilasTit} líneas al mínimo de ${minTit} px. Acórtalo.` });
    } else if (lamina.titulo.trim()) {
      pintarIdentidad(ctx, titulo, 80, y, 920);
      y += titulo.alto + 26;
    }

    // Divisor oro con rombo a la izquierda (centro x=140, fiel a 02–05)
    divisorIdentidad(ctx, p, y, 140);
    y += 32;

    if (lamina.tipo === 'cronologia') {
      const hitosValidos = lamina.hitos.filter(h => h.etiqueta.trim() || h.descripcion.trim());
      if (!hitosValidos.length) {
        avisos.push({ field: 'rows', message: 'Añade al menos un hito en la cronología.' });
      } else {
        const disponible = contentEnd - y;
        const anchoEtiq = 260;
        const xDesc = 365;
        const anchoDesc = 1000 - xDesc;

        const medirHitos = (tamEtiq: number, tamDesc: number, hueco: number) => {
          let excedePalabra = false;
          const medidos = hitosValidos.map(hito => {
            font(tamEtiq, fuentes.editorial, '700', false);
            const etiq = dividirLineas(ctx, hito.etiqueta, anchoEtiq);
            font(tamDesc, fuentes.text, '400', true);
            const desc = dividirLineas(ctx, hito.descripcion, anchoDesc);
            if (etiq.excedePalabra || desc.excedePalabra) excedePalabra = true;
            const altoE = etiq.filas.length * tamEtiq * 1.18;
            const altoD = desc.filas.length * tamDesc * 1.38;
            return { hito, etiq: etiq.filas, desc: desc.filas, alto: Math.max(altoE, altoD, tamDesc * 1.38) };
          });
          const total = medidos.reduce((acc, m) => acc + m.alto, 0) + Math.max(0, medidos.length - 1) * hueco;
          return { medidos, total, tamEtiq, tamDesc, hueco, excedePalabra };
        };

        let tamE = historia ? 46 : 42;
        let tamD = historia ? 38 : 34;
        let hueco = historia ? 56 : 44;
        let plano = medirHitos(tamE, tamD, hueco);
        while (plano.total > disponible && hueco > 20) {
          hueco -= 4;
          plano = medirHitos(tamE, tamD, hueco);
        }
        while ((plano.total > disponible || plano.excedePalabra) && tamD > 26) {
          tamD -= 2;
          tamE = Math.max(28, Math.round(tamD * 42 / 34));
          plano = medirHitos(tamE, tamD, hueco);
        }

        if (plano.total > disponible || plano.excedePalabra) {
          avisos.push({ field: 'rows', message: 'Los hitos de la cronología no caben en la lámina al tamaño mínimo. Acorta textos o repártelos en otra lámina.' });
        } else {
          // Repartir aire extra con moderación para conservar estética limpia sin dispersar
          const sobrante = disponible - plano.total;
          const huecos = Math.max(0, plano.medidos.length - 1);
          const extraHueco = huecos ? Math.min(historia ? 44 : 32, sobrante / (huecos + 1)) : 0;
          let cursorY = y + Math.min(20, sobrante * 0.12);

          ctx.save();
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.letterSpacing = '0px';
          for (const item of plano.medidos) {
            font(plano.tamEtiq, fuentes.editorial, '700', false);
            ctx.fillStyle = claro ? roles.titulo : roles.acento;
            item.etiq.forEach((fila, i) => {
              textoConCaja(ctx, `editorial-hito-${item.hito.id}-etiqueta`, fila, 80, cursorY + i * plano.tamEtiq * 1.18);
            });
            font(plano.tamDesc, fuentes.text, '400', true);
            ctx.fillStyle = roles.texto;
            item.desc.forEach((fila, i) => {
              textoConCaja(ctx, `editorial-hito-${item.hito.id}-descripcion`, fila, xDesc, cursorY + i * plano.tamDesc * 1.38);
            });
            cursorY += item.alto + plano.hueco + extraHueco;
          }
          ctx.restore();
        }
      }
    } else if (lamina.tipo === 'foto-relato' || lamina.tipo === 'cierre') {
      const tieneCta = lamina.tipo === 'cierre' && !!lamina.cta.trim();
      const reservaCta = tieneCta ? 104 : 0;
      const disponible = contentEnd - y - reservaCta;

      if (lamina.cuerpo.trim()) {
        let tam = lamina.tipo === 'cierre' ? (historia ? 40 : 37) : (historia ? 38 : 36);
        const minCuerpo = 28;
        const leading = 1.46;
        let medido: { filas: string[]; excedePalabra: boolean };
        for (;;) {
          font(tam, fuentes.text, '400', false);
          medido = dividirLineas(ctx, lamina.cuerpo, 920);
          if ((medido.filas.length * tam * leading <= disponible && !medido.excedePalabra) || tam <= minCuerpo) break;
          tam -= 2;
        }
        if (medido.filas.length * tam * leading > disponible || medido.excedePalabra) {
          avisos.push({ field: 'body', message: 'El texto editorial no cabe en la zona segura al tamaño mínimo. Acórtalo o divídelo en otra lámina.' });
        } else {
          ctx.save();
          font(tam, fuentes.text, '400', false);
          ctx.fillStyle = roles.texto;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.letterSpacing = '0px';
          medido.filas.forEach((fila, i) => {
            if (fila) textoConCaja(ctx, 'editorial-cuerpo', fila, 80, y + i * tam * leading);
          });
          ctx.restore();
        }
      }

      if (tieneCta) {
        const buttonY = contentEnd - 80;
        ctx.fillStyle = roles.banda;
        rectanguloNitido(ctx, 80, buttonY, 920, 72);
        let tamCta = 28;
        for (;;) {
          font(tamCta, fuentes.text, '700', false);
          if (ctx.measureText(lamina.cta.trim()).width <= 872 || tamCta <= 20) break;
          tamCta -= 2;
        }
        if (ctx.measureText(lamina.cta.trim()).width > 872) {
          avisos.push({ field: 'cta', message: 'La llamada o dirección web es demasiado larga para la franja inferior.' });
        } else {
          ctx.save();
          font(tamCta, fuentes.text, '700', false);
          ctx.fillStyle = roles.texto;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.letterSpacing = '0px';
          const m = ctx.measureText(lamina.cta.trim());
          const baseline = buttonY + 36 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
          textoConCaja(ctx, 'editorial-cta', lamina.cta.trim(), 540, baseline);
          ctx.restore();
        }
      }
    }
  }

  // 3. Remates superior e inferior
  remateSuperior(ctx, p, tema);
  remateInferior(ctx, p, tema, alto, historia && lamina.tipo !== 'portada');

  // 4. Firma institucional común + paginación NN | TT + crédito opcional
  ctx.fillStyle = p.gold;
  rectanguloNitido(ctx, 80, footerLineY, 920, 1);

  const wEscudo = 112 * assets.crest.naturalWidth / assets.crest.naturalHeight;
  dibujarRecurso(ctx, assets.crest, 126 - wEscudo / 2, footerY, wEscudo, 112);
  ctx.fillStyle = p.gold;
  rectanguloNitido(ctx, 198, footerY + 8, 1, 96);

  ctx.save();
  font(35, fuentes.editorial, '400', true);
  ctx.fillStyle = heading;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.letterSpacing = '0px';
  ['Sagrada', 'Cena', 'Sevilla'].forEach((linea, i) => {
    pintarTexto(ctx, linea, 225, footerY + i * 35 * 1.05);
  });
  ctx.restore();

  // Sede canónica: la misma denominación se usa para dibujar y reservar el crédito.
  const creditoTexto = laminaUsaFoto(lamina.tipo) && assets.photo && lamina.credito.trim() ? `Foto: ${lamina.credito.trim()}` : '';
  const sedeTexto = sedeParaFirma(ctx, fuentes.text, creditoTexto, segura.right - sede.x, sede.tamano);
  ctx.save();
  font(sede.tamano, fuentes.text, '400', false);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = lamina.tipo === 'portada' ? roles.texto : roles.secundario;
  const medSede = ctx.measureText(sedeTexto);
  pintarTexto(ctx, sedeTexto, sede.x, footerLineY + sede.desplazamientoY + medSede.actualBoundingBoxAscent);
  ctx.restore();

  // Paginación NN | TT
  ctx.save();
  font(26, fuentes.text, '400', false);
  ctx.fillStyle = heading;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '0px';
  const medNum = ctx.measureText(paginacion);
  const baselineNum = footerY + 56 + (medNum.actualBoundingBoxAscent - medNum.actualBoundingBoxDescent) / 2;
  pintarTexto(ctx, paginacion, segura.right - medNum.actualBoundingBoxRight, baselineNum);
  ctx.restore();

  // Crédito fotográfico opcional (en portada y foto-relato cuando hay foto)
  if (creditoTexto) {
    ctx.save();
    font(sede.tamano, fuentes.text, '400', false);
    ctx.letterSpacing = '0px';
    const anchoSede = ctx.measureText(sedeTexto).width;
    const anchoCredito = segura.right - (sede.x + anchoSede + 24);
    let tamCredito = 20;
    for (;;) {
      font(tamCredito, fuentes.text, '400', false);
      if (ctx.measureText(creditoTexto).width <= anchoCredito || tamCredito <= 16) break;
      tamCredito--;
    }
    const cabe = ctx.measureText(creditoTexto).width <= anchoCredito && !/[\r\n]/.test(creditoTexto);
    if (!cabe) {
      avisos.push({ field: 'credit', message: 'El crédito fotográfico no cabe junto a la sede canónica al tamaño mínimo. Acórtalo antes de descargar.' });
    } else {
      ctx.fillStyle = lamina.tipo === 'portada' ? roles.texto : roles.secundario;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      textoConCaja(ctx, 'editorial-credito', creditoTexto, segura.right, creditoY);
    }
    ctx.restore();
  }

  return resultadoDibujo(ctx, avisos);
}
