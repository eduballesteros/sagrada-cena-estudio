// Evidencias fuera del repositorio; un solo navegador y ninguna subida de fotografías.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const antes = process.argv.includes('--antes');
const destino = path.join(raiz, 'identidad-correccion', antes ? 'modelos-antes' : 'muestras');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const errores = [], resultados = [];
pagina.on('pageerror', e => errores.push(String(e)));
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype, texto = proto.fillText, fondo = proto.fillRect;
  proto.fillRect = function(x,y,w,h) {
    if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) this.canvas.tintas = [];
    return fondo.apply(this, arguments);
  };
  proto.fillText = function(valor,x,y) {
    const m = this.measureText(valor);
    const x0 = x - m.actualBoundingBoxLeft, x1 = x + m.actualBoundingBoxRight;
    const y0 = y - m.actualBoundingBoxAscent, y1 = y + m.actualBoundingBoxDescent;
    if (this.canvas.width === 1080 && valor.trim()) {
      const fondo = Array.from(this.getImageData(Math.max(0, Math.min(1079, Math.round((x0+x1)/2))), Math.max(0, Math.min(this.canvas.height-1, Math.round((y0+y1)/2))),1,1).data).slice(0,3);
      (this.canvas.tintas ??= []).push({valor, color:this.fillStyle, fondo, x0,x1,y0,y1});
    }
    return texto.apply(this, arguments);
  };
});
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(150); };
const selector = n => pagina.locator('label').filter({ hasText: new RegExp('^' + n) }).locator('select');
async function guardar(nombre) {
  await quieto();
  const c = await pagina.locator('#lienzo canvas').evaluate(c => ({ datos: c.toDataURL(), ancho:c.width, alto:c.height, tintas:c.tintas }));
  console.log(nombre);
  await fs.writeFile(path.join(destino, nombre + '.png'), Buffer.from(c.datos.split(',')[1], 'base64'));
  resultados.push({ nombre, ancho:c.ancho, alto:c.alto, tintas:c.tintas, avisos:await pagina.locator('#resumen-problemas').count() ? await pagina.locator('#resumen-problemas').innerText() : '' });
}
try {
  for (const [id, nombre] of [['convocatoria','Convocatoria'],['agenda-semanal','Agenda semanal'],['agenda-diaria','Agenda diaria'],['culto-titular','Culto con Titular'],['evento-inscripcion','Evento con inscripción']]) {
    await pagina.goto('http://127.0.0.1:3103');
    await pagina.getByRole('status').filter({ hasText:'Estudio preparado' }).waitFor();
    await pagina.getByRole('button', { name: new RegExp('^'+nombre+' ') }).click();
    await pagina.locator('input[type=date]').first().fill('2026-12-07');
    if (id === 'culto-titular' || id === 'evento-inscripcion') await pagina.getByLabel('Elegir fotografía', { exact:true }).setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
    if (id === 'evento-inscripcion') {
      await pagina.getByLabel('Con autobús · grupo 1', {exact:true}).fill('25 €');
      await pagina.getByLabel('Lugar del evento', {exact:true}).fill('Los Terceros · Sevilla');
    }
    const temas = antes ? ['actual'] : ['claro','oscuro'];
    for (const tema of temas) {
      if (!antes) await pagina.getByRole('button',{name:tema === 'claro'?'Claro':'Oscuro',exact:true}).click();
      const laminas = id === 'agenda-semanal' ? [0,1] : [0];
      for (const lamina of laminas) {
        if (id === 'agenda-semanal') await pagina.getByRole('button',{name:lamina?'2 · Semana':'1 · Portada',exact:true}).click();
        for (const formato of ['agenda-diaria'].includes(id) ? ['9-16'] : id === 'agenda-semanal' ? ['4-5'] : ['4-5','9-16']) {
          if (id === 'evento-inscripcion') await pagina.getByLabel('Formato',{exact:true}).selectOption(formato);
          else if (id === 'culto-titular') await pagina.getByRole('button',{name:formato === '4-5'?'1 · Publicación 4:5':'2 · Historia 9:16',exact:true}).click();
          else if (await selector('Formato').count() && await selector('Formato').isEnabled()) await selector('Formato').selectOption(formato);
          await guardar(`${id}-${lamina}-${tema}-${formato}`);
        }
      }
    }
  }
  if (!antes) {
    await pagina.goto('http://127.0.0.1:3103');
    await pagina.getByRole('status').filter({ hasText:'Estudio preparado' }).waitFor();
    await pagina.getByLabel('Elegir fotografía', {exact:true}).setInputFiles('public/images/titulares/encarnacion/imagen-2026.webp');
    for (const [id, variantes] of [['M01',2],['M02',3],['M02B',1],['M03',4],['M04',1],['M05',3],['M06',1]]) {
      await selector('Plantilla oficial').selectOption(id);
      await pagina.locator('#texto-title').fill(id === 'M07' ? 'Agenda diaria' : 'Sagrada Cena');
      for (let variante=0; variante<variantes; variante++) {
        await selector('Variante').selectOption(String(variante));
        for (const [campo,valor] of Object.entries({eyebrow:'Vida de hermandad',body:'Oración, tradición y patrimonio compartidos.',details:'7 de diciembre | 20:00 h',reference:'Los Terceros · Sevilla',rows:'Lunes | Primer acto\nMartes | Segundo acto',cta:'sagradacenadesevilla.org'})) {
          if (await pagina.locator('#texto-'+campo).count()) await pagina.locator('#texto-'+campo).fill(valor);
        }
        for (const tema of ['claro','oscuro']) {
          await pagina.getByRole('button',{name:tema === 'claro'?'Claro':'Oscuro',exact:true}).click();
          for (const formato of id === 'M06' || id === 'M07' ? ['9-16'] : id === 'M02' && variante === 2 ? ['4-5'] : ['4-5','9-16']) {
            if (await selector('Formato').isEnabled()) await selector('Formato').selectOption(formato);
            await guardar(`${id}-${variante}-${tema}-${formato}`);
          }
        }
      }
    }
  }
} finally { await navegador.close(); }
await fs.writeFile(path.join(destino,'resultados.json'), JSON.stringify({resultados,errores},null,2));
if (errores.length) throw new Error(errores.join('\n'));
if (!antes) {
  const luminancia = rgb => rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const fuera = [], contrastes = new Map();
  for (const pieza of resultados) for (const tinta of pieza.tintas ?? []) {
    const a=luminancia(tinta.color.slice(1).match(/../g).map(v=>parseInt(v,16))), b=luminancia(tinta.fondo);
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    contrastes.set(tinta.color+'/'+tinta.fondo,{color:tinta.color,fondo:tinta.fondo,ratio});
    if(tinta.x0<79.5 || tinta.x1>1000.5 || tinta.y0<(pieza.alto===1350?71.5:249.5) || tinta.y1>(pieza.alto===1350?1278.5:1580.5)) fuera.push({pieza:pieza.nombre,texto:tinta.valor});
  }
  const pares=[...contrastes.values()], dudosos=pares.filter(c=>c.ratio<4.5);
  await fs.writeFile(path.join(destino,'../validacion.json'),JSON.stringify({fuera,dudosos,contrastes:pares,minimo:Math.min(...pares.map(c=>c.ratio))},null,2));
  if(fuera.length || dudosos.length) throw Error(`Revisar ${fuera.length} tintas fuera de zona y ${dudosos.length} contrastes.`);
}
console.log(`${resultados.length} muestras en ${destino}`);

