import { dibujarRecurso, rectanguloNitido } from './remuestreo';
import { dibujarFoto, registrarFoto } from './encuadre';
import { nombreDescarga } from './model';
import type { ImagenTrabajo } from './imagenes-locales';
import { iniciarCajas, resultadoDibujo, type ResultadoDibujo } from './cajas';
import { textoConCaja } from './cajas';
import { medirIdentidad, pintarIdentidad, resolverTema, remateSuperior, microcabecera, divisorIdentidad, type TextoIdentidad } from './identidad';
import { safeArea, type Format, type Problem } from './model';
import { fechaConvocatoria } from './modelos';
import type { Assets, Composition, Fonts, Palette } from './render';

export type PrecioEvento = { id: string; grupo: string; con: string; sin: string };
export type Evento = {
  modalidad: 'inscripcion' | 'entrada'; lema: string; hora: string; precio: string; venta: string; etiquetaPrecio?: string; etiquetaVenta?: string;
  antetitulo: string; titulo: string; fecha: string; fechaTexto: string; lugar: string;
  precios: PrecioEvento[]; salida: string; vuelta: string; pago: string;
  limite: string; limiteTexto: string; nota: string; estado: string; sello: string; carrusel: boolean;
  /** «entera» muestra la imagen completa sin recortar; «papel» la funde con el papel crema (solo tema claro). */
  modoImagen: 'encuadre' | 'entera'; papel: boolean;
};
export const limiteEvento = (fecha: string) => fecha ? 'Hasta el ' + fechaConvocatoria(fecha).toLocaleLowerCase('es') : '';
export function eventoInicial(fecha = ''): Evento {
  return { modalidad: 'inscripcion', lema: '', hora: '', precio: '', venta: '', etiquetaPrecio: '', etiquetaVenta: '', antetitulo: '', titulo: '', fecha, fechaTexto: fechaConvocatoria(fecha), lugar: '',
    precios: [{ id: 'grupo-1', grupo: 'Hermanos', con: '', sin: '' }], salida: '', vuelta: '', pago: '',
    limite: '', limiteTexto: '', nota: '', estado: '', sello: '', carrusel: false, modoImagen: 'encuadre', papel: false };
}
function textoConEtiqueta(valor: string, etiqueta: string | undefined, defecto: string): string {
  if (!valor.trim()) return '';
  const prefijo = (etiqueta ?? '').trim();
  if (prefijo === '-') return valor;
  return `${prefijo || defecto} · ${valor}`;
}
export function nombreEvento(evento: Evento, formato: Format, pagina: number) {
  return nombreDescarga('evento-inscripcion', formato, evento.fecha, evento.carrusel ? pagina === 0 ? '01-evento' : '02-inscripcion' : '');
}

/** Dibuja la imagen del evento en su caja: encuadrada (rellena y recorta) o entera (sin recortar, centrada).
 *  Sobre papel claro, «papel» multiplica la imagen para que el blanco de un dibujo o grabado tome el tono crema. */
function pintarImagenEvento(ctx: CanvasRenderingContext2D, foto: ImagenTrabajo, pieza: Composition, x: number, y: number, ancho: number, alto: number) {
  const e = pieza.evento!;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, ancho, alto); ctx.clip();
  if (e.papel && (pieza.tema ?? 'claro') === 'claro') ctx.globalCompositeOperation = 'multiply';
  if (e.modoImagen === 'entera') {
    const escala = Math.min(ancho / foto.naturalWidth, alto / foto.naturalHeight);
    const w = foto.naturalWidth * escala, h = foto.naturalHeight * escala;
    dibujarRecurso(ctx, foto, x + (ancho - w) / 2, y + (alto - h) / 2, w, h, 'fotografía');
    const cubre = Math.max(ancho / foto.naturalWidth, alto / foto.naturalHeight);
    registrarFoto(ctx, x, y, ancho, alto, foto.naturalWidth * cubre, foto.naturalHeight * cubre);
  } else dibujarFoto(ctx, foto, pieza, x, y, ancho, alto);
  ctx.restore();
}

