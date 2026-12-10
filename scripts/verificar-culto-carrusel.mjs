// Comprobación reproducible del carrusel mediante formulario y descargas PNG reales.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const destino = '.orq/culto-carrusel/despues';
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(os.tmpdir(), 'estudio-redes-audit/node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const resultados = [], errores = [], subidas = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (!['GET','HEAD'].includes(r.method()) && !r.url().includes('/__nextjs')) subidas.push(r.url()); });
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype, texto = proto.fillText, rectangulo = proto.fillRect;
  proto.fillRect = function(x,y,w,h) { if (x===0 && y===0 && w===1080 && h===this.canvas.height) this.canvas.tintas=[]; return rectangulo.apply(this,arguments); };
  proto.fillText = function(valor,x,y) {
    if (this.canvas.width === 1080 && this.canvas.closest('#lienzo')) {
      const m = this.measureText(valor), x0 = Math.floor(x-m.actualBoundingBoxLeft), y0 = Math.floor(y-m.actualBoundingBoxAscent);
      const w = Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight), h = Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
      const lum = rgb => rgb.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
      const tinta = lum(this.fillStyle.match(/[a-f\d]{2}/gi).map(c=>parseInt(c,16)));
      let contraste=100;
      if(w>0 && h>0 && x0>=0 && y0>=0) {
        const datos=this.getImageData(x0,y0,w,h).data;
        for(let i=0;i<datos.length;i+=4) { const fondo=lum([...datos.slice(i,i+3)]); contraste=Math.min(contraste,(Math.max(tinta,fondo)+.05)/(Math.min(tinta,fondo)+.05)); }
      }
      (this.canvas.tintas??=[]).push({valor,fuente:this.font,color:this.fillStyle,x0,y0,x1:x0+w,y1:y0+h,contraste});
    }
    return texto.apply(this,arguments);
  };
});
const quieto = async()=> { await pagina.waitForFunction(() => document.querySelector('#lienzo[aria-busy], #lienzo [aria-busy]')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(100); };
const campo = id=>pagina.locator('#'+id);
const boton = ()=>pagina.getByRole('button',{name:/^Descargar (?:imagen|esta lámina)$/});
const elegir = async nombre=> { await pagina.getByRole('button',{name:nombre,exact:true}).click(); await quieto(); };
async function guardar(nombre, programa=false) {
  await quieto();
  assert.ok(await boton().isEnabled(), nombre+': '+await pagina.locator('#lienzo').innerText());
  const d=await pagina.locator('#lienzo canvas').evaluate(c=>({png:c.toDataURL(),alto:c.height,tintas:c.tintas}));
  if(programa) {
    for(const t of d.tintas) {
      assert.ok(t.x0>=77 && t.x1<=1002 && t.y0>=(d.alto===1350?83:249) && t.y1<=(d.alto===1350?1305:1777),JSON.stringify(t));
      assert.ok(!/bold|[5-9]00/.test(t.fuente) && !t.fuente.includes('Lato') && !t.fuente.includes('Cinzel'),JSON.stringify(t));
    }
    assert.ok(!d.tintas.some(t=>t.valor==='PROGRAMA'||t.valor==='Sevilla'));
  }
  assert.ok(Math.min(...d.tintas.map(t=>t.contraste))>=4.5, nombre+': contraste '+Math.min(...d.tintas.map(t=>t.contraste)));
  const [descarga]=await Promise.all([pagina.waitForEvent('download'),boton().click()]);
  await descarga.saveAs(path.join(destino,nombre+'.png'));
  assert.deepEqual(await fs.readFile(path.join(destino,nombre+'.png')),Buffer.from(d.png.split(',')[1],'base64'));
  resultados.push({nombre,archivo:descarga.suggestedFilename(),tintas:d.tintas});
  return d;
}
try {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({hasText:'Estudio preparado'}).waitFor({timeout:60000});
  await campo('modelo-culto-titular').click();
  await pagina.getByRole('combobox',{name:'Composición de portada',exact:true}).selectOption('banda');
  for(const [id,valor] of Object.entries({eyebrow:'Veneración y besamanos',title:'Nuestra Señora del Subterráneo',details:'7 y 8 de diciembre',rows:'Lunes 7: veneración y vigilia\nMartes 8: besamanos y Eucaristía',reference:'Santa Iglesia Catedral'})) await campo('texto-'+id).fill(valor);
  await pagina.locator('input[type=file][accept*=image]').first().setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
  await campo('credit').fill('Archivo');
  await pagina.getByRole('checkbox',{name:/Añadir lámina 2/}).check();
  await campo('programa-dia-0').fill('Lunes 7');
  await campo('programa-actos-0').fill('10:30–13:30 Veneración\n18.00 - 20.00 h · Veneración\n20:00–21:00 Vigilia ante la Santísima Virgen');
  await elegir('Añadir día');
  await campo('programa-dia-1').fill('Martes 8');
  await campo('programa-actos-1').fill('10:30–14:30 Besamanos\n12:00 Misa Solemne, oficiada por nuestro párroco, el Rvdo. P. D. Francisco José Blanc Castán\n16:00-16:30 Fotógrafos\n16:30–20:30 Besamanos\n20:30 Rezo del Santo Rosario');
  await campo('programa-lema').fill('Regina et Imperatrix Caelorum et Terrae');
  for(const tema of ['claro','oscuro']) {
    await elegir(tema==='claro'?'Claro':'Oscuro');
    for(const formato of ['4-5','9-16']) {
      await elegir(formato==='4-5'?'1 · Publicación 4:5':'2 · Historia 9:16');
      await elegir('01 · Portada'); await guardar(`despues-01-banda-${tema}-${formato}`);
      await elegir('02 · Programa'); const d=await guardar(`despues-02-programa-${tema}-${formato}`,true);
      assert.ok(d.tintas.some(t=>t.valor==='18:00–20:00'));
      assert.ok(!d.tintas.some(t=>/^h\b/.test(t.valor)));
      await campo('programa-lema').fill(''); await guardar(`sin-lema-${tema}-${formato}`,true);
      await campo('programa-lema').fill('Regina et Imperatrix Caelorum et Terrae');
      await pagina.getByRole('combobox',{name:/^Símbolo de fondo/}).selectOption('escudo');
      await guardar(`despues-02-programa-${tema}-filigrana-${formato}`,true);
      await pagina.getByRole('combobox',{name:/^Símbolo de fondo/}).selectOption('propio');
      await pagina.getByLabel(/^Elegir símbolo/).setInputFiles('public/images/institucional/escudo.webp');
      await guardar(`filigrana-propia-${tema}-${formato}`,true);
      await pagina.getByRole('combobox',{name:/^Símbolo de fondo/}).selectOption('ninguno');
    }
  }
  await elegir('Claro'); await elegir('1 · Publicación 4:5'); await elegir('01 · Portada');
  await campo('texto-eyebrow').fill('Veneración'); await campo('texto-title').fill('Señor de la Sagrada Cena');
  const corto=await guardar('despues-01-banda-titulo-corto-4-5');
  assert.ok(corto.tintas.some(t=>t.valor.includes('al Señor')));
  assert.equal(corto.tintas.filter(t=>t.valor.includes('Santa Iglesia Catedral')).length,1);
  assert.ok(!corto.tintas.some(t=>t.valor.includes('Consolación')));
  assert.ok(corto.tintas.some(t=>t.valor==='Fotografía: Archivo'));
  await elegir('02 · Programa');
  for(let i=2;i<4;i++){ await elegir('Añadir día'); await campo('programa-dia-'+i).fill('Miércoles '+(7+i)); await campo('programa-actos-'+i).fill('19.30 h · Santa Misa\nOración ante el Señor'); }
  await guardar('denso-cuatro-dias',true);
  // Descarga conjunta: dos formatos y dos láminas, con nombres distintos.
  const conjuntas = [];
  const recibir = d => conjuntas.push(d);
  pagina.on('download', recibir);
  await pagina.getByRole('button',{name:'Descargar todas las láminas',exact:true}).click();
  await pagina.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));
  for(let intento=0; intento<50 && conjuntas.length<4; intento++) await pagina.waitForTimeout(100);
  pagina.off('download', recibir);
  assert.equal(conjuntas.length,4);
  assert.equal(new Set(conjuntas.map(d=>d.suggestedFilename())).size,4);
  for(const descarga of conjuntas) await descarga.saveAs(path.join(destino,'conjunto-'+descarga.suggestedFilename()));
  // Las cajas editoriales siguen llevando al control correspondiente.
  for(const id of ['eyebrow','title','programa-dia-0','programa-actos-0','programa-lema']) {
    const control = id==='eyebrow'||id==='title'?'texto-'+id:id;
    await pagina.locator('#lienzo button[data-campo="'+control+'"]').click();
    await pagina.waitForFunction(id=>document.activeElement?.id===id,control);
  }
  await campo('programa-lema').fill('Invocación '.repeat(60)); await quieto(); assert.ok(await boton().isDisabled());
  await campo('programa-lema').fill('');
  await campo('programa-actos-0').fill(('19:30 Descripción extensa de prueba '.repeat(15)+'\n').repeat(30));
  for(const f of ['1 · Publicación 4:5','2 · Historia 9:16']) { await elegir(f); assert.ok(await boton().isDisabled()); assert.ok(await pagina.getByRole('button',{name:'Descargar todas las láminas',exact:true}).isDisabled()); }
  resultados.push({caso:'Exceso de actos y lema bloquea descarga individual y conjunta; cuatro días caben; líneas sin hora'});
  assert.deepEqual(errores,[]); assert.deepEqual(subidas,[]);
} finally { await fs.writeFile(path.join(destino,'resultados.json'),JSON.stringify({resultados,errores,subidas},null,2)); await navegador.close(); }
console.log(JSON.stringify({casos:resultados.length,errores,subidas,destino}));
