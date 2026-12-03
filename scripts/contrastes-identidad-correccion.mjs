// Límites conservadores sobre fotografía blanca/negra; colores leídos de los tokens.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const css=await fs.readFile('src/styles/variables.css','utf8');
const p=Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6})/gi)].map(m=>[m[1],m[2].slice(1).match(/../g).map(c=>parseInt(c,16))]));
const mezclar=(a,b,t)=>a.map((v,i)=>Math.round(v*t+b[i]*(1-t)));
const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const casos=[];
function caso(nombre,tinta,fondo){const a=lum(p[tinta]),b=lum(fondo);casos.push({nombre,tinta,fondo,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)});}
for(const [nivel,imagen,velo,foto] of [['sutil',.12,.88,.96],['medio',.24,.78,.88],['marcado',.40,.65,.80]]){
 for(const extremo of ['burgundy-band','burgundy-deep'])for(const tinta of ['white','gold-light','on-dark','on-dark-muted'])caso(`Patrimonio ${nivel} ${extremo}`,tinta,mezclar(p[extremo],mezclar([255,255,255],p['burgundy-band'],imagen),velo));
 const alfa=Math.round(foto*255)/255;
 for(const tinta of ['white','gold-light'])caso(`Microcabecera oscura ${nivel}`,tinta,mezclar(p['burgundy-deep'],[255,255,255],alfa));
 caso(`Microcabecera clara ${nivel}`,'burgundy',mezclar(p.paper,[0,0,0],alfa));
 const inicio=alfa+(1-alfa)*(.42-.3)/(.62-.3);
 for(const tinta of ['burgundy','ink','muted'])caso(`Foto clara desde 42% ${nivel}`,tinta,mezclar(p.paper,[0,0,0],inicio));
 for(const tinta of ['white','gold-light','on-dark','on-dark-muted'])caso(`Foto oscura desde 42% ${nivel}`,tinta,mezclar(p['burgundy-deep'],[255,255,255],inicio));
}
for(const fondo of ['paper','wash'])for(const tinta of ['burgundy','ink','muted'])caso(fondo,tinta,p[fondo]);
for(const fondo of ['burgundy-deep','burgundy-darker','dark-2'])for(const tinta of ['white','gold-light','on-dark','on-dark-muted'])caso(fondo,tinta,p[fondo]);
const dudosos=casos.filter(c=>c.ratio<4.5),resultado={metodo:'Composición sRGB cuantizada; extremos conservadores antes de pintar texto. Ornamentos excluidos.',casos,dudosos,minimo:Math.min(...casos.map(c=>c.ratio))};
await fs.writeFile(path.join(os.tmpdir(),'estudio-redes-audit/identidad-correccion/contrastes.json'),JSON.stringify(resultado,null,2));
console.log(JSON.stringify({casos:casos.length,minimo:resultado.minimo,dudosos},null,2));
if(dudosos.length)process.exitCode=1;
