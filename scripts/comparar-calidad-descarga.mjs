// Lee la referencia sin modificarla. Genera parejas, recortes al 300 % y métricas por pieza.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const raiz = path.join(process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit'), 'regresion');
const destino = '.orq/calidad-descarga';
await fs.mkdir(path.join(destino,'comparaciones'), { recursive:true });
const tokens = await fs.readFile('src/styles/variables.css','utf8');
const color = n => tokens.match(new RegExp('--color-'+n+':\\s*(#[a-f\\d]+)', 'i'))[1];
const papel=color('paper'), tinta=color('ink');
const rotulo = (texto,w=2160) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="48"><rect width="100%" height="100%" fill="${papel}"/><text x="20" y="32" fill="${tinta}" font-family="sans-serif" font-size="24">${texto}</text></svg>`);
const piezas = (await fs.readdir(path.join(raiz,'referencia'))).filter(n=>n.endsWith('.png'));
assert.equal(piezas.length,38);
const metricas=[];
for(const nombre of piezas) {
  const [antes,despues]=await Promise.all(['referencia','actual'].map(d=>fs.readFile(path.join(raiz,d,nombre))));
  const [a,b]=await Promise.all([antes,despues].map(i=>sharp(i).ensureAlpha().raw().toBuffer({resolveWithObject:true})));
  assert.equal(a.info.width,b.info.width,nombre); assert.equal(a.info.height,b.info.height,nombre);
  let distintos=0,maximo=0,suma=0;
  for(let i=0;i<a.data.length;i+=4) {
    let cambia=false;
    for(let k=0;k<4;k++) { const diferencia=Math.abs(a.data[i+k]-b.data[i+k]); cambia ||= diferencia>0; maximo=Math.max(maximo,diferencia); suma+=diferencia; }
    if(cambia)distintos++;
  }
  // Correlación de traslaciones enteras ±2 px. Una diferencia de suavizado no implica un desplazamiento.
  let mejor={x:0,y:0,error:Infinity};
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++) {
    let error=0,n=0;
    for(let y=8;y<a.info.height-8;y+=7)for(let x=8;x<a.info.width-8;x+=7) {
      const i=(y*a.info.width+x)*4,j=((y+dy)*a.info.width+x+dx)*4;
      for(let k=0;k<3;k++)error+=Math.abs(a.data[i+k]-b.data[j+k]); n+=3;
    }
    error/=n;
    if(error<mejor.error)mejor={x:dx,y:dy,error};
  }
  metricas.push({pieza:nombre.replace('.png',''), ancho:a.info.width,alto:a.info.height,pixelesDistintos:distintos,porcentaje:100*distintos/(a.info.width*a.info.height),diferenciaMaxima:maximo,diferenciaMedia:suma/a.data.length,mejorTraslacion:mejor,shaAntes:createHash('sha256').update(antes).digest('hex'),shaDespues:createHash('sha256').update(despues).digest('hex')});
}
const hash=JSON.parse(await fs.readFile(path.join(raiz,'referencia.json'),'utf8')).hashes;
assert.ok(metricas.every(m=>hash[m.pieza]===m.shaAntes),'La referencia inicial se conserva íntegra');
assert.ok(metricas.every(m=>m.mejorTraslacion.x===0&&m.mejorTraslacion.y===0),'No hay traslación global de las composiciones');
const muestras=['M01-0-4-5','M03-0-4-5','M05-0-9-16','agenda-semana','diaria-1-lunes'];
const filas=[];
for(const nombre of muestras) {
  const archivos=['referencia','actual'].map(d=>path.join(raiz,d,nombre+'.png'));
  const {height}=await sharp(archivos[0]).metadata();
  const dir=path.join(destino,'comparaciones',nombre);await fs.mkdir(dir,{recursive:true});
  await sharp({create:{width:2160,height:height+48,channels:3,background:papel}}).composite([{input:rotulo('ANTES (izquierda) | DESPUÉS (derecha) · '+nombre),left:0,top:0},...await Promise.all(archivos.map(async(input,i)=>({input:await sharp(input).toBuffer(),left:i*1080,top:48})))]).png().toFile(path.join(dir,'antes-despues.png'));
  const pie=height===1920?1664:1126;
  const zonas=[['foto', {left:420,top:200,width:160,height:140}],['escudo',{left:78,top:pie,width:136,height:130}],['filete',{left:80,top:(height===1920?1640:1102)-8,width:160,height:32}],['texto',{left:225,top:pie,width:180,height:124}]];
  for(const [tipo,zona]of zonas) {
    const w=zona.width*3,h=zona.height*3;
    const recortes=await Promise.all(archivos.map(async(input,i)=>({input:await sharp(input).extract(zona).resize(w,h,{kernel:'nearest'}).png().toBuffer(),left:i*w,top:48})));
    await sharp({create:{width:w*2,height:h+48,channels:3,background:papel}}).composite([{input:rotulo(`${tipo} · 300 % · ANTES | DESPUÉS`,w*2),top:0,left:0},...recortes]).png().toFile(path.join(dir,tipo+'-300.png'));
  }
  filas.push(`<article><h2>${nombre}</h2><p>${nombre.startsWith('M01')?'Fotografía principal':nombre.startsWith('M03')?'Zona fotográfica': 'La pieza no lleva fotografía principal: el recorte «foto» muestra su fondo patrimonial'}. Todas las parejas: antes a la izquierda; después a la derecha.</p><a href="comparaciones/${nombre}/antes-despues.png"><img width="720" src="comparaciones/${nombre}/antes-despues.png" alt="${nombre}, antes y después"/></a><p>${zonas.map(([t])=>`<a href="comparaciones/${nombre}/${t}-300.png">${t} al 300 %</a>`).join(' · ')}</p></article>`);
}
await fs.writeFile(path.join(destino,'metricas.json'),JSON.stringify({dimensionesConservadas:'38/38',referenciaIntacta:'38/38',traslacionGlobalCero:'38/38',metricas},null,2));
await fs.writeFile(path.join(destino,'indice.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Calidad de descarga · comparación</title><style>body{background:${papel};color:${tinta};font:16px sans-serif;max-width:1100px;margin:32px auto}table{border-collapse:collapse}td,th{padding:8px;text-align:left;border-bottom:1px solid ${color('line')}}img{max-width:100%;height:auto}a{color:${color('burgundy')}}</style><h1>Calidad de descarga</h1><p>38/38 dimensiones conservadas; 38/38 referencias iniciales intactas; traslación óptima (0,0) en 38/38 piezas. Las métricas se calculan sobre RGBA decodificado, sin confundir los bytes de compresión con cambios visuales. La correlación ±2 px descarta una traslación global; la prueba de motores comprueba además cada posición y fuente del texto en 30 combinaciones.</p><p><a href="metricas.json">Métricas completas</a> · <a href="verificacion.json">Verificación funcional y geometría</a></p>${filas.join('')}<h2>Métricas por pieza</h2><table><tr><th>Pieza</th><th>Dimensiones</th><th>Píxeles distintos</th><th>Diferencia máxima</th><th>Traslación</th></tr>${metricas.map(m=>`<tr><td>${m.pieza}</td><td>${m.ancho} × ${m.alto}</td><td>${m.porcentaje.toFixed(4)} %</td><td>${m.diferenciaMaxima}/255</td><td>(${m.mejorTraslacion.x}, ${m.mejorTraslacion.y})</td></tr>`).join('')}</table></html>`);
console.log(`Dimensiones 38/38; referencia intacta 38/38; traslación cero 38/38; ${muestras.length} parejas y ${muestras.length*4} recortes en ${destino}`);
