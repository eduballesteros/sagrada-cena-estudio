import { alturaLogica } from './escala-lienzo';
import { dibujarImagenNitida, dibujarRecurso, rectanguloNitido, registrarResolucion } from './remuestreo';
import { imagenFiltrada } from './filtros';
import { tipoFondo } from './fondos';
import { parametrosVelo } from './velos';
import { resultadoDibujo, textoConCaja } from './cajas';
import { dibujarFoto } from './encuadre';
import { SEDE_CANONICA, type Problem, type TramoAgendaCulto } from './model';
import type { Assets, Composition, Fonts, Palette } from './render';

/** Muestra exclusiva de galería y auditoría; nunca inicializa el formulario. */
export const muestraAgendaCulto = {
  details: 'Martes 8', eyebrow: 'de diciembre', title: 'Devoto besamanos a Nuestra Señora de la Encarnación', reference: SEDE_CANONICA,
};
export const tramosMuestraAgenda: TramoAgendaCulto[] = [
  { id: '1', hora: '10:30–14:30', descripcion: 'Besamanos', nota: '' },
  { id: '2', hora: '12:00', descripcion: 'Eucaristía, oficiada por nuestro párroco D. Francisco Blanc Castán', nota: '(cantado por el coro de Campanilleros de la Hermandad)' },
  { id: '3', hora: '16:00–16:30', descripcion: 'Oración ante Nuestra Señora', nota: '' },
  { id: '4', hora: '16:30–20:30', descripcion: 'Besamanos', nota: '' },
  { id: '5', hora: '20:30', descripcion: 'Santa Misa', nota: '' },
];

export function fechaAgendaCulto(valor: string) {
  if (!valor) return { details: '', eyebrow: '' };
  const [ano, mes, dia] = valor.split('-').map(Number), fecha = new Date(ano, mes - 1, dia, 12);
  const semana = fecha.toLocaleDateString('es-ES', { weekday: 'long' });
  return { details: semana.charAt(0).toUpperCase() + semana.slice(1) + ' ' + dia, eyebrow: 'de ' + fecha.toLocaleDateString('es-ES', { month: 'long' }) };
}

/** Equilibra párrafos cortos sin alterar los saltos manuales. */
function lineas(ctx: CanvasRenderingContext2D, valor: string, ancho: number): string[] {
  return valor.trim().split('\n').filter(Boolean).flatMap(parrafo => {
    const palabras = parrafo.trim().split(/\s+/), filas: string[] = [];
    let fila = '';
    for (const palabra of palabras) {
      const prueba = [fila, palabra].filter(Boolean).join(' ');
      if (fila && ctx.measureText(prueba).width > ancho) { filas.push(fila); fila = palabra; } else fila = prueba;
    }
    if (fila) filas.push(fila);
    if (filas.length < 2 || filas.length > 3) return filas;
    const objetivo = filas.length;
    let mejor = filas, diferencia = Infinity;
    const evaluar = (partes: string[]) => {
      const medidas = partes.map(p => ctx.measureText(p).width);
      const dispersion = Math.max(...medidas) - Math.min(...medidas);
      if (Math.max(...medidas) <= ancho && dispersion < diferencia) { mejor = partes; diferencia = dispersion; }
    };
    for (let i = 1; i < palabras.length; i++) {
      if (objetivo === 2) evaluar([palabras.slice(0, i).join(' '), palabras.slice(i).join(' ')]);
      else for (let j = i + 1; j < palabras.length; j++) evaluar([palabras.slice(0, i).join(' '), palabras.slice(i, j).join(' '), palabras.slice(j).join(' ')]);
    }
    return mejor;
  });
}

