// Recorrido reproducible de selección, foco, teclado y revisión móvil, sin servicios externos.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'lienzo');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'reduce', hasTouch: true });
const resultados = [], capturas = [], errores = [], subidas = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (!['GET', 'HEAD'].includes(r.method()) && !r.url().includes('/__nextjs')) subidas.push({ metodo: r.method(), url: r.url() }); });
pagina.on('dialog', d => d.accept());
const campo = n => pagina.locator('label').filter({ hasText: new RegExp('^' + n) }).locator('input,textarea,select').first();
const esperar = async () => { await pagina.waitForTimeout(300); await pagina.waitForFunction(() => { const lienzo=document.querySelector('#lienzo'); const capa=lienzo?.querySelector('[data-total-cajas]'); return lienzo?.querySelector('canvas')?.width === 1080 && !lienzo.matches('[aria-busy=true]') && !lienzo.querySelector('[aria-busy=true]') && capa && Number(capa.dataset.totalCajas)>0 && lienzo.querySelectorAll('button[data-campo]').length===Number(capa.dataset.totalCajas); }); };
async function abrir() { await pagina.goto('http://127.0.0.1:3103'); await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 }); }
async function captura(nombre) { const archivo = nombre.replaceAll('/', '-') + '.png'; if (nombre.endsWith('-movil')) await pagina.screenshot({path:path.join(destino,archivo),fullPage:true}); else await pagina.locator('#lienzo').screenshot({ path: path.join(destino, archivo) }); capturas.push({ nombre, archivo }); }
async function comprobar(nombre) {
  await esperar();
  const botones = pagina.locator('#lienzo button[data-campo]');
  const total = Number(await pagina.locator('#lienzo [data-total-cajas]').getAttribute('data-total-cajas'));
  if (await botones.count() !== total) throw Error(nombre + ': cajas sin campo ' + total + '/' + await botones.count());
  const ids = await botones.evaluateAll(bs => bs.map(b => b.dataset.campo));
  if (!ids.length) throw Error(nombre + ': sin bloques');
  for (const id of ids) {
    const boton = pagina.locator('#lienzo button[data-campo="' + id + '"]');
    await boton.hover();
    if (await boton.evaluate(el => getComputedStyle(el).outlineStyle) !== 'solid') throw Error(nombre + ': sin contorno al pasar el ratón');
    await boton.click();
    await pagina.waitForFunction(id => document.activeElement?.id === id, id);
    await pagina.locator('[id="' + id + '"]').blur();
    await pagina.locator('[id="' + id + '"]').focus();
    await pagina.waitForFunction(id => document.querySelector('#lienzo button[data-campo="' + id + '"]')?.dataset.activo === 'true', id);
    await boton.focus(); await pagina.keyboard.press('Enter');
    await pagina.waitForFunction(id => document.activeElement?.id === id, id);
  }
  await botones.first().focus(); await pagina.keyboard.press('Space');
  await pagina.waitForFunction(id => document.activeElement?.id === id, ids[0]);
  await botones.first().focus(); await pagina.keyboard.press('Tab');
  if (ids.length > 1 && await pagina.locator(':focus').getAttribute('data-campo') !== ids[1]) throw Error(nombre + ': orden de tabulación');
  await captura(nombre);
  resultados.push({ nombre, bloques: ids.length, campos: ids, clic: true, inverso: true, teclado: true });
}
try {
  await abrir();
  await campo('Elegir fotografía').setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
  await campo('Crédito fotográfico').fill('Autoría de prueba');
  for (const [id, variantes] of [['M01',2],['M02',3],['M02B',1],['M03',4],['M04',1],['M05',3],['M06',1]]) {
    await campo('Plantilla oficial').selectOption(id);
    for (let v=0;v<variantes;v++) {
      await campo('Variante').selectOption(String(v));
      const campos = pagina.locator('input[id^="texto-"],textarea[id^="texto-"]');
      for (let i=0;i<await campos.count();i++) { const c=campos.nth(i), clave=await c.getAttribute('id'); await c.fill(clave==='texto-rows'?'Lunes | Acto de prueba':clave==='texto-number'?'02 | 04':'Texto de prueba'); }
      for(const formato of id==='M06'?['9-16']:id==='M02'&&v===2?['4-5']:['4-5','9-16']) {
        if (!await campo('Formato').isDisabled()) await campo('Formato').selectOption(formato); await comprobar(id+'-'+v+'-'+formato);
      }
    }
  }
  for (const modelo of ['culto-titular','evento-inscripcion','cronica','domingo-oracion','campana','convocatoria','agenda-semanal','agenda-diaria']) {
    await abrir(); await pagina.locator('#modelo-'+modelo).click(); await esperar();
    // Completa los campos opcionales con datos breves de prueba.
    for (const c of await pagina.locator('textarea[id],input[id]').all()) {
      const id=await c.getAttribute('id'), tipo=await c.getAttribute('type');
      if (['file','checkbox','radio','range','date'].includes(tipo) || /cabecera|secciones/.test(id)) continue;
      if (/^(texto-|evento-|cronica-|domingo-|campana-)/.test(id) && !await c.inputValue()) await c.fill(id.includes('openingHours')?'20:00':'Prueba');
    }
    if(['culto-titular','evento-inscripcion','campana'].includes(modelo)) await pagina.locator('input[type=file]').first().setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
    if(modelo==='cronica') await pagina.locator('#cronica-foto').setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
    await comprobar(modelo);
    if (['evento-inscripcion','cronica','domingo-oracion','campana','convocatoria'].includes(modelo)) {
      if(modelo==='campana') await pagina.getByRole('button',{name:'2 · Historia 9:16',exact:true}).click(); else await campo('Formato').selectOption('9-16'); await comprobar(modelo+'-historia');
      await pagina.getByRole('button',{name:'Claro',exact:true}).click(); await comprobar(modelo+'-claro');
      await pagina.getByRole('button',{name:'Oscuro',exact:true}).click();
    }
    if(modelo==='culto-titular') { await pagina.getByRole('button',{name:'2 · Historia 9:16',exact:true}).click(); await comprobar('culto-historia'); }
    if(modelo==='domingo-oracion') { await campo('Reparto').selectOption('dos'); await pagina.getByRole('button',{name:'2 · Oración',exact:true}).click(); await comprobar('domingo-oracion-segunda'); }
    if(modelo==='cronica') { await pagina.getByRole('button',{name:'Añadir fotografía',exact:true}).click(); await pagina.locator('#cronica-foto').setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp'); await pagina.locator('#cronica-credito').fill('Autoría de prueba'); await comprobar('cronica-adicional'); }

    if(modelo==='evento-inscripcion') { await campo('Variante del evento').selectOption('entrada'); await pagina.locator('#evento-lema').fill('Lema'); await pagina.locator('#evento-hora').fill('20:00'); await pagina.locator('#evento-precio').fill('10 €'); await pagina.locator('#evento-venta').fill('Secretaría'); await comprobar('evento-entrada'); }
    if(modelo==='agenda-semanal') { await pagina.getByRole('button',{name:'2 · Semana',exact:true}).click(); await comprobar('agenda-semana'); await pagina.getByRole('button',{name:'Sacar agendas diarias',exact:true}).click(); for(const [i,dia] of ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].entries()) { await pagina.getByRole('button',{name:`${i+1} · ${dia}`,exact:true}).click(); await comprobar('serie-'+dia); } }
    // Retorno con posición y cursor; después, selección táctil desde Revisar.
    await pagina.setViewportSize({width:390,height:844}); await esperar();
    const ids=await pagina.locator('#lienzo button[data-campo]').evaluateAll(bs=>bs.map(b=>b.dataset.campo));
    const id=ids.at(-1), c=pagina.locator('[id="'+id+'"]');
    await c.focus(); await c.evaluate(el=>{el.scrollIntoView({block:'center'});if(el.setSelectionRange)el.setSelectionRange(1,1);});
    const scroll=await pagina.evaluate(()=>scrollY);
    await pagina.getByRole('button',{name:'Revisar',exact:true}).click();
    await pagina.getByRole('button',{name:'Editar',exact:true}).click(); await pagina.waitForTimeout(150);
    const vuelta=await pagina.evaluate(()=>({id:document.activeElement?.id,scroll:scrollY,cursor:document.activeElement?.selectionStart}));
    if(vuelta.id!==id || Math.abs(vuelta.scroll-scroll)>2 || vuelta.cursor!==1) throw Error(modelo+': retorno móvil '+JSON.stringify({scroll,vuelta,id}));
    await pagina.getByRole('button',{name:'Revisar',exact:true}).click();
    await pagina.locator('#lienzo button[data-campo]').first().tap();
    await pagina.waitForFunction(id=>document.activeElement?.id===id,ids[0]);
    await pagina.getByRole('button',{name:'Revisar',exact:true}).click(); await captura(modelo+'-movil');
    await pagina.setViewportSize({width:1440,height:1100});
  }
} catch(e) { errores.push(String(e)); await pagina.screenshot({path:path.join(destino,'fallo.png')}); }
finally {
  await fs.writeFile(path.join(destino,'resultados.json'),JSON.stringify({resultados,errores,subidas},null,2));
  const miniaturas=await Promise.all(capturas.map(async c=>`<figure><img src="data:image/png;base64,${(await fs.readFile(path.join(destino,c.archivo))).toString('base64')}"><figcaption>${c.nombre}</figcaption></figure>`));
  const tokens=await fs.readFile('src/styles/variables.css','utf8');
  const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Edición desde el lienzo · Sagrada Cena</title><style>${tokens} body{background:var(--color-paper);color:var(--color-ink);font:16px sans-serif}main{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}figure{margin:0}img{width:100%}figcaption{padding:8px}</style><h1>Edición desde el lienzo · Sagrada Cena</h1><main>${miniaturas.join('')}</main></html>`;
  await fs.writeFile(path.join(destino,'contactos.html'),html);
  await pagina.setViewportSize({width:1800,height:1100}); await pagina.setContent(html); await pagina.screenshot({path:path.join(destino,'contactos.png'),fullPage:true});
  await navegador.close();
}
console.log(JSON.stringify({casos:resultados.length,bloques:resultados.reduce((n,r)=>n+r.bloques,0),errores,subidas,destino},null,2));
if(errores.length||subidas.length) process.exitCode=1;