/** Composición guiada clara; el motor común conserva la firma y la paginación. */
function componerEvento(ctx: CanvasRenderingContext2D, pieza: Composition, recursos: Assets, tokens: Palette, fuentes: Fonts, fin: number): Problem[] {
  const tema = pieza.tema ?? 'claro', roles = resolverTema(tokens, tema);
  const paleta = { ...tokens, ink: roles.texto, burgundy: roles.acento, wash: roles.banda, white: roles.textoSello, 'burgundy-band': roles.sello };
  if (pieza.tema && pieza.evento?.modalidad === 'entrada') return conciertoConIdentidad(ctx, pieza, recursos, paleta, fuentes, fin);
  const e = pieza.evento!;
  const historia = pieza.format === '9-16';
  const entrada = e.modalidad === 'entrada';
  const segura = safeArea(pieza.format);
  const portada = !e.carrusel || !pieza.paginaEvento;
  const inscripcion = !e.carrusel || !!pieza.paginaEvento;
  const foto = portada && recursos.photo;
  remateSuperior(ctx, tokens, tema);
  microcabecera(ctx, tokens, fuentes, tema, segura.top);
  const inicioFoto = segura.top + 60;
  let altoFoto = foto ? entrada ? historia ? 520 : 430 : historia ? 288 : 230 : 0;
  const finDatos = e.estado && e.sello.trim() ? fin - 92 : fin;
  type Celda = { campo?: string; filas: string[]; x: number; ancho: number; tamano: number; familia: string; peso: string; color: string };
  type Bloque = { celdas: Celda[]; alto: number; fondo?: boolean; filete?: boolean; divisor?: boolean };
  function componer(reduccion: number) {
    const bloques: Bloque[] = [];
    let excede = false;
    function celda(valor: string, x: number, ancho: number, tamano: number, familia = fuentes.text, peso = '400', color = paleta.ink, campo?: string): Celda {
      ctx.font = `${peso} ${tamano}px ${familia}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      const filas = valor.trim() ? valor.trim().split('\n').flatMap(parrafo => {
        const resultado: string[] = []; let fila = '';
        for (const palabra of parrafo.trim().split(/\s+/)) {
          if (!palabra) continue;
          const medida = ctx.measureText(palabra);
          if (Math.max(medida.width, medida.actualBoundingBoxLeft + medida.actualBoundingBoxRight) > ancho - 8) excede = true;
          const siguiente = fila ? fila + ' ' + palabra : palabra;
          if (fila && ctx.measureText(siguiente).width > ancho - 8) { resultado.push(fila); fila = palabra; } else fila = siguiente;
        }
        if (fila) resultado.push(fila);
        return resultado;
      }) : [];
      return { campo, filas, x, ancho, tamano, familia, peso, color };
    }
    const cuerpo = Math.max(historia ? 32 : 28, (historia ? 40 : 34) - reduccion);
    const margenDivisor = historia ? 36 : 28;
    const hueco = Math.max(historia ? 14 : 10, (historia ? 24 : 18) - reduccion);
    function bloque(campo: string, valor: string, tamano = cuerpo, familia = fuentes.text, peso = '400', color = paleta.ink) {
      if (!valor.trim()) return;
      const item = celda(valor, 84, 912, tamano, familia, peso, color, 'evento-' + campo);
      bloques.push({ celdas: [item], alto: item.filas.length * tamano * 1.18 + hueco });
    }
    if (portada) bloque('antetitulo', e.antetitulo, cuerpo, fuentes.text, '700', paleta.burgundy);
    bloque('titulo', e.titulo.toLocaleUpperCase('es'), Math.max(historia ? 44 : 40, (historia ? portada ? 72 : 58 : portada ? 58 : 46) - reduccion), fuentes.display, '400', paleta.burgundy);
    if (bloques.length) { const ultimo = bloques[bloques.length - 1]; ultimo.divisor = true; ultimo.alto += margenDivisor; }
    if (portada) {
      if (entrada) bloque('lema', e.lema, cuerpo + 4, fuentes.editorial, 'italic 400', paleta.ink);
      bloque('fechaTexto', e.fechaTexto, cuerpo, fuentes.text, '700', paleta.burgundy);
      if (entrada) bloque('hora', e.hora, cuerpo, fuentes.text, '700', paleta.burgundy);
      bloque('lugar', e.lugar);
      if (entrada && e.precio.trim()) bloque('precio', textoConEtiqueta(e.precio, e.etiquetaPrecio, 'Entrada'), cuerpo, fuentes.text, '700', paleta.burgundy);
      const filas = e.precios.filter(fila => fila.grupo.trim() || fila.con.trim() || fila.sin.trim());
      const con = filas.some(fila => fila.con.trim()), sin = filas.some(fila => fila.sin.trim());
      if (!entrada && filas.length) {
        const columnas = [{ clave: 'grupo' as const, etiqueta: 'Grupo', x: 84, ancho: con && sin ? 404 : 564 },
          ...(con ? [{ clave: 'con' as const, etiqueta: 'Con autobús', x: sin ? 500 : 660, ancho: sin ? 240 : 336 }] : []),
          ...(sin ? [{ clave: 'sin' as const, etiqueta: 'Sin autobús', x: con ? 756 : 660, ancho: con ? 240 : 336 }] : [])];
        const tabla = (fila: PrecioEvento | null, indice: number) => {
          const celdas = columnas.map(col => celda(fila ? fila[col.clave] : col.etiqueta, col.x, col.ancho, cuerpo, fuentes.text, fila ? '400' : '700', undefined, fila ? `evento-${fila.id}-${col.clave}` : undefined));
          bloques.push({ celdas, alto: Math.max(...celdas.map(item => item.filas.length), 1) * cuerpo * 1.18 + 20, fondo: indice % 2 === 0, filete: true });
        };
        tabla(null, 0); filas.forEach((fila, i) => tabla(fila, i + 1));
      }
    }
    if (inscripcion) {
      if (entrada && e.venta.trim()) bloque('venta', textoConEtiqueta(e.venta, e.etiquetaVenta, 'Venta de entradas'));
      if (!entrada && e.salida.trim()) bloque('salida', 'Salida · ' + e.salida);
      if (!entrada && e.vuelta.trim()) bloque('vuelta', 'Vuelta · ' + e.vuelta);
      if (!entrada && e.pago.trim()) bloque('pago', 'Pago · ' + e.pago);
      bloque('limiteTexto', e.limiteTexto, cuerpo, fuentes.text, '700', paleta.burgundy);
      bloque('nota', e.nota);
    }
    return { bloques, excede, alto: bloques.reduce((total, item) => total + item.alto, 0) };
  }
  // Sin recortar, la franja crece con el aire sobrante para que una ilustración vertical no quede diminuta.
  if (foto && e.modoImagen === 'entera') {
    const libre = finDatos - (inicioFoto + altoFoto + 18) - componer(0).alto - 80;
    if (libre > 0) altoFoto = Math.min(historia ? 640 : 460, altoFoto + libre);
  }
  if (foto) pintarImagenEvento(ctx, foto, pieza, 0, inicioFoto, 1080, altoFoto);
  // El sello activo conserva su reserva; sin sello el contenido aprovecha el aire.
  const inicio = inicioFoto + altoFoto + (foto ? 18 : 0);
  let reduccion = 0, plano = componer(0);
  while (reduccion < (historia ? 28 : 18) && (plano.excede || plano.alto > finDatos - inicio)) plano = componer(++reduccion);
  const avisos: Problem[] = [];
  if (plano.excede || plano.alto > finDatos - inicio) avisos.push({ field: 'body', message: e.carrusel ? 'Esta lámina no cabe al tamaño mínimo. Acorta los datos antes de descargar.' : 'El evento no cabe en una lámina al tamaño mínimo. Activa Carrusel de dos láminas o acorta los datos. Descarga bloqueada.' });
  else {
    // Reparte el aire entre todos los bloques, respetando la reserva del sello activo.
    const aire = Math.max(0, finDatos - inicio - plano.alto) / (plano.bloques.length + 1);
    let y = inicio + aire;
    for (const bloque of plano.bloques) {
      if (bloque.fondo) { ctx.fillStyle = paleta.wash; rectanguloNitido(ctx, 80, y, 920, bloque.alto); }
      for (const celda of bloque.celdas) {
        ctx.font = `${celda.peso} ${celda.tamano}px ${celda.familia}`; ctx.fillStyle = celda.color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        celda.filas.forEach((fila, i) => {
          const medida = ctx.measureText(fila);
          textoConCaja(ctx, celda.campo, fila, celda.x + Math.max(0, medida.actualBoundingBoxLeft), y + (bloque.filete ? 10 : 0) + celda.tamano + i * celda.tamano * 1.18);
        });
      }
      y += bloque.alto;
      // El rombo queda en el centro del margen reservado más el aire: nunca toca la línea siguiente.
      if (bloque.divisor) divisorIdentidad(ctx, tokens, y - (historia ? 36 : 28) / 2 + aire / 2, 140);
      y += aire;
    }
  }
  if (e.estado && e.sello.trim()) {
    const valor = e.sello.trim().toLocaleUpperCase('es');
    let tamano = 36;
    ctx.font = `700 ${tamano}px ${fuentes.text}`;
    while (tamano > 28 && ctx.measureText(valor).width > 860) ctx.font = `700 ${--tamano}px ${fuentes.text}`;
    if (ctx.measureText(valor).width > 860 || /\n/.test(valor)) avisos.push({ field: 'body', message: 'El sello no cabe. Acorta su texto antes de descargar.' });
    else {
      ctx.fillStyle = paleta['burgundy-band']; rectanguloNitido(ctx, 80, fin - 72, 920, 64);
      ctx.strokeStyle = paleta.gold; ctx.lineWidth = 1; ctx.strokeRect(80.5, fin - 71.5, 919, 63);
      ctx.fillStyle = paleta.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textoConCaja(ctx, 'evento-sello', valor, 540, fin - 40);
    }
  }
  return avisos;
}

type FilaHorario = { hora: string; lineasDesc: string[]; ascenso: number; descenso: number };
type BloqueHorario = {
  tipo: 'horario';
  filas: FilaHorario[];
  anchoColHora: number;
  tamano: number;
  familia: string;
  colorHora: string;
  colorDesc: string;
  alto: number;
  excede: boolean;
};

function medirHorario(
  ctx: CanvasRenderingContext2D,
  lineas: string[],
  familia: string,
  tamanoBase: number,
  minimo: number,
  reduccion: number,
  ancho: number,
  colorHora: string,
  colorDesc: string,
): BloqueHorario {
  const tamano = Math.max(minimo, tamanoBase - reduccion);
  const fuenteHora = `700 ${tamano}px ${familia}`;
  const fuenteDesc = `400 ${tamano}px ${familia}`;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '0px';

  let excede = false;
  const parseadas = lineas.map(linea => {
    const idx = linea.indexOf('|');
    if (idx >= 0) return { hora: linea.slice(0, idx).trim(), desc: linea.slice(idx + 1).trim() };
    return { hora: '', desc: linea.trim() };
  });

  let maxHora = 0;
  ctx.font = fuenteHora;
  for (const item of parseadas) {
    if (item.hora) maxHora = Math.max(maxHora, ctx.measureText(item.hora).width);
  }
  const anchoColHora = maxHora > 0 ? Math.ceil(maxHora) + 24 : 0;
  const anchoDesc = ancho - 12 - anchoColHora;
  if (anchoDesc < 160) excede = true;

  const filas: FilaHorario[] = [];
  for (const item of parseadas) {
    ctx.font = fuenteDesc;
    const lineasDesc: string[] = [];
    let actual = '';
    for (const palabra of item.desc.split(/\s+/).filter(Boolean)) {
      const mPalabra = ctx.measureText(palabra);
      if (Math.max(mPalabra.width, mPalabra.actualBoundingBoxLeft + mPalabra.actualBoundingBoxRight) > anchoDesc) excede = true;
      const siguiente = actual ? `${actual} ${palabra}` : palabra;
      if (actual && ctx.measureText(siguiente).width > anchoDesc) {
        lineasDesc.push(actual);
        actual = palabra;
      } else {
        actual = siguiente;
      }
    }
    if (actual) lineasDesc.push(actual);

    let ascenso = 0;
    let descenso = 0;
    if (item.hora) {
      ctx.font = fuenteHora;
      const mh = ctx.measureText(item.hora);
      ascenso = Math.max(ascenso, mh.actualBoundingBoxAscent);
      descenso = Math.max(descenso, mh.actualBoundingBoxDescent);
    }
    ctx.font = fuenteDesc;
    for (const l of lineasDesc) {
      const md = ctx.measureText(l);
      ascenso = Math.max(ascenso, md.actualBoundingBoxAscent);
      descenso = Math.max(descenso, md.actualBoundingBoxDescent);
    }
    if (!ascenso) ascenso = tamano * 0.78;
    if (!descenso) descenso = tamano * 0.22;
    filas.push({ hora: item.hora, lineasDesc, ascenso, descenso });
  }

  const pasoLinea = tamano * 1.24;
  let totalLineas = 0;
  for (const fila of filas) totalLineas += Math.max(1, fila.lineasDesc.length);
  const primero = filas[0];
  const ultimo = filas[filas.length - 1];
  const alto = totalLineas === 0 ? 0 : primero.ascenso + Math.max(0, totalLineas - 1) * pasoLinea + ultimo.descenso;

  ctx.restore();
  return { tipo: 'horario', filas, anchoColHora, tamano, familia, colorHora, colorDesc, alto, excede };
}

function pintarHorario(ctx: CanvasRenderingContext2D, bloque: BloqueHorario, x: number, y: number) {
  if (!bloque.filas.length) return;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '0px';
  const pasoLinea = bloque.tamano * 1.24;
  let indiceLinea = 0;
  const baseInicial = y + bloque.filas[0].ascenso;
  for (const fila of bloque.filas) {
    const basePrimera = baseInicial + indiceLinea * pasoLinea;
    if (fila.hora) {
      ctx.font = `700 ${bloque.tamano}px ${bloque.familia}`;
      ctx.fillStyle = bloque.colorHora;
      textoConCaja(ctx, 'evento-hora', fila.hora, x + 6, basePrimera);
    }
    ctx.font = `400 ${bloque.tamano}px ${bloque.familia}`;
    ctx.fillStyle = bloque.colorDesc;
    const xDesc = fila.hora ? x + 6 + bloque.anchoColHora : x + 6;
    if (fila.lineasDesc.length) {
      fila.lineasDesc.forEach((linea, i) => {
        textoConCaja(ctx, 'evento-hora', linea, xDesc, baseInicial + (indiceLinea + i) * pasoLinea);
      });
      indiceLinea += fila.lineasDesc.length;
    } else {
      indiceLinea += 1;
    }
  }
  ctx.restore();
}

/** Cartel, banda de fecha/lugar y cierre de entrada; reserva para el sello activo. */
function conciertoConIdentidad(ctx: CanvasRenderingContext2D, pieza: Composition, recursos: Assets, paleta: Palette, fuentes: Fonts, fin: number): Problem[] {
  const e = pieza.evento!, tema = pieza.tema!, roles = resolverTema(paleta, tema);
  const historia = pieza.format === '9-16', segura = safeArea(pieza.format);
  const portada = !e.carrusel || !pieza.paginaEvento, venta = !e.carrusel || !!pieza.paginaEvento;
  const foto = portada && recursos.photo;
  const yFoto = historia ? 300 : 124;
  let altoFoto = historia ? 460 : 380;
  remateSuperior(ctx, paleta, tema);
  microcabecera(ctx, paleta, fuentes, tema, segura.top);
  let inicio = foto ? historia ? 792 : 530 : segura.top + 60;
  const finDatos = e.estado && e.sello.trim() ? fin - 92 : fin;
  const horaMultilinea = portada && e.hora.includes('\n');
  const filasHora = horaMultilinea ? e.hora.split('\n').map(l => l.trim()).filter(Boolean) : [];
  const cartel: TextoIdentidad[] = [
    { campo: 'evento-antetitulo', valor: portada ? e.antetitulo.toLocaleUpperCase('es') : '', familia: fuentes.text, tamano: 22, minimo: 22, peso: '700', tracking: 3.96, color: roles.acento },
    { campo: 'evento-titulo', valor: e.titulo.toLocaleUpperCase('es'), familia: fuentes.display, tamano: historia ? 68 : 58, minimo: 40, peso: '600', color: roles.titulo },
    { campo: 'evento-lema', valor: portada ? e.lema : '', familia: fuentes.editorial, tamano: historia ? 40 : 34, minimo: 30, cursiva: true, color: roles.texto },
  ];
  const banda: TextoIdentidad[] = [
    horaMultilinea
      ? { campo: 'evento-fechaTexto', valor: e.fechaTexto.trim(), familia: fuentes.text, tamano: historia ? 38 : 34, minimo: 30, peso: '700', color: roles.acento }
      : { campo: e.fechaTexto.trim() ? 'evento-fechaTexto' : 'evento-hora', campoSecundario: 'evento-hora', valor: portada ? [e.fechaTexto.trim(), e.hora.trim()].filter(Boolean).join(' | ') : '', familia: fuentes.text, tamano: historia ? 38 : 34, minimo: 32, peso: '700', color: roles.acento, separador: tema === 'claro' ? paleta.muted : paleta.gold },
    { campo: 'evento-lugar', valor: portada ? e.lugar : '', familia: fuentes.text, tamano: historia ? 32 : 30, minimo: horaMultilinea ? 26 : 28, color: roles.texto },
  ];
  const cierre: TextoIdentidad[] = [
    { campo: 'evento-precio', valor: portada ? textoConEtiqueta(e.precio, e.etiquetaPrecio, 'Entrada') : '', familia: fuentes.text, tamano: historia ? 34 : 32, minimo: 28, peso: '700', color: roles.acento },
    { campo: 'evento-venta', valor: venta ? textoConEtiqueta(e.venta, e.etiquetaVenta, 'Venta de entradas') : '', familia: fuentes.text, tamano: 30, minimo: 26, color: roles.secundario },
    { campo: 'evento-limiteTexto', valor: venta ? e.limiteTexto : '', familia: fuentes.text, tamano: 30, minimo: 26, peso: '700', color: roles.acento },
    { campo: 'evento-nota', valor: venta ? e.nota : '', familia: fuentes.text, tamano: 28, minimo: 26, color: roles.secundario },
  ];
  function medir(reduccion: number) {
    const grupos = [cartel, banda, cierre].map((grupo, indice) => {
      const bloques: Array<ReturnType<typeof medirIdentidad> | BloqueHorario> = [];
      if (indice === 1 && horaMultilinea) {
        if (banda[0].valor.trim()) bloques.push(medirIdentidad(ctx, banda[0], 864, reduccion));
        if (filasHora.length) bloques.push(medirHorario(ctx, filasHora, fuentes.text, historia ? 30 : 28, 22, reduccion, 864, roles.acento, roles.texto));
        if (banda[1].valor.trim()) bloques.push(medirIdentidad(ctx, banda[1], 864, reduccion));
      } else {
        for (const b of grupo) if (b.valor.trim()) bloques.push(medirIdentidad(ctx, b, indice === 1 ? 864 : 908, reduccion));
      }
      const hueco = indice === 2 ? 24 : 12;
      const alto = bloques.reduce((total, b) => total + b.alto, 0) + Math.max(0, bloques.length - 1) * hueco + (indice === 1 && bloques.length ? 44 : 0);
      return { bloques, alto, hueco, banda: indice === 1 };
    }).filter(g => g.bloques.length);
    return { grupos, alto: grupos.reduce((total, g) => total + g.alto, 0) + Math.max(0, grupos.length - 1) * 20 };
  }
  // Solo la imagen entera aprovecha el aire libre, sin reducir los textos ni invadir el sello.
  if (foto && e.modoImagen === 'entera') {
    const aumento = Math.max(0, Math.min((historia ? 640 : 460) - altoFoto, finDatos - inicio - medir(0).alto - 80));
    altoFoto += aumento; inicio += aumento;
  }
  if (foto) {
    pintarImagenEvento(ctx, foto, pieza, 80, yFoto, 920, altoFoto);
    if (e.modoImagen !== 'entera') {
      ctx.fillStyle = paleta.gold; rectanguloNitido(ctx, 80, yFoto, 920, 2); rectanguloNitido(ctx, 80, yFoto + altoFoto, 920, 2);
      if (tema === 'oscuro') { rectanguloNitido(ctx, 80, yFoto, 1, altoFoto); rectanguloNitido(ctx, 999, yFoto, 1, altoFoto); }
    }
  }
  let reduccion = 0, plano = medir(0);
  const excede = () => plano.alto > finDatos - inicio || plano.grupos.some(g => g.bloques.some(b => b.excede));
  while (reduccion < 40 && excede()) plano = medir(++reduccion);
  const avisos: Problem[] = [];
  if (excede()) avisos.push({ field: 'body', message: 'El concierto no cabe al tamaño mínimo. Acorta los textos o activa el carrusel antes de descargar.' });
  else {
    let y = inicio + (finDatos - inicio - plano.alto) / 2;
    for (const grupo of plano.grupos) {
      if (grupo.banda) {
        ctx.fillStyle = roles.banda; rectanguloNitido(ctx, 80, y, 920, grupo.alto);
        ctx.fillStyle = paleta.gold; rectanguloNitido(ctx, 80, y, 3, grupo.alto); y += 22;
      }
      for (const bloque of grupo.bloques) {
        if ('tipo' in bloque) pintarHorario(ctx, bloque, grupo.banda ? 102 : 80, y);
        else pintarIdentidad(ctx, bloque, grupo.banda ? 102 : 80, y, grupo.banda ? 864 : 908);
        y += bloque.alto + grupo.hueco;
      }
      y += (grupo.banda ? 22 : 0) + 20 - grupo.hueco;
    }
  }
  if (e.estado && e.sello.trim()) {
    const sello: TextoIdentidad = { campo: 'evento-sello', valor: e.sello.toLocaleUpperCase('es'), familia: fuentes.text, tamano: 36, minimo: 28, peso: '700', color: roles.textoSello };
    let reduccionSello = 0, bloque = medirIdentidad(ctx, sello, 860);
    while (reduccionSello < 8 && (bloque.excede || bloque.filas.length > 1)) bloque = medirIdentidad(ctx, sello, 860, ++reduccionSello);
    if (bloque.excede || bloque.filas.length > 1 || /\n/.test(e.sello)) avisos.push({ field: 'body', message: 'El sello no cabe. Acorta su texto antes de descargar.' });
    else {
      ctx.fillStyle = roles.sello; rectanguloNitido(ctx, 80, fin - 72, 920, 64);
      ctx.strokeStyle = paleta.gold; ctx.lineWidth = 1; ctx.strokeRect(80.5, fin - 71.5, 919, 63);
      pintarIdentidad(ctx, bloque, 110, fin - 72 + (64 - bloque.alto) / 2, 860, true);
    }
  }
  return avisos;
}

/** Devuelve también las cajas medidas durante el dibujo de este modelo. */
export function dibujarEvento(...argumentos: Parameters<typeof componerEvento>): ResultadoDibujo {
  iniciarCajas(argumentos[0]);
  return resultadoDibujo(argumentos[0], componerEvento(...argumentos));
}
