import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const auditoria=process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(),'estudio-redes-audit');
const {chromium}=await import(pathToFileURL(path.join(auditoria,'node_modules/playwright/index.mjs')));
const dir=path.join(auditoria,'campana');await fs.mkdir(dir,{recursive:true});
const navegador=await chromium.launch({channel:'chrome',headless:true});
const casos=[],errores=[],envios=[];
try {
 const pagina=await navegador.newPage({viewport:{width:1440,height:1100},acceptDownloads:true});
 pagina.on('pageerror',e=>errores.push(String(e)));pagina.on('request',r=>{if(r.method()!=='GET')envios.push({metodo:r.method(),url:r.url()});});
 const quieto=async()=>{await pagina.locator('#lienzo[aria-busy=false]').waitFor();await pagina.waitForTimeout(100);};
 const rellenar=async(campo,valor)=>pagina.locator('#campana-'+campo).fill(valor);
 const formato=async f=>{await pagina.getByRole('button',{name:f==='4-5'?'1 · Publicación 4:5':'2 · Historia 9:16',exact:true}).click();await quieto();};
 const guardar=async(nombre)=>{
  await quieto();const boton=pagina.getByRole('button',{name:/^Descargar (?:imagen|esta lámina)$/,exact:true});assert(await boton.isEnabled(),nombre+': descarga bloqueada');
  const descarga=pagina.waitForEvent('download');await boton.click();const archivo=await descarga;await archivo.saveAs(path.join(dir,nombre+'.png'));
  const medidas=await pagina.locator('#lienzo canvas').evaluate(c=>[c.width,c.height]);
  const bytes=await fs.readFile(path.join(dir,nombre+'.png'));assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],medidas);
  casos.push({nombre,resultado:'Correcto',medidas,archivo:archivo.suggestedFilename()});
 };
 await pagina.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103');await pagina.getByRole('status').filter({hasText:'Estudio preparado'}).waitFor();
 assert(await pagina.locator('#modelo-campana canvas').isVisible());assert.match(await pagina.locator('#modelo-campana').innerText(),/Publicación.*Historia/);
 await pagina.locator('#modelo-campana').click();
 await pagina.locator('input[type=date]').fill('2026-12-03');await rellenar('title','Lema de prueba técnica');
 // Rectángulo técnico para comprobar proporción y recorte, sin simular un décimo real.
 const muestra=await pagina.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=500;const x=c.getContext('2d');const css=getComputedStyle(document.documentElement);x.fillStyle=css.getPropertyValue('--color-paper').trim();x.fillRect(0,0,1200,500);x.strokeStyle=css.getPropertyValue('--color-burgundy').trim();x.lineWidth=12;x.strokeRect(12,12,1176,476);x.fillStyle=css.getPropertyValue('--color-burgundy').trim();x.font='700 36px Lato';x.textAlign='center';x.fillText('MUESTRA TÉCNICA · NO ES UN DÉCIMO',600,250);return c.toDataURL();});
 const rutaMuestra=path.join(dir,'imagen-tecnica.png');await fs.writeFile(rutaMuestra,Buffer.from(muestra.split(',')[1],'base64'));
 await pagina.getByLabel('Elegir imagen local').setInputFiles(rutaMuestra);await quieto();await pagina.locator('#campana-credito').fill('Muestra técnica');
 for(const f of ['4-5','9-16']) {await formato(f);for(const tema of ['Oscuro','Claro']){await pagina.getByRole('button',{name:tema,exact:true}).click();await guardar('loteria-'+tema.toLowerCase()+'-'+f);}}
 await pagina.getByLabel('Modo de imagen').selectOption('encuadre');await formato('4-5');
 const rango=async(nombre,v)=>{await pagina.getByRole('slider',{name:nombre,exact:true}).fill(String(v));await quieto();};
 await rango('Zoom de imagen',1.8);await rango('Posición vertical de imagen',22);await guardar('encuadre-4-5');
 await formato('9-16');await rango('Zoom de imagen',1.3);await rango('Posición vertical de imagen',78);await guardar('encuadre-9-16');
 await formato('4-5');assert.equal(await pagina.getByRole('slider',{name:'Zoom de imagen',exact:true}).inputValue(),'1.8');assert.equal(await pagina.getByRole('slider',{name:'Posición vertical de imagen',exact:true}).inputValue(),'22');
 await formato('9-16');assert.equal(await pagina.getByRole('slider',{name:'Zoom de imagen',exact:true}).inputValue(),'1.3');assert.equal(await pagina.getByRole('slider',{name:'Posición vertical de imagen',exact:true}).inputValue(),'78');
 casos.push({nombre:'Encuadres independientes al alternar',resultado:'Correcto'});
 const descargas=[];const capturar=async d=>{const nombre='pareja-'+d.suggestedFilename();await d.saveAs(path.join(dir,nombre));descargas.push(nombre);};pagina.on('download',capturar);await pagina.getByRole('button',{name:'Descargar todas (2)',exact:true}).click();await pagina.waitForTimeout(1200);pagina.off('download',capturar);assert.equal(descargas.length,1);assert(descargas[0].endsWith('.zip'));casos.push({nombre:'Descarga de pareja',resultado:'Correcto',descargas});
 await pagina.getByRole('button',{name:'Retirar imagen',exact:true}).click();await rellenar('number','');await rellenar('details','');await rellenar('eyebrow','Bolsa de Caridad');await rellenar('title','Recogida de alimentos');await rellenar('reference','Iglesia de Nuestra Señora de Consolación · Los Terceros');
 for(const f of ['4-5','9-16']){await formato(f);for(const tema of ['Claro','Oscuro']){await pagina.getByRole('button',{name:tema,exact:true}).click();await guardar('caridad-liso-'+tema.toLowerCase()+'-'+f);}}
 await pagina.getByRole('checkbox',{name:'Fondo liso',exact:true}).uncheck();
 for(const f of ['4-5','9-16']){await formato(f);for(const nivel of ['sutil','medio','marcado']){await pagina.getByLabel('Velo',{exact:true}).selectOption(nivel);await guardar('caridad-patrimonio-'+nivel+'-'+f);}}
 await pagina.getByRole('button',{name:'Galería de fondos',exact:true}).click();await pagina.getByRole('button',{name:'Nuestra Señora del Subterráneo · luto',exact:true}).click();await quieto();await guardar('caridad-otro-fondo-9-16');
 await rellenar('title','Una campaña de solidaridad que nos reúne para ayudar a todos');assert.equal((await pagina.locator('#campana-title').inputValue()).length,60);await guardar('lema-60-9-16');
 await formato('4-5');await guardar('lema-60-4-5');
 for(const campo of ['number','details','body','reference','openingHours'])await rellenar(campo,'');await guardar('opcionales-vacios-4-5');await formato('9-16');await guardar('opcionales-vacios-9-16');
 await rellenar('body','Texto que excede la zona segura. '.repeat(200));await quieto();assert(await pagina.getByRole('button',{name:/^Descargar (?:imagen|esta lámina)$/,exact:true}).isDisabled());assert(await pagina.getByRole('button',{name:'Descargar todas (2)',exact:true}).isDisabled());assert.match(await pagina.locator('#campana-avisos').innerText(),/no cabe/);casos.push({nombre:'Exceso de texto bloquea descarga individual y pareja',resultado:'Correcto'});
 const restaurar=pagina.getByRole('button',{name:'Restaurar texto del modelo: Nota breve',exact:true});await restaurar.focus();await pagina.keyboard.press('Enter');assert.equal(await pagina.locator('#campana-body').inputValue(),'');assert(await pagina.locator('#campana-body').evaluate(e=>e===document.activeElement));casos.push({nombre:'Restaurar con teclado devuelve el foco',resultado:'Correcto'});
 await guardar('restaurado-9-16');assert.deepEqual(errores,[]);assert.deepEqual(envios,[]);casos.push({nombre:'Sin errores de página ni envíos de imágenes',resultado:'Correcto'});
 await fs.writeFile(path.join(dir,'resultados.json'),JSON.stringify({casos,errores,envios,limitaciones:['La ficha no proporciona lema, fecha de pieza ni imagen del décimo. Las muestras usan lema y fecha de prueba expresos e imagen técnica. No se certifica una imagen real de lotería.']},null,2));
 const imagenes=casos.filter(c=>c.medidas).map(c=>`<figure><img src="${c.nombre}.png"><figcaption>${c.nombre} · ${c.medidas.join(' × ')}</figcaption></figure>`).join('');
 const css=await fs.readFile('src/styles/variables.css','utf8');const token=n=>css.match(new RegExp('--color-'+n+':\\s*(#[a-f0-9]{6})','i'))[1];
 const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Campaña · hoja de contactos</title><style>body{background:${token('paper')};color:${token('ink')};font:16px sans-serif;margin:24px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}figure{margin:0}img{width:100%;display:block}figcaption{padding:8px 0}</style><h1>Campaña · muestras de prueba</h1><p>Datos orientativos de la ficha. Lema y fecha de prueba; imagen técnica, sin décimo real proporcionado. Descargas mediante el botón real. ${casos.length} comprobaciones.</p><main>${imagenes}</main></html>`;
 await fs.writeFile(path.join(dir,'contactos.html'),html);await pagina.goto(pathToFileURL(path.join(dir,'contactos.html')).href);await pagina.screenshot({path:path.join(dir,'contactos.png'),fullPage:true});
 console.log(JSON.stringify({casos:casos.length,hoja:path.join(dir,'contactos.html')}));
} finally {await navegador.close();}

