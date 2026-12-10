import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit/pruebas-reales');
const destino = path.join(raiz, '../identidad-correccion/reales');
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
  proto.fillText = function(valor,x,y) { const m=this.measureText(valor); (this.canvas.tintas??=[]).push({valor, color:this.fillStyle, fuente:this.font, x0:x-m.actualBoundingBoxLeft,x1:x+m.actualBoundingBoxRight,y0:y-m.actualBoundingBoxAscent,y1:y+m.actualBoundingBoxDescent}); return texto.apply(this,arguments); };
});
const campo = n => pagina.getByLabel(n, { exact: true });
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(180); };
const abrir = async () => { await pagina.goto('http://127.0.0.1:3103'); await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 }); };
async function guardar(nombre) {
  await quieto();
  const boton = pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ });
  assert.ok(await boton.isEnabled(), nombre + ': descarga habilitada');
  const lienzo = await pagina.locator('#lienzo canvas').evaluate(c => ({ datos:c.toDataURL(), tintas:c.tintas, alto:c.height }));
  assert.deepEqual(lienzo.tintas.filter(t => t.x0<79.5 || t.x1>1000.5 || t.y0<(lienzo.alto===1350?71.5:249.5) || t.y1>(lienzo.alto===1350?1278.5:1580.5)), [], nombre + ': zona segura');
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
  assert.equal(await campo('Con autobús · grupo 1').count(),0);
  await campo('Fecha del evento').fill('2026-12-11');
  for (const [n,v] of Object.entries({'Antetítulo opcional':'Certamen de Navidad en Los Terceros','Título del evento':'Zambomba Melismas','Lema del evento':'Belén, la casa del pan','Hora del evento':'21:00 h','Lugar del evento':'Iglesia de Nuestra Señora de Consolación (Los Terceros)','Precio único':'7 €','Punto de venta':'En el capiller de la Hermandad, en horario del templo'})) await campo(n).fill(v);
  await campo('Elegir fotografía').setInputFiles(path.join(raiz,'zambomba-foto.png'));
  assert.equal(await pagina.getByRole('button',{name:'Claro',exact:true}).getAttribute('aria-pressed'),'true');
  for (const tema of ['claro','oscuro']) {
    await pagina.getByRole('button',{name:tema==='claro'?'Claro':'Oscuro',exact:true}).click();
    for (const f of ['4-5','9-16']) { await campo('Formato').selectOption(f); await guardar('zambomba-'+tema+'-'+f); }
  }
  await campo('Variante del evento').selectOption('inscripcion');
  assert.equal(await campo('Con autobús · grupo 1').inputValue(),'25 €');
  await campo('Variante del evento').selectOption('entrada');
  assert.equal(await campo('Precio único').inputValue(),'7 €');
  comprobaciones.push('Alternar variantes conserva grupos y campos de entrada; oculta autobús en entrada');
  await campo('Título del evento').fill('Palabralarguisima'.repeat(30)); await quieto(); assert.ok(await pagina.getByRole('button',{name:/^Descargar (?:imagen|esta lámina)$/,exact:true}).isDisabled());
  comprobaciones.push('Evento bloquea una palabra imposible');
  await abrir(); await pagina.getByRole('button',{name:/^Culto con Titular /}).click();
  await pagina.locator('input[type=date]').fill('2026-12-07');
  await campo('Elegir fotografía').setInputFiles(path.join(raiz,'besamanos-foto.png'));
  await pagina.locator('#credit').fill('Luis Selvático');
  await campo('Elegir fotografía').setInputFiles(path.join(raiz,'besamanos-foto.png'));
  assert.equal(await pagina.locator('#credit').inputValue(),'Luis Selvático');
  comprobaciones.push('Sustituir la fotografía del culto conserva el crédito');
  for (const [id,v] of Object.entries({eyebrow:'Veneración y devoto besamanos a',title:'Nuestra Señora del Subterráneo',body:'Reina de Cielos y Tierra',details:'7 y 8 de diciembre',openingHours:'',rows:'Lunes 7: veneración y vigilia\nMartes 8: besamanos y Eucaristía',reference:'Iglesia de Ntra. Sra. de Consolación (Los Terceros)'})) await pagina.locator('#texto-'+id).fill(v);
  assert.equal(await pagina.getByRole('button',{name:'Oscuro',exact:true}).getAttribute('aria-pressed'),'true');
  for (const tema of ['claro','oscuro']) {
    await pagina.getByRole('button',{name:tema==='claro'?'Claro':'Oscuro',exact:true}).click();
    for (const [f,n] of [['4-5','1 · Publicación 4:5'],['9-16','2 · Historia 9:16']]) { await pagina.getByRole('button',{name:n,exact:true}).click(); await guardar('besamanos-'+tema+'-'+f); }
  }
  // Comprueba la opción patrimonial con los tres niveles cerrados del velo.
  await pagina.getByRole('button',{name:'Oscuro',exact:true}).click();
  await pagina.getByText('Fondos patrimoniales',{exact:true}).click();
  await campo('Fondo burdeos liso').uncheck();
  const patrimonio = path.join(destino,'../patrimonio'); await fs.mkdir(patrimonio,{recursive:true});
  for(const nivel of ['Sutil','Medio','Marcado']) {
    await pagina.getByRole('radio',{name:nivel,exact:true}).check();
    for(const [f,n] of [['4-5','1 · Publicación 4:5'],['9-16','2 · Historia 9:16']]) {
      await pagina.getByRole('button',{name:n,exact:true}).click(); await quieto();
      const datos=await pagina.locator('#lienzo canvas').evaluate(c=>c.toDataURL());
      await fs.writeFile(path.join(patrimonio,`besamanos-${nivel.toLowerCase()}-${f}.png`),Buffer.from(datos.split(',')[1],'base64'));
    }
  }
  comprobaciones.push('Culto oscuro permite patrimonio y los tres niveles de velo en ambos formatos');
  await pagina.locator('#texto-rows').fill('Acto muy extenso de veneración y vigilia con detalles. '.repeat(60)); await quieto(); assert.ok(await pagina.getByRole('button',{name:/^Descargar (?:imagen|esta lámina)$/}).isDisabled());
  comprobaciones.push('Culto bloquea un programa que excede la zona segura');
  assert.deepEqual(errores,[]); assert.deepEqual(peticionesPost,[]);
  await fs.writeFile(path.join(destino,'resultados.json'),JSON.stringify({exportaciones,comprobaciones,errores,peticionesPost,servidor:'Instancia previa reutilizada'},null,2));
  console.log(JSON.stringify({exportaciones:exportaciones.length,comprobaciones,errores,peticionesPost,destino},null,2));
} catch(e) { console.log((await pagina.locator('body').innerText()).slice(-7000)); throw e; } finally { await navegador.close(); }
