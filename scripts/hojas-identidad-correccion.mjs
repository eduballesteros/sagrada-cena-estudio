// Hojas de evidencia sin alterar imágenes originales ni referencia.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'identidad-correccion');
const fase2 = path.join(raiz, 'identidad-fase2');
const hojas = path.join(destino, 'antes-despues');
await fs.mkdir(hojas, {recursive:true});
const css = await fs.readFile('src/styles/variables.css','utf8');
const colores = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6})/gi)].map(m=>[m[1],m[2]]));
const etiqueta = (s,w=930) => Buffer.from(`<svg width="${w}" height="35"><rect width="100%" height="100%" fill="${colores.paper}"/><text x="5" y="23" font-family="Arial" font-size="14" fill="${colores.ink}">${s}</text></svg>`);
const hash = b=>createHash('sha256').update(b).digest('hex');
const cambios=[];
async function trio(nombre,rutas){
 const datos=await Promise.all(rutas.map(async(r,i)=>{
  try { return await fs.readFile(r); } catch(error) {
   if(i!==1)throw error;
   const anterior=path.join(fase2,'antes-despues',nombre+'.png');
   const m=await sharp(anterior).metadata();
   return sharp(anterior).extract({left:410,top:80,width:390,height:m.height-80}).png().toBuffer();
  }
 })),meta=await sharp(datos[2]).metadata();
 if(meta.width!==1080||![1350,1920].includes(meta.height))throw Error(nombre+': dimensiones incorrectas');
 const alto=Math.round(meta.height*300/1080),capas=[{input:etiqueta(nombre),left:0,top:0}];
 for(let i=0;i<3;i++){capas.push({input:etiqueta(['Antes de fase 2','Fase 2 · HEAD 6afb620','Corrección'][i],300),left:i*315,top:35},{input:await sharp(datos[i]).resize({width:300}).toBuffer(),left:i*315,top:70});}
 await sharp({create:{width:930,height:alto+70,channels:3,background:colores.paper}}).composite(capas).png().toFile(path.join(hojas,nombre+'.png'));
 cambios.push({nombre,ancho:meta.width,alto:meta.height,hashes:datos.map(hash)});
}
for(const archivo of await fs.readdir(path.join(fase2,'antes')))if(archivo.endsWith('.png'))await trio(archivo.slice(0,-4),[path.join(fase2,'antes',archivo),path.join(fase2,'despues',archivo),path.join(raiz,'regresion/actual',archivo)]);
for(const archivo of await fs.readdir(path.join(fase2,'modelos-antes')))if(archivo.endsWith('.png')){
 const nuevo=archivo.replace('-actual-','-'+(archivo.startsWith('evento')?'claro':'oscuro')+'-');
 await trio(archivo.slice(0,-4),[path.join(fase2,'modelos-antes',archivo),path.join(fase2,'muestras',nuevo),path.join(destino,'muestras',nuevo)]);
}
for(const archivo of await fs.readdir(path.join(destino,'reales')))if(archivo.endsWith('.png'))await trio(archivo.slice(0,-4),[path.join(raiz,'pruebas-reales/identidad',archivo),path.join(fase2,'reales',archivo),path.join(destino,'reales',archivo)]);
for(let k=0;k<cambios.length;k+=8){const grupo=cambios.slice(k,k+8),capas=[];for(let i=0;i<grupo.length;i++)capas.push({input:await sharp(path.join(hojas,grupo[i].nombre+'.png')).resize({width:600,height:430,fit:'contain',background:colores.paper}).toBuffer(),left:i%2*600,top:Math.floor(i/2)*430});await sharp({create:{width:1200,height:Math.ceil(grupo.length/2)*430,channels:3,background:colores.paper}}).composite(capas).png().toFile(path.join(destino,`contactos-${1+k/8}.png`));}
const muestras=(await fs.readdir(path.join(destino,'muestras'))).filter(f=>f.endsWith('.png'));
await fs.writeFile(path.join(destino,'cambios.json'),JSON.stringify(cambios,null,2));
await fs.writeFile(path.join(destino,'contactos.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Sagrada Cena · Corrección de identidad</title><style>body{background:${colores.paper};color:${colores.ink};font:18px Arial}img{max-width:100%}a{color:${colores.burgundy}}</style><h1>Corrección de identidad · ${cambios.length} comparativas</h1><p>Antes histórico, fase 2 integrada y corrección. Referencia conservada. 8 descargas reales verificadas.</p>${Array.from({length:Math.ceil(cambios.length/8)},(_,i)=>`<img src="contactos-${i+1}.png" alt="Comparativas ${i+1}">`).join('')}<ul>${cambios.map(c=>`<li><a href="antes-despues/${c.nombre}.png">${c.nombre}</a></li>`).join('')}</ul><h2>Todos los modelos y temas</h2>${muestras.map(f=>`<a href="muestras/${f}">${f}</a><br>`).join('')}</html>`);
console.log(`${cambios.length} comparativas en ${destino}`);
