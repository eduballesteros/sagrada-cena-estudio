// Descargas reales, resolución, filtros, caché y geometría antes/después, sin subir fotografías.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import sharp from 'sharp';

const destino = '.orq/calidad-descarga';
await fs.mkdir(destino, { recursive: true });
const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const resultados = [], errores = [], subidas = [];
const comprobar = (condicion, mensaje) => { assert.ok(condicion, mensaje); resultados.push(mensaje); };
pagina.on('pageerror', e => errores.push(e.message));
pagina.on('request', r => { if (['POST', 'PUT', 'PATCH'].includes(r.method()) && !r.url().includes('/__nextjs')) subidas.push(r.url()); });
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('#lienzo[aria-busy], #lienzo [aria-busy]')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(100); };
const abrir = async () => { await pagina.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103'); await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 }); };
const pequena = await sharp({ create: { width: 120, height: 160, channels: 3, background: '#8b0000' } }).png().toBuffer();
const exif = await Promise.all([6,8].map(async orientacion => ({ orientacion, bytes: [...await sharp({ create: { width: 80, height: 120, channels: 3, background: '#c5a059' } }).withMetadata({ orientation: orientacion }).jpeg().toBuffer()] })));
const exifGrande = [...await sharp({ create: { width: 7000, height: 8, channels: 3, background: '#8b0000' } }).withMetadata({ orientation: 6 }).jpeg().toBuffer()];
async function descarga(nombre, w, h, jpg = true) {
  await quieto();
  const boton = pagina.getByRole('button', { name: jpg ? 'Descargar JPG para Instagram (alta calidad)' : /^Descargar PNG/ });
  comprobar(await boton.isEnabled(), nombre + ': descarga habilitada; ' + await pagina.locator('[role="alert"], [id$="avisos"]').allTextContents());
  const [archivo] = await Promise.all([pagina.waitForEvent('download'), boton.click()]);
  const fichero = path.join(destino, nombre + (jpg ? '.jpg' : '.png'));
  await archivo.saveAs(fichero);
  const bytes = await fs.readFile(fichero), meta = await sharp(bytes).metadata();
  comprobar(meta.format === (jpg ? 'jpeg' : 'png') && meta.width === w && meta.height === h && archivo.suggestedFilename().endsWith(jpg ? '.jpg' : '.png'), nombre + ': tipo, extensión y dimensiones');
  if (!jpg) {
    const lienzo = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
    const pixeles = await sharp(bytes).ensureAlpha().raw().toBuffer();
    const previa = await sharp(Buffer.from(lienzo.split(',')[1], 'base64')).ensureAlpha().raw().toBuffer();
    comprobar(pixeles.equals(previa), nombre + ': píxeles PNG iguales a la vista previa');
  }
}
try {
  await abrir();
  await pagina.getByRole('button', { name: 'Abrir composición libre', exact: true }).click();
  await pagina.locator('#texto-title').fill('Prueba de nitidez');
  await pagina.locator('input[type=file][accept*=image]').first().setInputFiles({ name: 'pequena.png', mimeType: 'image/png', buffer: pequena });
  await quieto();
  comprobar(await pagina.getByRole('status').filter({ hasText: 'Puedes descargar igualmente' }).isVisible(), 'Libre: aviso con fotografía pequeña');
  await descarga('libre-4-5', 1080, 1350);
  await descarga('libre-png', 1080, 1350, false);
  const formato = pagina.locator('label').filter({ hasText: /^Formato/ }).locator('select');
  await formato.selectOption('9-16');
  await descarga('libre-9-16', 1080, 1920);
  await pagina.getByRole('button', { name: 'Usar Encarnación · archivo', exact: true }).click();
  await pagina.getByText('Nuestra Señora de la Encarnación · octubre de 2026', { exact: true }).waitFor();
  await quieto();
  await pagina.locator('label').filter({ hasText: /^Zoom/ }).locator('input').fill('1.5');
  await quieto();
  await pagina.setViewportSize({ width: 1440, height: 2400 });
  const posicion = pagina.locator('label').filter({ hasText: /^Posición vertical/ }).locator('input');
  await posicion.fill('50');
  await quieto();
  await pagina.waitForTimeout(150);
  const inicial = await posicion.inputValue();
  await pagina.locator('#lienzo canvas').scrollIntoViewIfNeeded();
  const caja = await pagina.locator('#lienzo canvas').boundingBox();
  await pagina.mouse.move(caja.x + caja.width * .5, caja.y + caja.height * .25);
  await pagina.mouse.down();
  await pagina.waitForTimeout(100);
  await pagina.mouse.move(caja.x + caja.width * .6, caja.y + caja.height * .35, { steps: 24 });
  await pagina.mouse.up(); await quieto();
  const arrastre = { inicial, final:await posicion.inputValue(), caja, punto:await pagina.evaluate(({x,y})=>document.elementFromPoint(x,y)?.outerHTML.slice(0,200),{x:caja.x+caja.width*.5,y:caja.y+caja.height*.25}) };
  if(arrastre.final===inicial) await pagina.screenshot({path:path.join(destino,'arrastre-fallo.png')});
  comprobar(arrastre.final !== inicial, 'Arrastre real: cambia el encuadre con fotografía de archivo y zoom; ' + JSON.stringify(arrastre));
  await pagina.setViewportSize({ width: 1440, height: 1100 });

  for (const modelo of ['agenda-culto', 'evento-externo', 'campana', 'domingo-oracion', 'evento-inscripcion', 'cronica']) {
    await abrir(); await pagina.locator('#modelo-' + modelo).click();
    const fecha = pagina.locator('input[type=date]').first();
    if (await fecha.count()) await fecha.fill('2026-12-08');
    if (modelo === 'agenda-culto') {
      await pagina.locator('#agenda-culto-anadir').click();
      for (const hora of await pagina.locator('[id^="programa-agenda-"][id$="-hora"]').all()) await hora.fill('20:00');
      for (const descripcion of await pagina.locator('[id^="programa-agenda-"][id$="-descripcion"]').all()) await descripcion.fill('Santa Misa');
    }
    if (modelo === 'cronica') await pagina.locator('#cronica-titulo').fill('Prueba de nitidez');
    else if (modelo === 'evento-inscripcion') await pagina.locator('label').filter({ hasText: /^Título del evento/ }).locator('input,textarea').fill('Prueba de nitidez');
    else if (modelo !== 'agenda-culto') {
      const titulo = pagina.locator('#' + ({ 'evento-externo': 'externo', campana: 'campana', 'domingo-oracion': 'domingo' }[modelo]) + '-title');
      if (await titulo.count()) await titulo.fill('Prueba de nitidez');
      if (modelo === 'domingo-oracion') await pagina.locator('#domingo-body').fill('Oración de prueba.');
    }
    const foto = pagina.locator('input[type=file][accept*=image]').first();
    if (await foto.count() && modelo !== 'domingo-oracion') await foto.setInputFiles({ name: 'pequena.png', mimeType: 'image/png', buffer: pequena });
    await quieto();
    if (modelo !== 'domingo-oracion') comprobar(await pagina.getByRole('status').filter({ hasText: 'Puedes descargar igualmente' }).isVisible(), modelo + ': aviso informativo');
    const h = await pagina.locator('#lienzo canvas').evaluate(c => c.height);
    await descarga(modelo, 1080, h);
  }

  // Carga aislada de módulos TS reales y de HEAD; no requiere una ruta de pruebas en la aplicación.
  const pruebas = await navegador.newPage();
  await pruebas.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103');
  await pruebas.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  const imports = {};
  const archivos = (await fs.readdir('src/components/social-studio')).filter(n => n.endsWith('.ts'));
  for (const version of ['antes', 'despues']) for (const n of archivos) {
    let fuente;
    try { fuente = version === 'antes' ? execFileSync('git', ['show', 'HEAD:src/components/social-studio/' + n], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) : await fs.readFile('src/components/social-studio/' + n, 'utf8'); } catch { continue; }
    // Los hooks no se ejecutan en estas pruebas de motores; se conserva el decodificador local.
    if (n === 'imagenes-locales.ts') fuente = fuente.replace("import { useEffect, useRef } from 'react';", 'const useEffect = () => {}; const useRef = () => {};');
    let codigo = ts.transpileModule(fuente, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
    codigo = codigo.replace(/from ['"]\.\/([^'"]+)['"]/g, `from '${version}/$1'`);
    imports[version + '/' + n.replace(/\.ts$/, '')] = 'data:text/javascript;base64,' + Buffer.from(codigo).toString('base64');
  }
  await pruebas.addScriptTag({ type: 'importmap', content: JSON.stringify({ imports }) });
  const motor = await pruebas.evaluate(async ({ exif, exifGrande }) => {
    const despues = await import('despues/render'), antes = await import('antes/render');
    const remuestreo = await import('despues/remuestreo'), filtros = await import('despues/filtros');
    const modelo = await import('despues/model');
    const imagenes = await import('despues/imagenes-locales');
    const orientaciones=[];
    for (const {orientacion,bytes} of exif) {
      const archivo=new File([new Uint8Array(bytes)],'orientada.jpg',{type:'image/jpeg'});
      const imagen=await imagenes.localImage(archivo);
      orientaciones.push({orientacion,ancho:imagen.naturalWidth,alto:imagen.naturalHeight,originalConservado:imagenes.archivoImagen(imagen)===archivo});
      imagenes.liberarImagen(imagen);
    }
    const archivoGrande=new File([new Uint8Array(exifGrande)],'orientada-grande.jpg',{type:'image/jpeg'});
    const grande=await imagenes.localImage(archivoGrande);
    orientaciones.push({orientacion:6,ancho:grande.naturalWidth,alto:grande.naturalHeight,originalConservado:imagenes.archivoImagen(grande)===archivoGrande,reducida:true});
    imagenes.liberarImagen(grande);
    const abrir = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
    const crest = await abrir('/images/institucional/escudo.webp'), parish = await abrir('/images/institucional/emblema-parroquia-san-roman.webp');
    const texture = await abrir('/images/fondos/damasco-burdeos.webp'), photo = await abrir('/images/titulares/encarnacion/imagen-2026.webp');
    const css = getComputedStyle(document.documentElement);
    const fuentes = { display: css.getPropertyValue('--font-serif').trim(), text: css.getPropertyValue('--font-sans').trim(), editorial: css.getPropertyValue('--font-editorial').trim() };
    await document.fonts.ready;
    const activos = { crest, parish, texture, photo }, paleta = despues.readPalette(document.documentElement);
    const geometria = [];
    const proto = CanvasRenderingContext2D.prototype, fillText = proto.fillText, drawImage = proto.drawImage;
    const tintas = new WeakMap();
    let objetivo, traza;
    proto.fillText = function(t,x,y,...otros) {
      const tinta={t,x,y,fuente:this.font,espaciado:this.letterSpacing || '0px'};
      tintas.set(this.canvas,tinta);
      if(this.canvas===objetivo)traza.push(tinta);
      return fillText.call(this,t,x,y,...otros);
    };
    proto.drawImage = function(imagen,...args) {
      const tinta=tintas.get(imagen);
      if(this.canvas===objetivo && tinta && args.length===2)traza.push({...tinta,x:tinta.x+args[0],y:tinta.y+args[1]});
      return drawImage.call(this,imagen,...args);
    };
    // Las coordenadas de cada texto son una evidencia más fuerte de composición que una diferencia de píxeles.
    for (const [id, cantidad] of [['M01',2],['M02',3],['M02B',1],['M03',4],['M04',1],['M05',3],['M06',1],['M07',1]]) for(let v=0;v<cantidad;v++) for(const format of id==='M06'||id==='M07'?['9-16']:['4-5','9-16']) {
      const texto = { ...modelo.emptyText, eyebrow: 'PRUEBA', title: 'Prueba de composición', body: 'Contenido de prueba: oración, tradición y patrimonio.', details: 'Fecha aprobada | 20:00', reference: 'Texto de referencia', rows: 'Lunes | Primer acto\nMartes | Segundo acto', cta: 'sagradacenadesevilla.org', number: '02 | 04' };
      const pieza = { template:id,variant:v,format,text:texto,zoom:1,positionX:50,positionY:50,opacity:.88,credit:'Autoría de prueba' };
      const trazas=[];
      for (const modulo of [antes,despues]) {
        const c = document.createElement('canvas'); c.getContext('2d',{alpha:false,colorSpace:'srgb'});
        objetivo=c; traza=[];
        modulo.renderComposition(c,pieza,activos,paleta,fuentes); trazas.push(traza);
      }
      const distintas=trazas[0].findIndex((t,i)=>JSON.stringify(t)!==JSON.stringify(trazas[1][i]));
      geometria.push({ pieza:`${id}-${v}-${format}`, textos:trazas[0].length, identicos:JSON.stringify(trazas[0])===JSON.stringify(trazas[1]), ...(distintas>=0?{diferencia:[trazas[0][distintas],trazas[1][distintas]]}:{}) });
    }
    proto.fillText=fillText;proto.drawImage=drawImage;
    const c=document.createElement('canvas'); c.width=c.height=64;
    const ctx=c.getContext('2d'), fuente=await abrir(photo.src);
    let creados=0; const crear=document.createElement.bind(document);
    document.createElement=function(n,...args) { if(n==='canvas')creados++; return crear(n,...args); };
    const tiempos=[];
    for(let i=0;i<60;i++) { const t=performance.now(); remuestreo.dibujarImagenNitida(ctx,fuente,i,0,fuente.naturalWidth-60,fuente.naturalHeight,0,0,64,64); tiempos.push(performance.now()-t); if(i===0)creados=-creados; }
    document.createElement=crear;
    // Una fuente sintética fuerza el respaldo sin alterar la capacidad nativa del navegador.
    const pixel=document.createElement('canvas'); pixel.width=pixel.height=1;
    const p=pixel.getContext('2d'); p.fillStyle='rgba(128,64,32,0.5)';p.fillRect(0,0,1,1);
    const img=await abrir(pixel.toDataURL());
    Object.defineProperty(ctx,'filter',{value:undefined,configurable:true});
    const gris=filtros.imagenFiltrada(ctx,img,1.8), datos=[...gris.getContext('2d').getImageData(0,0,1,1).data];
    const mismo=gris===filtros.imagenFiltrada(ctx,img,1.8);
    const tipografia=[];
    for(const familia of [fuentes.display,fuentes.editorial]) {
      const a=document.createElement('canvas'),b=document.createElement('canvas'); a.width=b.width=1000;a.height=b.height=130;
      for(const [i,lienzo] of [a,b].entries()) { const cx=lienzo.getContext('2d');cx.font=`400 64px ${familia}`;cx.letterSpacing='2px';if(i)cx.textRendering='geometricPrecision';cx.fillText('Sagrada Cena · ÁÉÍÓÚÑ',20,90); }
      tipografia.push({familia,iguales:a.toDataURL()===b.toDataURL()});
    }
    const {pintarTexto}=await import('despues/texto-lienzo');
    const referencia=document.createElement('canvas'), opaco=document.createElement('canvas');
    referencia.width=opaco.width=600;referencia.height=opaco.height=120;
    const textos=[referencia.getContext('2d',{alpha:true}),opaco.getContext('2d',{alpha:false})];
    for(const [i,cx]of textos.entries()) {cx.fillStyle=paleta['burgundy-band'];cx.fillRect(0,0,600,120);cx.font=`italic 400 35px ${fuentes.editorial}`;cx.fillStyle=paleta.white;if(i)pintarTexto(cx,'Sagrada Cena · Sevilla',20,70);else cx.fillText('Sagrada Cena · Sevilla',20,70);}
    const rgba=textos.map(cx=>cx.getImageData(0,0,600,120).data);
    let diferenciaTexto=0;
    for(let i=0;i<rgba[0].length;i++)diferenciaTexto=Math.max(diferenciaTexto,Math.abs(rgba[0][i]-rgba[1][i]));
    const renders=[], lienzo=document.createElement('canvas');
    for(let i=0;i<24;i++) { const t=performance.now(); despues.renderComposition(lienzo,{template:'M01',variant:0,format:'9-16',text:{...modelo.emptyText,title:'Prueba de encuadre'},zoom:1.5,positionX:50,positionY:i*4,opacity:.88,credit:''},activos,paleta,fuentes);renders.push(performance.now()-t); }
    return { geometria, orientaciones, diferenciaTexto, contexto:lienzo.getContext('2d').getContextAttributes(), renderCompleto:{mediaMs:renders.reduce((a,b)=>a+b)/renders.length,maximoMs:Math.max(...renders)}, cache: { balanceCreaciones:creados, primerMs:tiempos[0], maximoCalienteMs:Math.max(...tiempos.slice(1)), mediaCalienteMs:tiempos.slice(1).reduce((a,b)=>a+b)/59 }, filtro:{datos,mismo}, tipografia, heraldica:{escudo:[crest.naturalWidth,crest.naturalHeight],emblema:[parish.naturalWidth,parish.naturalHeight]} };
  }, {exif,exifGrande});
  await fs.writeFile(path.join(destino,'motor.json'),JSON.stringify(motor,null,2));
  comprobar(motor.geometria.every(p=>p.identicos), 'Geometría: 30/30 combinaciones conservan textos, coordenadas, fuentes y espaciado');
  comprobar(motor.cache.balanceCreaciones < 0, 'Caché: 59 cambios de recorte sin crear lienzos adicionales');
  comprobar(motor.filtro.mismo && motor.filtro.datos[0]===motor.filtro.datos[1] && motor.filtro.datos[1]===motor.filtro.datos[2] && motor.filtro.datos[3]===128, 'Respaldo de filtro: gris, brillo, alfa y reutilización');
  comprobar(motor.orientaciones.every(i=>i.originalConservado && (i.reducida ? i.ancho===7&&i.alto===6336 : i.ancho===120&&i.alto===80)), 'EXIF: orientaciones 6 y 8, reducción y original de proyecto conservado');
  comprobar(motor.contexto.alpha===false && motor.contexto.colorSpace==='srgb', 'Contexto opaco sRGB explícito');
  comprobar(motor.diferenciaTexto<=1, 'Texto opaco sin franjas RGB: diferencia máxima de un nivel frente al suavizado original');
  comprobar(errores.length===0, 'Sin errores de navegador');
  comprobar(subidas.length===0, 'Sin subidas de fotografías');
  await fs.writeFile(path.join(destino,'verificacion.json'), JSON.stringify({ resultados, motor, errores, subidas },null,2));
  console.log(`${resultados.length}/${resultados.length} comprobaciones correctas; evidencia en ${destino}/verificacion.json`);
} finally { await navegador.close(); }
