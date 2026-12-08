import { nombreCampo } from './apoyo-verificacion.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit/pruebas-reales');
const destino = path.join(raiz, 'despues');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(os.tmpdir(), 'estudio-redes-audit/node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const errores = [], peticionesPost = [], exportaciones = [], comprobaciones = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (r.method() === 'POST') peticionesPost.push(r.url()); });
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype, texto = proto.fillText, fondo = proto.fillRect;
  proto.fillRect = function(x,y,w,h) { if (x===0 && y===0 && w===1080 && h===this.canvas.height) this.canvas.tintas=[]; return fondo.apply(this, arguments); };
  proto.fillText = function(valor,x,y) { const m=this.measureText(valor); (this.canvas.tintas??=[]).push({valor, color:this.fillStyle, x0:x-m.actualBoundingBoxLeft,x1:x+m.actualBoundingBoxRight,y0:y-m.actualBoundingBoxAscent,y1:y+m.actualBoundingBoxDescent}); return texto.apply(this,arguments); };
});
const campo = n => pagina.getByLabel(nombreCampo(n));
const existe = ruta => fs.access(ruta).then(() => true, () => false);
async function asegurarFotoPrueba(ruta, fondo) {
  if (await existe(ruta)) return ruta;
  const auxiliar = await navegador.newPage({ viewport: { width: 1200, height: 900 } });
  try {
    await auxiliar.setContent(`<!doctype html><style>html,body{margin:0;width:100%;height:100%;background:${fondo}}</style>`);
    await auxiliar.screenshot({ path: ruta, type: 'png' });
  } finally {
    await auxiliar.close();
  }
  return ruta;
}
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(180); };
const abrir = async () => { await pagina.goto('http://127.0.0.1:3103'); await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 }); };
async function guardar(nombre) {
  await quieto();
  const boton = pagina.getByRole('button', { name: /^Descargar PNG/ });
  assert.ok(await boton.isEnabled(), nombre + ': descarga habilitada');
  const lienzo = await pagina.locator('#lienzo canvas').evaluate(c => ({ datos:c.toDataURL(), tintas:c.tintas, alto:c.height }));
  assert.deepEqual(lienzo.tintas.filter(t => t.x0<79.5 || t.x1>1000.5 || t.y0<(lienzo.alto===1350?71.5:249.5) || t.y1>(lienzo.alto===1350?1278.5:(t.y0>=1640?1816.5:1616.5))), [], nombre + ': zona segura');
  const espera = pagina.waitForEvent('download'); await boton.click(); const descarga = await espera;
  await descarga.saveAs(path.join(destino, nombre+'.png'));
  const bytes = await fs.readFile(path.join(destino,nombre+'.png'));
  assert.ok(bytes.equals(Buffer.from(lienzo.datos.split(',')[1],'base64')));
  assert.equal(bytes.readUInt32BE(16),1080); assert.equal(bytes.readUInt32BE(20),nombre.endsWith('4-5')?1350:1920);
  exportaciones.push({ nombre, archivo:descarga.suggestedFilename(), ancho:1080, alto:lienzo.alto, igualAlLienzo:true, tintas:lienzo.tintas });
}
try {
  await abrir(); await pagina.getByRole('button',{name:/^Evento con inscripción /}).click();
  await campo('Nombre del grupo · grupo 1').fill('Grupo conservado');
  await campo('Con autobús · grupo 1').fill('25 €');
  await campo('Variante del evento').selectOption('entrada');
  await pagina.getByRole('dialog').waitFor();await pagina.getByRole('button',{name:'Conservar mi trabajo',exact:true}).click();
  assert.equal(await campo('Con autobús · grupo 1').inputValue(),'25 €');
  await campo('Variante del evento').selectOption('entrada');await pagina.getByRole('button',{name:/^Descartar y cambiar a /}).click();
  assert.equal(await campo('Con autobús · grupo 1').count(),0);
  await campo('Fecha del evento').fill('2026-12-11');
  for (const [n,v] of Object.entries({'Antetítulo opcional':'Certamen de Navidad en Los Terceros','Título del evento':'Zambomba Melismas','Lema del evento':'Belén, la casa del pan','Hora del evento':'21:00 h','Lugar del evento':'Iglesia de Nuestra Señora de Consolación (Los Terceros)','Precio único':'7 €','Punto de venta':'En el capiller de la Hermandad, en horario del templo'})) await campo(n).fill(v);
  const fotoZambomba = await asegurarFotoPrueba(path.join(raiz, 'zambomba-foto.png'), 'linear-gradient(135deg, #4b1414 0%, #8b0000 50%, #c9a45c 100%)');
  await campo('Elegir fotografía').setInputFiles(fotoZambomba);
  for (const f of ['4-5','9-16']) { await campo('Formato').selectOption(f); await guardar('zambomba-'+f); }
  await campo('Variante del evento').selectOption('inscripcion');
  await pagina.getByRole('button',{name:'Conservar mi trabajo',exact:true}).click();
  assert.equal(await campo('Precio único').inputValue(),'7 €');
  await campo('Variante del evento').selectOption('inscripcion');await pagina.getByRole('button',{name:/^Descartar y cambiar a /}).click();
  assert.equal(await campo('Con autobús · grupo 1').inputValue(),'');
  await campo('Variante del evento').selectOption('entrada');await pagina.getByRole('button',{name:/^Descartar y cambiar a /}).click();
  assert.equal(await campo('Precio único').inputValue(),'');
  comprobaciones.push('Cancelar conserva grupos y entradas; confirmar sustituye la modalidad y oculta autobús en entrada');
  await campo('Título del evento').fill('Palabralarguisima'.repeat(30)); await quieto(); assert.ok(await pagina.getByRole('button',{name:'Descargar PNG',exact:true}).isDisabled());
  comprobaciones.push('Evento bloquea una palabra imposible');
  await abrir(); await pagina.getByRole('button',{name:/^Culto con Titular /}).click();
  await pagina.locator('input[type=date]').fill('2026-12-07');
  const fotoBesamanos = await asegurarFotoPrueba(path.join(raiz, 'besamanos-foto.png'), 'linear-gradient(180deg, #1b0a0a 0%, #5c1616 55%, #b5924a 100%)');
  await campo('Elegir fotografía').setInputFiles(fotoBesamanos);
  await pagina.locator('#credit').fill('Luis Selvático');
  await campo('Elegir fotografía').setInputFiles(fotoBesamanos);
  assert.equal(await pagina.locator('#credit').inputValue(),'Luis Selvático');
  comprobaciones.push('Sustituir la fotografía del culto conserva el crédito');
  for (const [id,v] of Object.entries({eyebrow:'Veneración y devoto besamanos a',title:'Nuestra Señora del Subterráneo',body:'Reina de Cielos y Tierra',details:'7 y 8 de diciembre',openingHours:'',rows:'Lunes 7: veneración y vigilia\nMartes 8: besamanos y Eucaristía',reference:'Iglesia de Ntra. Sra. de Consolación (Los Terceros)'})) await pagina.locator('#texto-'+id).fill(v);
  for (const [f,n] of [['4-5','1 · Publicación 4:5'],['9-16','2 · Historia 9:16']]) { await pagina.getByRole('button',{name:n,exact:true}).click(); await guardar('besamanos-'+f); }
  await pagina.locator('#texto-rows').fill('Acto muy extenso de veneración y vigilia con detalles. '.repeat(60)); await quieto(); assert.ok(await pagina.getByRole('button',{name:/^Descargar PNG/}).isDisabled());
  comprobaciones.push('Culto bloquea un programa que excede la zona segura');
  assert.deepEqual(errores,[]); assert.deepEqual(peticionesPost,[]);
  const imagen = async p => 'data:image/png;base64,'+(await fs.readFile(p)).toString('base64');
  let tarjetas='';
  for (const nombre of ['zambomba-4-5','zambomba-9-16','besamanos-4-5','besamanos-9-16']) {
    const rutaAntes = path.join(raiz, nombre + '.png');
    const figuraAntes = await existe(rutaAntes) ? `<figure><figcaption>Antes</figcaption><img src="${await imagen(rutaAntes)}"></figure>` : '';
    tarjetas += `<section><h2>${nombre}</h2><div class="pareja">${figuraAntes}<figure><figcaption>Después</figcaption><img src="${await imagen(path.join(destino, nombre + '.png'))}"></figure></div></section>`;
  }
  const hoja=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Corrección Culto y Evento · antes y después</title><style>body{background:#faf8f5;color:#2b2b2b;font:18px Arial;margin:32px}h1,h2{color:#8b0000}main{display:grid;grid-template-columns:1fr 1fr;gap:32px}.pareja{display:flex;gap:16px}figure{margin:0;width:280px}img{width:100%;height:auto}figcaption{margin-bottom:12px}</style><h1>Culto y Evento · antes y después</h1><p>Descargas reales · 1080 × 1350 / 1080 × 1920 · fotos locales sin subida · firma y crédito seguros</p><main>${tarjetas}</main></html>`;
  await fs.writeFile(path.join(destino,'contactos-antes-despues.html'),hoja);
  await pagina.setViewportSize({width:1280,height:1000}); await pagina.setContent(hoja); await pagina.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  await pagina.screenshot({path:path.join(destino,'contactos-antes-despues.png'),fullPage:true});
  await fs.writeFile(path.join(destino,'resultados.json'),JSON.stringify({exportaciones,comprobaciones,errores,peticionesPost,servidor:'Instancia previa reutilizada'},null,2));
  console.log(JSON.stringify({exportaciones:exportaciones.length,comprobaciones,errores,peticionesPost,destino},null,2));
} catch(e) { console.log((await pagina.locator('body').innerText()).slice(-7000)); throw e; } finally { await navegador.close(); }
