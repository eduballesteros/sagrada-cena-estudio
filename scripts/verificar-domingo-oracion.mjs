import { nombreCampo } from './apoyo-verificacion.mjs';
// Descargas reales, zonas seguras, contraste conservador y casos límite con un único Chrome.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'domingo-oracion');
await fs.mkdir(destino, { recursive: true });
const css = await fs.readFile('src/styles/variables.css', 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6})/gi)].map(m => [m[1], m[2].slice(1).match(/../g).map(c => parseInt(c, 16))]));
const mezclar = (a, b, t) => a.map((v, i) => Math.round(v * t + b[i] * (1 - t)));
const lum = canales => canales.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrastes = [];
function contraste(superficie, tinta, fondo) {
  const luces = [lum(tokens[tinta]), lum(fondo)].sort((a, b) => b - a);
  const relacion = (luces[0] + .05) / (luces[1] + .05);
  assert.ok(relacion >= 4.5, `${superficie}/${tinta}: ${relacion}`);
  contrastes.push({ superficie, tinta, relacion });
}
for (const tinta of ['burgundy', 'ink']) contraste('Claro', tinta, tokens.paper);
for (const fondo of ['burgundy-deep', 'burgundy-darker']) for (const tinta of ['white', 'gold-light', 'on-dark']) contraste(fondo, tinta, tokens[fondo]);
for (const [nivel, imagen, velo] of [['sutil', .12, .88], ['medio', .24, .78], ['marcado', .40, .65]]) for (const extremo of ['burgundy-band', 'burgundy-deep']) for (const tinta of ['white', 'gold-light', 'on-dark']) contraste(`${nivel}/${extremo}`, tinta, mezclar(tokens[extremo], mezclar([255, 255, 255], tokens['burgundy-band'], imagen), velo));
await fs.writeFile(path.join(destino, 'contrastes.json'), JSON.stringify({ metodo: 'Composición sRGB cuantizada sobre blanco adverso; extremos del degradado. Ornamentos excluidos.', minimo: Math.min(...contrastes.map(c => c.relacion)), dudosos: [], contrastes }, null, 2));
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 }, acceptDownloads: true });
const errores = [], subidas = [], resultados = [], muestras = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (['POST', 'PUT', 'PATCH'].includes(r.method())) subidas.push(r.url()); });
await pagina.addInitScript(() => {
  const pintar = CanvasRenderingContext2D.prototype.fillText, fondo = CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect = function(x, y, w, h) { if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) this.canvas.tintas = []; return fondo.apply(this, arguments); };
  CanvasRenderingContext2D.prototype.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    (this.canvas.tintas ??= []).push({ valor, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent, color: this.fillStyle });
    return pintar.apply(this, arguments);
  };
});
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('#lienzo')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(100); };
const campo = nombre => pagina.getByRole('textbox', { name: nombreCampo(nombre) });
const boton = pagina.getByRole('button', { name: 'Descargar PNG', exact: true });
const registrar = caso => { resultados.push({ caso, resultado: 'Correcto' }); console.log(caso); };
async function guardar(nombre, formato, numero = '') {
  await quieto();
  const c = await pagina.locator('#lienzo canvas').evaluate(c => ({ ancho: c.width, alto: c.height, tintas: c.tintas, datos: c.toDataURL() }));
  assert.equal(c.ancho, 1080); assert.equal(c.alto, formato === '4-5' ? 1350 : 1920);
  for (const tinta of c.tintas) assert.ok(tinta.x0 >= 79.9 && tinta.x1 <= 1000.1 && tinta.y0 >= (formato === '4-5' ? 71.9 : 249.9) && tinta.y1 <= (formato === '4-5' ? 1278.1 : tinta.y0>=1640?1816.1:1616.1), JSON.stringify(tinta));
  assert.equal(c.tintas.some(t => /^\d{2} \| \d{2}$/.test(t.valor)), !!numero);
  if (numero) assert.ok(c.tintas.some(t => t.valor === numero));
  assert.deepEqual(c.tintas.filter(t=>['Sagrada','Cena','Sevilla'].includes(t.valor)).map(t=>t.valor),['Sagrada','Cena','Sevilla']);
  const espera = pagina.waitForEvent('download'); await boton.click(); const archivo = await espera;
  await archivo.saveAs(path.join(destino, nombre + '.png'));
  assert.ok((await fs.readFile(path.join(destino, nombre + '.png'))).equals(Buffer.from(c.datos.split(',')[1], 'base64')));
  muestras.push({ nombre, archivo: archivo.suggestedFilename(), dimensiones: [c.ancho, c.alto], tintas: c.tintas }); registrar(nombre);
}
try {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  const tarjeta = pagina.getByRole('button', { name: /^Domingo y oración / });
  assert.match(await tarjeta.innerText(), /publicación · historia/i);
  assert.equal(await tarjeta.locator('canvas').evaluate(c => c.width), 1080);
  await tarjeta.click(); await quieto();
  assert.equal(await campo('Domingo o fiesta').inputValue(), '');
  assert.equal(await campo('Referencia bíblica').inputValue(), '');
  assert.ok(await boton.isDisabled()); registrar('Ficha incompleta señalada sin inventar textos');
  await pagina.locator('input[type=date]').fill('2026-11-29');
  await campo('Domingo o fiesta').fill('Primer Domingo de Adviento');
  await campo('Tiempo litúrgico').fill('Adviento');
  await campo('Referencia bíblica').fill('Jeremías 33, 14');
  // Marcadores explícitos: la ficha no contiene una cita literal ni oración aprobada.
  const cita = 'Cita de Jeremías 33, 14 pendiente de transcripción aprobada.';
  const oracion = 'Oración pendiente de texto aprobado.';
  await campo('Cita bíblica').fill(cita); await campo('Oración').fill(oracion);
  for (const formato of ['4-5', '9-16']) {
    await pagina.getByRole('combobox', { name: 'Formato', exact: true }).selectOption(formato);
    for (const tema of ['Claro', 'Oscuro']) {
      await pagina.getByRole('button', { name: tema, exact: true }).click();
      await guardar(`${formato}-${tema.toLowerCase()}-liso`, formato);
    }
    await pagina.getByRole('checkbox', { name: 'Fondo liso', exact: true }).uncheck();
    for (const nivel of ['sutil', 'medio', 'marcado']) {
      await pagina.getByRole('combobox', { name: 'Velo', exact: true }).selectOption(nivel);
      await guardar(`${formato}-oscuro-patrimonio-${nivel}`, formato);
    }
    await pagina.getByRole('checkbox', { name: 'Fondo liso', exact: true }).check();
    for (const tiempo of ['Adviento', 'Navidad', 'Cuaresma', 'Pascua', 'Tiempo Ordinario']) {
      await pagina.getByRole('combobox', { name: 'Tiempo litúrgico sugerido' }).selectOption(tiempo);
      await quieto(); assert.equal(await campo('Tiempo litúrgico').inputValue(), tiempo);
    }
    registrar(`${formato}: cinco tiempos litúrgicos`);
    await campo('Tiempo litúrgico').fill('Adviento');
    await campo('Oración').fill(''); await campo('Referencia bíblica').fill('');
    await guardar(`${formato}-opcionales-vacios`, formato);
    await campo('Referencia bíblica').fill('Jeremías 33, 14'); await campo('Oración').fill(oracion);
    await campo('Domingo o fiesta').fill('Título editado');
    const restaurar = pagina.getByRole('button', { name: 'Restaurar texto del modelo: Domingo o fiesta', exact: true });
    await restaurar.focus(); await pagina.keyboard.press('Enter');
    assert.equal(await campo('Domingo o fiesta').inputValue(), '');
    assert.ok(await campo('Domingo o fiesta').evaluate(e => document.activeElement === e)); registrar(`${formato}: restauración con teclado y foco`);
    await campo('Domingo o fiesta').fill('Primer Domingo de Adviento');
    await campo('Domingo o fiesta').fill('Palabra'.repeat(100)); await quieto(); assert.ok(await boton.isDisabled());
    await pagina.getByRole('button', { name: 'Restaurar texto del modelo: Domingo o fiesta', exact: true }).click();
    await campo('Domingo o fiesta').fill('Primer Domingo de Adviento');
    await pagina.getByRole('combobox', { name: 'Reparto', exact: true }).selectOption('una');
    await campo('Cita bíblica').fill(('Cita extensa para comprobar el reparto sin recortar palabras. ').repeat(9));
    await campo('Oración').fill(('Oración extensa para comprobar la lectura y la zona segura. ').repeat(14)); await quieto();
    if (formato === '4-5') { assert.ok(await boton.isDisabled()); assert.match(await pagina.locator('#domingo-avisos').innerText(), /dos láminas/); await pagina.getByRole('combobox', { name: 'Reparto', exact: true }).selectOption('dos'); }
    else { assert.equal(await pagina.getByRole('combobox', { name: 'Reparto', exact: true }).inputValue(), 'dos'); registrar('Texto largo repartido automáticamente en dos historias'); }
    await guardar(`${formato}-larga-cita`, formato, '01 | 02');
    await pagina.getByRole('button', { name: '2 · Oración', exact: true }).click();
    await guardar(`${formato}-larga-oracion`, formato, '02 | 02');
    await pagina.getByRole('combobox', { name: 'Reparto', exact: true }).selectOption('una');
    await campo('Cita bíblica').fill(cita); await campo('Oración').fill(oracion); await quieto();
    await pagina.getByRole('combobox', { name: 'Reparto', exact: true }).selectOption('una');
  }
  // Fondo propio: la carga se mantiene en el navegador; los encuadres son independientes.
  await pagina.getByRole('checkbox', { name: 'Fondo liso', exact: true }).uncheck();
  await pagina.getByLabel(nombreCampo("Fondo propio local")).setInputFiles('public/images/terceros/capilla-sacramental.webp'); await quieto();
  await pagina.getByRole('slider', { name: 'Posición vertical del fondo' }).fill('25');
  await pagina.getByRole('combobox', { name: 'Formato', exact: true }).selectOption('4-5');
  assert.equal(await pagina.getByRole('slider', { name: 'Posición vertical del fondo' }).inputValue(), '50');
  await pagina.getByRole('combobox', { name: 'Formato', exact: true }).selectOption('9-16');
  assert.equal(await pagina.getByRole('slider', { name: 'Posición vertical del fondo' }).inputValue(), '25');
  await guardar('9-16-fondo-propio', '9-16'); registrar('Fondo local y encuadres independientes');
  assert.deepEqual(errores, []); assert.deepEqual(subidas, []);
  registrar('Sin errores de navegador ni peticiones de subida');
} finally { await navegador.close(); }
await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ resultados, muestras, errores, subidas, limitacion: 'La ficha no proporciona fecha, cita literal ni oración. Muestras con fecha de prueba y marcadores explícitos pendientes de aprobación.' }, null, 2));
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Domingo y oración · contactos</title><style>body{background:${css.match(/--color-paper:\s*(#[\da-f]+)/i)[1]};font-family:Georgia}main{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}img{width:100%;height:auto}figure{margin:0}figcaption{padding:10px}</style><h1>Domingo y oración · muestras de prueba</h1><p>Ficha: Adviento · Primer Domingo de Adviento · Jeremías 33, 14. Cita literal, oración y fecha no facilitadas: se muestran marcadores explícitos y fecha de prueba. ${resultados.length} casos correctos. Contraste mínimo ${Math.min(...contrastes.map(c => c.relacion)).toFixed(2)}:1.</p><main>${muestras.map(m => `<figure><img src="${m.nombre}.png" alt="${m.nombre}"><figcaption>${m.nombre} · ${m.dimensiones.join(' × ')}</figcaption></figure>`).join('')}</main></html>`;
await fs.writeFile(path.join(destino, 'contactos.html'), html);
console.log(`Hoja: ${path.join(destino, 'contactos.html')}`);
