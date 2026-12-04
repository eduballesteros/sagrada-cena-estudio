// Copia pública de la guía: un único original Markdown, sin servicios externos.
import { readFile, writeFile } from 'node:fs/promises';
const escapar = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const ruta = s => s.replace('../public/', '/');
function enLinea(s) {
  return escapar(s)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, texto, url) => `<a href="${ruta(url)}"><img src="${ruta(url)}" alt="${texto}" loading="lazy" width="1080" height="1350"></a>`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, texto, url) => `<a href="${ruta(url)}">${texto}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
const lineas = (await readFile('docs/guia-comunicacion.md', 'utf8')).split(/\r?\n/);
const partes = [];
for (let i = 0; i < lineas.length;) {
  const linea = lineas[i];
  if (!linea.trim()) { i++; continue; }
  const titulo = linea.match(/^(#{1,3}) (.*)$/);
  if (titulo) { partes.push(`<h${titulo[1].length}>${enLinea(titulo[2])}</h${titulo[1].length}>`); i++; continue; }
  if (linea.startsWith('|')) {
    const filas = [];
    while (lineas[i]?.startsWith('|')) filas.push(lineas[i++]);
    const celdas = f => f.slice(1, -1).split(/\s\|\s/).map(s => s.trim());
    partes.push('<div class="tabla"><table><thead><tr>' + celdas(filas[0]).map(c => `<th scope="col">${enLinea(c)}</th>`).join('') + '</tr></thead><tbody>' + filas.slice(2).map(f => '<tr>' + celdas(f).map(c => `<td>${enLinea(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
    continue;
  }
  if (/^\d+\. /.test(linea)) {
    const elementos = [];
    while (/^\d+\. /.test(lineas[i] ?? '')) elementos.push(`<li>${enLinea(lineas[i++].replace(/^\d+\. /, ''))}</li>`);
    partes.push('<ol>' + elementos.join('') + '</ol>'); continue;
  }
  if (/^- /.test(linea)) {
    const elementos = [];
    while (/^- /.test(lineas[i] ?? '')) elementos.push(`<li>${enLinea(lineas[i++].replace(/^- /, ''))}</li>`);
    partes.push('<ul>' + elementos.join('') + '</ul>'); continue;
  }
  const parrafo = [];
  while (i < lineas.length && lineas[i].trim()) parrafo.push(lineas[i++]);
  partes.push('<p>' + enLinea(parrafo.join(' ')) + '</p>');
}
await writeFile('public/guia-comunicacion.html', `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Guía rápida · Sagrada Cena</title><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/guia-comunicacion.css"></head><body><header><a href="/">Volver al editor</a><p>COMUNICACIÓN · SAGRADA CENA</p></header><main>${partes.join('\n')}</main></body></html>`);
