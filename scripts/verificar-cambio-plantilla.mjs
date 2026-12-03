// Recorrido headless del descarte, foco, teclado y edición desde el lienzo.
import fs from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const dir=path.join(os.tmpdir(),'estudio-redes-audit','cambio-plantilla');await fs.mkdir(dir,{recursive:true});
const {chromium}=await import(pathToFileURL(path.join(os.tmpdir(),'estudio-redes-audit/node_modules/playwright/index.mjs')));
const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const resultados=[],capturas=[],errores=[],subidas=[];
p.on('pageerror',e=>errores.push(String(e)));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())&&!r.url().includes('/__nextjs'))subidas.push(r.url())});
const boton=n=>p.getByRole('button',{name:n,exact:true});const sel=n=>p.locator('label').filter({hasText:new RegExp('^'+n)}).locator('select');
async function abrir(){await p.goto('http://127.0.0.1:3103');await p.getByRole('status').filter({hasText:'Estudio preparado'}).waitFor();}
async function quieto(){await p.waitForTimeout(160);}
async function confirmar(){await p.getByRole('button',{name:/^Descartar y cambiar a /}).click();await quieto();}
async function sinDialogo(){await quieto();assert.equal(await p.getByRole('dialog').count(),0);}
async function captura(n){await p.screenshot({path:path.join(dir,n+'.png')});capturas.push(n);}
async function dialogo(disparador,n){
 const d=p.getByRole('dialog');await d.waitFor();const r=await d.boundingBox();const vp=p.viewportSize();assert(r.x>=0&&r.y>=0&&r.x+r.width<=vp.width+1&&r.y+r.height<=vp.height+1,n+': fuera de pantalla');
 assert.equal(await boton('Conservar mi trabajo').evaluate(e=>e===document.activeElement),true);
 assert(await d.getAttribute('aria-labelledby'));assert(await d.getAttribute('aria-describedby'));
 await p.keyboard.press('Shift+Tab');assert(await d.evaluate(e=>e.contains(document.activeElement)));await p.keyboard.press('Tab');assert(await d.evaluate(e=>e.contains(document.activeElement)));
 await captura(n);await p.keyboard.press('Escape');await sinDialogo();assert(await disparador.evaluate(e=>e===document.activeElement),n+': foco tras Escape');
}
const modelos=['campana','cronica','domingo-oracion','evento-inscripcion','evento-externo','culto-titular','convocatoria','agenda-semanal','agenda-diaria'];
try{
 for(const ancho of [1440,390]){
  await p.setViewportSize({width:ancho,height:ancho===390?844:1000});
  for(const id of modelos){
   console.log(ancho,id);await abrir();await p.locator('#modelo-'+id).click();await quieto();
   const especial=await boton('Volver a la galería').count();
   if(especial){await boton('Volver a la galería').click();await sinDialogo();await p.locator('#modelo-'+id).click();await quieto();}
   else{await p.locator('#modelo-campana').click();await sinDialogo();await boton('Volver a la galería').click();await p.locator('#modelo-'+id).click();await quieto();}
   // Se elige un campo textual con identificador, sin alterar fechas ni ficheros.
   const campos=p.locator('input[id]:not([type]),input[id][type=text],textarea[id]');let c;
   for(const candidato of await campos.all())if(await candidato.isVisible()){c=candidato;break;}
   assert(c,id+': sin campo');const original=await c.inputValue();await c.fill('Trabajo de prueba');await quieto();
   const disparador=especial?boton('Volver a la galería'):p.locator('#modelo-campana');
   await disparador.click();await dialogo(disparador,`${ancho}-${id}`);assert.equal(await c.inputValue(),'Trabajo de prueba');
   await disparador.click();await boton('Conservar mi trabajo').click();assert.equal(await c.inputValue(),'Trabajo de prueba');assert(await disparador.evaluate(e=>e===document.activeElement));
   // Restituir exactamente el original vuelve a permitir el cambio directo.
   await c.fill(original);await disparador.click();await sinDialogo();
   if(!especial)await boton('Volver a la galería').click();
   await p.locator('#modelo-'+id).click();await quieto();
   const nuevo=p.locator('#'+await c.getAttribute('id'));await nuevo.fill('Descartar este texto');
   const reiniciar=boton('Empezar de nuevo');await reiniciar.click();await p.getByRole('dialog').waitFor();await confirmar();assert.notEqual(await nuevo.inputValue(),'Descartar este texto');
   await nuevo.fill('Cambio final');const salida=especial?boton('Volver a la galería'):p.locator('#modelo-campana');await salida.click();await confirmar();
   resultados.push({ancho,modelo:id,sinCambios:true,conservar:true,escape:true,foco:true,descartar:true,reiniciar:true});
  }
  await abrir();await sel('Plantilla oficial').selectOption('M03');await sinDialogo();await p.locator('#texto-title').fill('Trabajo libre');await sel('Plantilla oficial').selectOption('M04');await dialogo(sel('Plantilla oficial'),`${ancho}-plantilla`);assert.equal(await sel('Plantilla oficial').inputValue(),'M03');
  await sel('Variante').selectOption('1');await dialogo(sel('Variante'),`${ancho}-variante`);await sel('Variante').selectOption('1');await confirmar();assert.equal(await sel('Variante').inputValue(),'1');assert.equal(await p.locator('#texto-title').inputValue(),'');
  // P04 mantiene su salto de foco y el estado al alternar las vistas móviles.
  await p.locator('#texto-title').fill('Texto desde el lienzo');if(ancho===390){await boton('Revisar').click();assert(await boton('Empezar de nuevo').isVisible());await boton('Empezar de nuevo').click();await dialogo(boton('Empezar de nuevo'),`${ancho}-reinicio-revisar`);}await p.locator('#lienzo button[data-campo="texto-title"]').click();await quieto();assert(await p.locator('#texto-title').evaluate(e=>e===document.activeElement));
  resultados.push({ancho,plantillas:true,variantes:true,lienzo:true});
  for(const id of ['campana','domingo-oracion','evento-externo']){
   await abrir();await p.locator('#modelo-'+id).click();await quieto();
   const visual=sel('Variante visual');const otro=await visual.inputValue()==='claro'?'oscuro':'claro';await visual.selectOption(otro);await sinDialogo();
   let campo;for(const c of await p.locator('input[id]:not([type]),textarea[id]').all())if(await c.isVisible()){campo=c;break;}
   await campo.fill('Variante con trabajo');const volver=otro==='claro'?'oscuro':'claro';await visual.selectOption(volver);await dialogo(visual,`${ancho}-${id}-visual`);await visual.selectOption(volver);await confirmar();assert.equal(await visual.inputValue(),volver);assert.notEqual(await campo.inputValue(),'Variante con trabajo');
   resultados.push({ancho,modelo:id,varianteVisual:true});
  }
  await abrir();await p.locator('#modelo-evento-inscripcion').click();const variante=sel('Variante del evento');await variante.selectOption('entrada');await sinDialogo();await p.locator('#evento-titulo').fill('Evento editado');await variante.selectOption('inscripcion');await dialogo(variante,`${ancho}-evento-variante`);await variante.selectOption('inscripcion');await confirmar();assert.equal(await variante.inputValue(),'inscripcion');
 }
 assert.deepEqual(errores,[]);assert.deepEqual(subidas,[]);
}finally{
 await fs.writeFile(path.join(dir,'resultados.json'),JSON.stringify({resultados,errores,subidas,capturas},null,2));await fs.writeFile(path.join(dir,'hoja.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Cambio de plantilla · evidencias</title><h1>Cambio de plantilla · Sagrada Cena</h1><p>${resultados.length} recorridos completados. Escritorio y 390 px, movimiento reducido. Sin lector de pantalla ni dispositivo físico.</p><pre>${JSON.stringify({resultados,errores,subidas},null,2)}</pre>${['antes-escritorio','antes-movil',...capturas].map(n=>`<h2>${n}</h2><img style="max-width:100%" src="${n}.png" alt="${n}">`).join('')}</html>`);await b.close();
}