/** Composición partida independiente: el pie se reserva antes de medir cualquier texto. */
export function dibujarAgendaCulto(ctx: CanvasRenderingContext2D, c: Composition, a: Assets, p: Palette, f: Fonts) {
  const oscuro = c.tema === 'oscuro', historia = c.format === '9-16', alto = alturaLogica(ctx);
  const x = 610, ancho = 428, inicio = historia ? 250 : 52, fin = historia ? 1776 : 1298;
  const tinta = oscuro ? p['on-dark'] : p.ink, acento = oscuro ? p['gold-light'] : p.burgundy;
  const secundario = oscuro ? p['on-dark-muted'] : p.muted, filete = oscuro ? p['line-on-dark'] : p['line-strong'];
  const avisos: Problem[] = [], tramos = c.agendaCulto!.tramos;
  ctx.save(); ctx.fillStyle = p.chapel; rectanguloNitido(ctx, 0, 0, 568, alto);
  if (a.photo) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 568, alto); ctx.clip(); dibujarFoto(ctx, a.photo, c, 0, 0, 568, alto); ctx.restore(); }
  ctx.fillStyle = oscuro ? p['burgundy-deep'] : p.paper; rectanguloNitido(ctx, 568, 0, 512, alto);
  const tipoPatrimonio = tipoFondo(a.texture.src);
  if (c.fondoLiso === false && (oscuro || tipoPatrimonio !== 'foto-oscura')) {
    const parametros = parametrosVelo(c.nivelVelo);
    const fuente = tipoPatrimonio === 'textura' ? a.texture : imagenFiltrada(ctx, a.texture);
    const escala = Math.max(512 / a.texture.naturalWidth, alto / a.texture.naturalHeight);
    registrarResolucion(ctx, a.texture, escala, 'fondo de agenda de cultos');
    const sw = 512 / escala, sh = alto / escala;
    const sx = (a.texture.naturalWidth - sw) * 0.5, sy = (a.texture.naturalHeight - sh) * 0.5;
    ctx.save(); ctx.beginPath(); ctx.rect(568, 0, 512, alto); ctx.clip();
    ctx.globalAlpha = parametros.imagenPatrimonial;
    dibujarImagenNitida(ctx, fuente, sx, sy, sw, sh, 568, 0, 512, alto);
    const velo = ctx.createLinearGradient(0, 0, 0, alto);
    velo.addColorStop(0, oscuro ? p['burgundy-band'] : p.paper);
    velo.addColorStop(1, oscuro ? p['burgundy-deep'] : p.paper);
    const minimo = !oscuro ? .90 : tipoPatrimonio === 'foto-clara' ? .78 : parametros.veloPatrimonial;
    ctx.globalAlpha = Math.max(parametros.veloPatrimonial, minimo);
    ctx.fillStyle = velo; rectanguloNitido(ctx, 568, 0, 512, alto);
    ctx.restore();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = '0px';
  function medir(valor: string, tamano: number, cursiva = false, campo = '', color = tinta, w = ancho) {
    const fuente = `${cursiva ? 'italic ' : ''}400 ${tamano}px ${f.editorial}`;
    ctx.font = fuente;
    const filas = lineas(ctx, valor, w), paso = tamano * 1.12;
    const ultima = filas.length ? ctx.measureText(filas[filas.length - 1]) : null;
    const altoTinta = ultima ? (filas.length - 1) * paso + ultima.actualBoundingBoxAscent + ultima.actualBoundingBoxDescent : 0;
    return { filas, fuente, paso, alto: filas.length * paso, altoTinta, campo, color, excede: filas.some(l => ctx.measureText(l).width > w) };
  }
  function pintar(b: ReturnType<typeof medir>, y: number, izquierda = x) {
    ctx.font = b.fuente; ctx.fillStyle = b.color;
    b.filas.forEach((fila, i) => { const m = ctx.measureText(fila); textoConCaja(ctx, b.campo || undefined, fila, izquierda, y + i * b.paso + m.actualBoundingBoxAscent); });
  }
  const pieY = fin - (historia ? 124 : 118);
  const sede = medir(c.text.reference, 26, false, 'reference', secundario, ancho - 82);
  const credito = medir(c.credit.trim() ? `Fotografía: ${c.credit.trim()}` : '', 24, true, 'credit', secundario, ancho - 82);
  const altoTextoPie = sede.alto + credito.alto + (credito.alto ? 6 : 0);
  const escudoH = historia ? 78 : 72, escudoW = escudoH * a.crest.naturalWidth / a.crest.naturalHeight;
  const altoPie = Math.max(escudoH, altoTextoPie);
  if (altoPie > fin - pieY - 16 || sede.excede || credito.excede) avisos.push({ field: credito.alto > 50 || credito.excede ? 'credit' : 'reference', message: 'La sede o el crédito no caben en el pie compacto. Acorta el texto antes de descargar.' });
  ctx.fillStyle = filete; rectanguloNitido(ctx, x, pieY, ancho, 1.5);
  dibujarRecurso(ctx, a.crest, x, pieY + 16 + (avisos.length ? 0 : (altoPie - escudoH) / 2), escudoW, escudoH);
  const textoPieY = pieY + 16 + (altoPie - altoTextoPie) / 2;
  if (!avisos.length) { pintar(sede, textoPieY, x + 82); pintar(credito, textoPieY + sede.alto + 6, x + 82); }
  // Incluso una edición manual excesiva queda fuera del pie reservado.
  ctx.save(); ctx.beginPath(); ctx.rect(x, inicio, ancho, pieY - 24 - inicio); ctx.clip();
  const cabecera = medir('Hermandad Sacramental\nde la Sagrada Cena', 30, true, '', acento);
  pintar(cabecera, inicio);
  const fechaY = inicio + cabecera.alto + 32;
  const fecha = medir(c.text.details, 62, false, 'details'), mes = medir(c.text.eyebrow, 44, true, 'eyebrow', acento);
  if (fecha.filas.length > 1 || mes.filas.length > 1 || fecha.excede || mes.excede) avisos.push({ field: 'details', message: 'La fecha debe caber en sus dos líneas. Acorta la edición manual.' });
  pintar(fecha, fechaY); pintar(mes, fechaY + fecha.alto + 2);
  let titulo = medir(c.text.title, 38, false, 'title');
  for (let tamano = 37; tamano >= 30 && (titulo.filas.length > 3 || titulo.excede); tamano--) titulo = medir(c.text.title, tamano, false, 'title');
  if (titulo.filas.length > 3 || titulo.excede) avisos.push({ field: 'title', message: 'El subtítulo del culto no cabe en tres líneas. Acórtalo antes de descargar.' });
  const tituloY = fechaY + fecha.alto + mes.alto + 28;
  const listaY = tituloY + titulo.alto + (titulo.alto ? 26 : 0) + 22;
  if (listaY > pieY - 32) avisos.push({ field: 'title', message: 'La cabecera invade el espacio de horarios. Acorta los textos.' });
  if (listaY <= pieY - 32) { pintar(titulo, tituloY); ctx.fillStyle = filete; rectanguloNitido(ctx, x, listaY - 22, ancho, 1.5); }
  function plano(tamano: number) {
    const hueco = Math.max(12, tamano - 14);
    const huecoHora = historia ? 8 : 6;
    const bloques = tramos.map(t => [medir(t.hora, tamano + 4, false, `programa-agenda-${t.id}-hora`, acento), medir(t.descripcion, tamano, false, `programa-agenda-${t.id}-descripcion`), medir(t.nota, tamano - 1, true, `programa-agenda-${t.id}-nota`, secundario)]);
    return { bloques, hueco, huecoHora, alto: bloques.reduce((total, b) => total + b[0].altoTinta + huecoHora + b[1].alto + b[2].alto, 0) + Math.max(0, bloques.length - 1) * hueco };
  }
  let lista = plano(historia ? 38 : 34);
  for (let tamano = (historia ? 38 : 34) - 1; tamano >= 26 && (lista.alto > pieY - 24 - listaY || lista.bloques.flat().some(b => b.excede)); tamano--) lista = plano(tamano);
  if (lista.alto > pieY - 24 - listaY || lista.bloques.flat().some(b => b.excede)) avisos.push({ field: 'rows', message: 'Los horarios no caben al tamaño mínimo. Acorta o divide la jornada antes de descargar; el pie permanece protegido.' });
  else {
    const sobrante = (pieY - 24 - listaY) - lista.alto;
    const huecos = Math.max(0, lista.bloques.length - 1);
    const extraHueco = huecos ? Math.min((historia ? 48 : 36) - lista.hueco, sobrante / huecos) : 0;
    const sobranteRestante = sobrante - extraHueco * huecos;
    let y = listaY + Math.min(40, Math.round(sobranteRestante * 0.35));
    for (const bloque of lista.bloques) {
      for (const [i, b] of bloque.entries()) { pintar(b, y); y += i === 0 ? b.altoTinta + lista.huecoHora : b.alto; }
      y += lista.hueco + extraHueco;
    }
  }
  tramos.forEach((t, i) => { if (!t.hora.trim() || !t.descripcion.trim()) avisos.push({ field: 'rows', row: i + 1, message: `Tramo ${i + 1}: completa la hora y la descripción.` }); });
  if (!tramos.length) avisos.push({ field: 'rows', message: 'Añade al menos un tramo horario.' });
  if (!c.text.details.trim() || !c.text.eyebrow.trim()) avisos.push({ field: 'details', message: 'Completa las dos líneas de fecha.' });
  ctx.restore(); ctx.restore();
  return resultadoDibujo(ctx, avisos);
}
