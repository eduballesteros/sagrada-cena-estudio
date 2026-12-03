// Hojas de contactos y manifiesto: nunca modifica la referencia visual.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'identidad-fase2');
const hojas = path.join(destino, 'antes-despues');
await fs.mkdir(hojas, {recursive:true});
const css = await fs.readFile('src/styles/variables.css','utf8');
const colores = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6})/gi)].map(m=>[m[1],m[2]]));
const textoSVG = (texto, ancho, alto=36) => Buffer.from(`<svg width="${ancho}" height="${alto}"><rect width="100%" height="100%" fill="${colores.paper}"/><text x="8" y="24" font-family="Arial" font-size="16" fill="${colores.ink}">${texto}</text></svg>`);
const hash = b => createHash('sha256').update(b).digest('hex');
const cambios = [];
async function pareja(nombre, antes, despues) {
  const [a,b] = await Promise.all([fs.readFile(antes),fs.readFile(despues)]);
  if(a.equals(b)) return;
  const ma=await sharp(a).metadata(), mb=await sharp(b).metadata();
  if(ma.width!==mb.width || ma.height!==mb.height || mb.width!==1080 || ![1350,1920].includes(mb.height)) throw Error('Dimensiones alteradas: '+nombre);
  const alto = Math.round(mb.height*390/1080);
  const aa = await sharp(a).resize({width:390}).toBuffer(), bb=await sharp(b).resize({width:390}).toBuffer();
  await sharp({create:{width:800,height:alto+80,channels:3,background:colores.paper}}).composite([
    {input:textoSVG(nombre,800),left:0,top:0},
    {input:textoSVG('Antes · HEAD',390),left:0,top:36}, {input:textoSVG('Después · fase 2',390),left:410,top:36},
    {input:aa,left:0,top:80},{input:bb,left:410,top:80},
  ]).png().toFile(path.join(hojas,nombre+'.png'));
  cambios.push({nombre,antes:hash(a),despues:hash(b),ancho:mb.width,alto:mb.height});
}
for(const archivo of await fs.readdir(path.join(destino,'antes'))) if(archivo.endsWith('.png')) await pareja(archivo.slice(0,-4),path.join(destino,'antes',archivo),path.join(raiz,'regresion/actual',archivo));
for(const archivo of await fs.readdir(path.join(destino,'modelos-antes'))) if(archivo.endsWith('.png')) await pareja(archivo.slice(0,-4),path.join(destino,'modelos-antes',archivo),path.join(destino,'muestras',archivo.replace('-actual-','-'+(archivo.startsWith('evento')?'claro':'oscuro')+'-')));
for(const archivo of await fs.readdir(path.join(destino,'reales'))) if(archivo.endsWith('.png')) await pareja(archivo.slice(0,-4),path.join(raiz,'pruebas-reales/identidad',archivo),path.join(destino,'reales',archivo));
const muestras=(await fs.readdir(path.join(destino,'muestras'))).filter(a=>a.endsWith('.png'));
for(let inicio=0;inicio<muestras.length;inicio+=12) {
  const grupo=muestras.slice(inicio,inicio+12), capas=[];
  let altoFila=0, y=0;
  for(let i=0;i<grupo.length;i++) {
    const imagen=await sharp(path.join(destino,'muestras',grupo[i])).resize({width:240}).toBuffer();
    const meta=await sharp(imagen).metadata(), x=(i%4)*260;
    if(i%4===0 && i) {y+=altoFila;altoFila=0;}
    capas.push({input:textoSVG(grupo[i].slice(0,-4),260),left:x,top:y},{input:imagen,left:x,top:y+36});
    altoFila=Math.max(altoFila,meta.height+56);
  }
  await sharp({create:{width:1040,height:y+altoFila,channels:3,background:colores.paper}}).composite(capas).png().toFile(path.join(destino,`muestras-${1+inicio/12}.png`));
}
await fs.writeFile(path.join(destino,'cambios.json'),JSON.stringify(cambios,null,2));
const enlaces = cambios.map(c=>`<li><a href="antes-despues/${c.nombre}.png">${c.nombre} · antes/después</a></li>`).join('');
const estilo=`body{font:18px Arial;background:${colores.paper};color:${colores.ink}}img{max-width:100%}a{color:${colores.burgundy}}`;
await fs.writeFile(path.join(destino,'contactos.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Sagrada Cena · Identidad fase 2</title><style>${estilo}</style><h1>Identidad fase 2</h1><p>${cambios.length} comparativas. Referencia conservada. Antes: HEAD 21dd520.</p><ul>${enlaces}</ul><h2>Muestras claro y oscuro</h2>${Array.from({length:Math.ceil(muestras.length/12)},(_,i)=>`<img src="muestras-${i+1}.png" alt="Muestras ${i+1}">`).join('')}</html>`);
console.log(`${cambios.length} comparativas y ${muestras.length} muestras en ${destino}`);
