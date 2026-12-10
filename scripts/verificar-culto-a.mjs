// Dirección A: medidas, matriz editorial, descargas, contraste e interacción real.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = process.env.CULTO_DESTINO || path.join(raiz, 'culto-a');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'reduce' });
const resultados = [], muestras = [], errores = [], subidas = [];
pagina.on('pageerror', e => errores.push(String(e)));
pagina.on('request', r => { if (!['GET', 'HEAD'].includes(r.method()) && !r.url().includes('/__nextjs')) subidas.push(r.url()); });
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype, pintar = proto.fillText, fondo = proto.fillRect;
  const gradiente = proto.createLinearGradient;
  proto.createLinearGradient = function(...coordenadas) {
    const g = gradiente.apply(this, coordenadas), parada = g.addColorStop;
    g.registro = { coordenadas, paradas: [] };
    g.addColorStop = function(posicion, color) { g.registro.paradas.push({ posicion, color }); return parada.call(this, posicion, color); };
    return g;
  };
  proto.fillRect = function(x, y, w, h) {
    if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) { this.canvas.tintas = []; this.canvas.velos = []; }
    if (this.fillStyle.registro) this.canvas.velos.push(this.fillStyle.registro);
    return fondo.apply(this, arguments);
  };
  proto.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    (this.canvas.tintas ??= []).push({ valor, tracking: this.letterSpacing, fuente: this.font, color: this.fillStyle, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent });
    return pintar.apply(this, arguments);
  };
});
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('#lienzo[aria-busy], #lienzo [aria-busy]')?.getAttribute('aria-busy') === 'false'); await pagina.waitForTimeout(70); };
const campo = id => pagina.locator('#texto-' + id);
const boton = () => pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ });
const lamina = async f => { await pagina.getByRole('button', { name: f === '4-5' ? '1 · Publicación 4:5' : '2 · Historia 9:16', exact: true }).click(); await quieto(); };
async function datos() {
  await quieto();
  return pagina.locator('#lienzo canvas').evaluate(c => ({ ancho: c.width, alto: c.height, tintas: c.tintas, velos: c.velos, png: c.toDataURL() }));
}
function segura(d) {
  assert.equal(d.ancho, 1080);
  for (const t of d.tintas) assert.ok(t.x0 >= 79.9 && t.x1 <= 1000.1 && t.y0 >= (d.alto === 1350 ? 71.9 : 249.9) && t.y1 <= (d.alto === 1350 ? 1278.1 : 1816.1), JSON.stringify(t));
  const historia = d.alto === 1920;
  const cabecera = d.velos.find(v => v.coordenadas[1] === 0 && v.coordenadas[3] === (historia ? 420 : 220));
  assert.ok(cabecera, 'Cabecera continua desde y=0');
  assert.equal(cabecera.paradas.length, historia ? 6 : 5);
  assert.ok(cabecera.paradas.at(-1).color.endsWith('00'));
  const inferior = d.velos.find(v => v.coordenadas[1] >= 420 && v.coordenadas[3] === d.alto);
  assert.ok(inferior);
  const rampa = inferior.paradas.slice(0, 5), final = rampa[4].posicion;
  for (const [i, factor] of [0, .30, .62, .85, 1].entries()) assert.ok(Math.abs(rampa[i].posicion - final * factor) < 1e-8);
  const editoriales = d.tintas.filter(t => t.y0 > (historia ? 420 : 220) && t.y0 < (historia ? 1616 : 1078));
  assert.ok(Math.max(...editoriales.map(t => t.y1)) <= (historia ? 1584 : 1046) + .1);
  for (const t of editoriales.filter(t => t.fuente.includes('600'))) assert.equal(parseFloat(t.tracking), historia ? 2.5 : 2);
  const firma = d.tintas.filter(t => ['Sagrada', 'Cena', 'Sevilla'].includes(t.valor));
  assert.equal(firma.length, 3);
  assert.ok(firma.every(t => t.fuente.includes('35px') && Math.abs(t.x0 - 225) < 10));
  assert.equal(Math.round(firma[0].y0), d.alto === 1350 ? 1127 : 1665);
}
async function guardar(nombre, f) {
  const d = await datos(); segura(d); assert.equal(d.alto, f === '4-5' ? 1350 : 1920);
  assert.ok(await boton().isEnabled(), nombre);
  const espera = pagina.waitForEvent('download'); await boton().click(); const archivo = await espera;
  await archivo.saveAs(path.join(destino, nombre + '.png'));
  assert.ok((await fs.readFile(path.join(destino, nombre + '.png'))).equals(Buffer.from(d.png.split(',')[1], 'base64')));
  muestras.push({ nombre, archivo: archivo.suggestedFilename(), tintas: d.tintas });
  return d;
}
const titulares = ['Señor de la Sagrada Cena', 'Santísimo Cristo de la Humildad y Paciencia', 'Nuestra Señora del Subterráneo', 'Nuestra Señora de la Encarnación'];
const actos = ['Reposición al culto', 'Devoto besapiés', 'Devoto besamanos', 'Solemne Triduo', 'Función Solemne', 'Solemne Veneración'];
const cargar = tipo => pagina.locator('input[type=file][accept*=image]').first().setInputFiles(tipo === 'cristo' ? 'public/images/fondos/senor-sagrada-cena-contraluz.webp' : 'public/images/titulares/encarnacion/imagen-2026.webp');
try {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  assert.match(await pagina.locator('#modelo-culto-titular').innerText(), /publicación.*historia/is);
  await pagina.locator('#modelo-culto-titular').click();
  await pagina.locator('input[type=date]').fill('2026-12-07');
  for (const [id, valor] of Object.entries({eyebrow:actos[0], title:titulares[1], openingHours:'18:00 h', reference:'Iglesia de Nuestra Señora de Consolación · Los Terceros'})) await campo(id).fill(valor);
  await cargar('cristo'); await pagina.locator('#credit').fill('Autoría de prueba');
  assert.equal(await pagina.locator('#posicion-culto').inputValue(), '18');
  assert.equal(await pagina.getByText('Fondos patrimoniales', { exact: true }).count(), 0);
  for (const tema of ['oscuro', 'claro']) {
    await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
    assert.ok(await pagina.getByRole('radiogroup', { name: 'Velo de la fotografía' }).isVisible());
    for (const f of ['4-5', '9-16']) {
      await lamina(f);
      const d = await guardar(`defecto-${tema}-${f}`, f);
      const acto = d.tintas.find(t => t.fuente.includes('600') && t.valor.includes('REPOSICIÓN'));
      assert.ok(acto.y0 >= (f === '4-5' ? 680 : 960), JSON.stringify(acto));
      const titular = d.tintas.find(t => t.valor.includes('Santísimo'));
      assert.ok(parseFloat(acto.fuente.match(/([\d.]+)px/)[1]) > parseFloat(titular.fuente.match(/([\d.]+)px/)[1]));
      assert.ok(acto.y0 - 24 >= d.alto / 2);
      resultados.push({ caso: 'Datos por defecto', tema, f, inicio: acto.y0, acto: acto.fuente, titular: titular.fuente });
    }
  }
  for (const tipo of ['cristo', 'virgen']) {
    await cargar(tipo); assert.equal(await pagina.locator('#credit').inputValue(), 'Autoría de prueba');
    await campo('title').fill(tipo === 'cristo' ? titulares[0] : titulares[3]);
    for (const tema of ['claro', 'oscuro']) {
      await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
      for (const f of ['4-5', '9-16']) { await lamina(f); await guardar(`${tipo}-${tema}-${f}`, f); }
    }
  }
  // 6 actos × 4 advocaciones, en ambos temas y formatos, con foto del tipo correcto.
  for (const [i, titular] of titulares.entries()) {
    await cargar(i < 2 ? 'cristo' : 'virgen'); await campo('title').fill(titular);
    for (const acto of actos) {
      await campo('eyebrow').fill(acto);
      for (const tema of ['claro', 'oscuro']) {
        await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
        for (const f of ['4-5', '9-16']) {
          await lamina(f); const d = await datos(); segura(d); assert.ok(await boton().isEnabled(), `${titular}/${acto}/${f}`);
          const a = d.tintas.find(t => t.fuente.includes('600') && t.valor.trim() === acto.toLocaleUpperCase('es').split(' ')[0]);
          const tit = d.tintas.find(t => t.valor.trim() === titular.split(' ')[0]);
          assert.ok(parseFloat(a.fuente.match(/([\d.]+)px/)[1]) > parseFloat(tit.fuente.match(/([\d.]+)px/)[1]));
          resultados.push({ caso: 'Matriz', titular, acto, tema, f });
        }
      }
    }
  }
  await campo('eyebrow').fill('Solemne Triduo'); await campo('body').fill('Reina de Cielos y Tierra');
  await campo('rows').fill('Lunes 7: veneración y vigilia\nMartes 8: besamanos y Eucaristía\nMiércoles 9: Santa Misa');
  for (const f of ['4-5', '9-16']) { await lamina(f); await guardar('varios-dias-' + f, f); }
  for (const id of ['body', 'rows', 'reference', 'details', 'openingHours']) await campo(id).fill('');
  for (const f of ['4-5', '9-16']) { await lamina(f); await guardar('sin-opcionales-' + f, f); }
  resultados.push({ caso: 'Opcionales vacíos: solo acto y titular, sin divisor ni huecos adicionales' });
  await campo('openingHours').fill('18:00 h'); await quieto();
  assert.ok(await pagina.locator('#lienzo button[data-campo="texto-openingHours"]').count());
  await campo('details').fill('7 y 8 de diciembre');
  await campo('body').fill('Reina de Cielos y Tierra'); await campo('rows').fill('Lunes 7: veneración'); await campo('reference').fill('Los Terceros');
  await quieto();
  for (const id of ['eyebrow', 'title', 'body', 'details', 'openingHours', 'rows', 'reference']) {
    const bloque = pagina.locator(`#lienzo button[data-campo="texto-${id}"]`);
    await bloque.click(); await pagina.waitForFunction(id => document.activeElement?.id === 'texto-' + id, id);
    await bloque.focus(); await pagina.keyboard.press('Enter');
    await pagina.waitForFunction(id => document.activeElement?.id === 'texto-' + id, id);
  }
  resultados.push({ caso: 'Cajas de los siete campos: clic, Enter y foco correctos' });
  await campo('rows').fill('Programa de culto extraordinariamente extenso. '.repeat(300));
  for (const f of ['4-5', '9-16']) { await lamina(f); assert.ok(await boton().isDisabled()); }
  resultados.push({ caso: 'Exceso extremo bloquea descarga en ambos formatos' });
  await pagina.getByRole('button', { name: '← Cambiar modelo', exact: true }).click();
  await pagina.getByRole('dialog').waitFor(); await pagina.keyboard.press('Escape');
  assert.equal(await pagina.getByRole('dialog').count(), 0);
  resultados.push({ caso: 'Cambio de plantilla detecta ediciones y Escape conserva Culto' });
  assert.deepEqual(errores, []); assert.deepEqual(subidas, []);
} finally {
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ resultados, muestras, errores, subidas }, null, 2));
  await navegador.close();
}
console.log(JSON.stringify({ casos: resultados.length, descargas: muestras.length, errores, subidas, destino }, null, 2));

