import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Verificación aislada: no modifica los 70 casos ni sus referencias históricas.
const raiz = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'youtube-cronica/cronica');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
await pagina.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype;
  const texto = proto.fillText, imagen = proto.drawImage, rectangulo = proto.fillRect;
  proto.fillRect = function(x, y, w, h) {
    if (w === 1280 && h === 720) this.canvas.tintas = [];
    return rectangulo.apply(this, arguments);
  };
  proto.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    this.canvas.tinta = { valor, fuente: this.font, color: this.fillStyle, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent };
    return texto.apply(this, arguments);
  };
  proto.drawImage = function(fuente, x, y) {
    if (this.canvas.width === 1280 && fuente.tinta && arguments.length === 3) {
      const t = fuente.tinta;
      const luminancia = rgb => rgb.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
      const lTexto = luminancia(t.color.match(/[a-f\d]{2}/gi).map(c => parseInt(c, 16)));
      // Límite conservador: velo mínimo 247/255 frente a la foto adversa.
      // No lee el lienzo visible: un readback altera el rasterizado GPU de Chrome.
      const token = nombre => getComputedStyle(document.documentElement).getPropertyValue('--color-' + nombre).trim().match(/[a-f\d]{2}/gi).map(c => parseInt(c, 16));
      const base = token(lTexto > .5 ? 'burgundy-deep' : 'paper');
      const fondo = luminancia(base.map(c => c * 247 / 255 + (lTexto > .5 ? 255 : 0) * 8 / 255));
      (this.canvas.tintas ??= []).push({ ...t, x0: x + t.x0, x1: x + t.x1, y0: y + t.y0, y1: y + t.y1, contraste: (Math.max(lTexto, fondo) + .05) / (Math.min(lTexto, fondo) + .05) });
    }
    return imagen.apply(this, arguments);
  };
});

const errores = [], casos = [];
pagina.on('pageerror', e => errores.push(String(e)));
const esperar = async () => {
  await pagina.waitForFunction(() => document.querySelector('#lienzo')?.getAttribute('aria-busy') === 'false');
  await pagina.waitForTimeout(150);
};
const campo = nombre => pagina.locator('label').filter({ hasText: new RegExp('^' + nombre) }).locator('input,textarea,select').first();
const botonDescarga = () => pagina.getByRole('region', { name: 'Descargar imágenes', exact: true }).getByRole('button', { name: 'Descargar imagen', exact: true });
async function captura(nombre) {
  await esperar();
  assert.deepEqual(await pagina.locator('#lienzo canvas').first().evaluate(c => [c.width, c.height]), [1280, 720]);
  assert.equal(await botonDescarga().isEnabled(), true, await pagina.locator('main').innerText());
  const tinta = await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.tintas);
  assert.ok(tinta.length > 3);
  for (const nombre of ['Sagrada', 'Cena', 'Sevilla']) assert.ok(tinta.some(t => t.valor === nombre && t.y0 >= 550));
  assert.ok(tinta.some(t => t.valor.startsWith('Iglesia de ') && t.y0 >= 650));
  for (let i = 0; i < tinta.length; i++) for (let j = i + 1; j < tinta.length; j++) {
    const a = tinta[i], b = tinta[j];
    assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, `Solape: ${a.valor} / ${b.valor}`);
  }
  assert.ok(tinta.every(t => t.x0 >= 56 && t.x1 <= 1224 && t.y0 >= 44 && t.y1 <= 676), JSON.stringify(tinta));
  assert.ok(tinta.every(t => t.contraste >= 4.5), JSON.stringify(tinta));
  const png = await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.toDataURL());
  await fs.writeFile(path.join(destino, nombre + '.png'), Buffer.from(png.split(',')[1], 'base64'));
  await pagina.locator('#lienzo').screenshot({ path: path.join(destino, nombre + '-interfaz.png') });
  const evento = pagina.waitForEvent('download');
  await botonDescarga().click();
  const descarga = await evento;
  const archivo = path.join(destino, nombre + '-descarga.png');
  await descarga.saveAs(archivo);
  const diferencia = await pagina.evaluate(async ([a, b]) => {
    const leer = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const ctx = c.getContext('2d'); ctx.drawImage(i, 0, 0); return { w: c.width, h: c.height, datos: ctx.getImageData(0, 0, c.width, c.height).data }; };
    const x = await leer(a), y = await leer(b);
    let maximo = 0, fuera = 0;
    for (let i = 0; i < x.datos.length; i++) { const d = Math.abs(x.datos[i] - y.datos[i]); maximo = Math.max(maximo, d); if (d > 2) fuera++; }
    return { ancho: y.w, alto: y.h, maximo, fuera };
  }, [png, 'data:image/png;base64,' + (await fs.readFile(archivo)).toString('base64')]);
  assert.deepEqual([diferencia.ancho, diferencia.alto], [1280, 720]);
  assert.equal(diferencia.fuera, 0, JSON.stringify(diferencia));
  casos.push({ nombre, dimensiones: '1280 × 720', descargaVisualIgualConTolerancia2: true, tinta });
}
try {
  await pagina.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  await pagina.locator('#modelo-cronica').click();
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  await pagina.locator('#cronica-titulo').fill('Besamanos de Nuestra Señora');
  await pagina.locator('input[type=date]').fill('2026-12-11');
  await pagina.locator('#cronica-fecha').fill('11 de diciembre de 2026');
  await pagina.locator('#cronica-foto').setInputFiles(path.resolve('public/images/titulares/encarnacion/imagen-2026.webp'));
  await pagina.locator('#cronica-credito').fill('Archivo');
  await pagina.waitForTimeout(500);
  // Una segunda foto sin cargar no puede impedir la portada horizontal.
  await pagina.getByRole('button', { name: 'Añadir fotografía', exact: true }).click();
  await pagina.locator('#cronica-lamina-1').click();
  await esperar();
  const verticalAntes = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
  await pagina.getByRole('combobox', { name: /^Formato/ }).selectOption('16-9');
  assert.equal(await pagina.getByRole('button', { name: 'Añadir fotografía', exact: true }).count(), 0);
  assert.equal(await pagina.getByRole('navigation', { name: 'Láminas de la crónica', exact: true }).count(), 0);
  await esperar();
  assert.equal(await pagina.locator('#cronica-titulo').inputValue(), 'Besamanos de Nuestra Señora');
  assert.equal(await pagina.locator('#cronica-fecha').inputValue(), '11 de diciembre de 2026');
  assert.equal(await pagina.locator('#cronica-credito').inputValue(), 'Archivo');
  await pagina.getByRole('combobox', { name: /^Formato/ }).selectOption('4-5');
  await esperar();
  assert.equal(await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL()), verticalAntes);
  await pagina.getByRole('combobox', { name: /^Formato/ }).selectOption('16-9');
  for (const [foto, archivo] of Object.entries({ vertical: 'public/images/titulares/encarnacion/imagen-2026.webp', horizontal: 'public/proyectos-iniciales/cronica-besamanos-subterraneo/03-altar-cultos.jpg' })) {
    await pagina.locator('#cronica-foto').setInputFiles(path.resolve(archivo));
    for (const tema of ['claro', 'oscuro']) {
      await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
      for (const [longitud, titulo] of Object.entries({ corto: 'Besamanos', largo: 'Besamanos de Nuestra Señora del Subterráneo' })) {
        await pagina.locator('#cronica-titulo').fill(titulo);
        await captura(tema + '-' + longitud + '-' + foto);
        const tinta = await pagina.locator('#lienzo canvas').evaluate(c => c.tintas);
        assert.ok(!tinta.some(t => /01.*02/.test(t.valor)));
        const titulares = tinta.filter(t => parseFloat(t.fuente.match(/([\d.]+)px/)[1]) >= 58);
        const alturas = titulares.map(t => t.y0).sort((a, b) => a - b);
        const filas = alturas.reduce((grupos, y) => { if (!grupos.length || y - grupos.at(-1) > 30) grupos.push(y); return grupos; }, []);
        assert.ok(filas.length > 0 && filas.length <= 3, 'Máximo tres líneas de título');
        assert.ok(titulares.every(t => parseFloat(t.fuente.match(/([\d.]+)px/)[1]) >= 58));
      }
    }
  }
  await campo('Zoom').fill('1.5');
  await campo('Posición horizontal').fill('72');
  await campo('Posición vertical').fill('31');
  await esperar();
  const antes = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
  await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).check();
  await captura('foto-completa');
  assert.equal(await campo('Zoom').isDisabled(), true);
  await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).uncheck();
  await esperar();
  assert.equal(await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL()), antes);
  await pagina.getByRole('textbox', { name: 'Nombre del proyecto', exact: true }).fill('Prueba crónica YouTube');
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByRole('button', { name: 'Guardado', exact: true }).waitFor();
  await pagina.reload();
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  await pagina.getByRole('article', { name: 'Prueba crónica YouTube', exact: true }).getByRole('button', { name: 'Abrir', exact: true }).click();
  await esperar();
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  assert.equal(await pagina.getByRole('combobox', { name: /^Formato/ }).inputValue(), '16-9');
  assert.equal(await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL()), antes);
  const fichaDescarga = pagina.waitForEvent('download');
  await pagina.locator('summary').filter({ hasText: 'Más opciones' }).click();
  await pagina.getByRole('button', { name: 'Guardar ficha', exact: true }).click();
  const archivoFicha = await fichaDescarga;
  const rutaFicha = path.join(destino, 'ficha.json');
  await archivoFicha.saveAs(rutaFicha);
  const ficha = JSON.parse(await fs.readFile(rutaFicha, 'utf8'));
  assert.equal(ficha.datos.youtube, true);
  assert.equal(ficha.datos.encuadreYoutube.positionX, 72);
  await pagina.getByLabel('Archivo de ficha de trabajo', { exact: true }).setInputFiles(rutaFicha);
  await esperar();
  await pagina.locator('#cronica-foto').setInputFiles(path.resolve('public/proyectos-iniciales/cronica-besamanos-subterraneo/03-altar-cultos.jpg'));
  await esperar();
  assert.equal(await campo('Zoom').inputValue(), '1.5');
  assert.equal(await campo('Posición horizontal').inputValue(), '72');
  assert.equal(await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL()), antes);
  // Umbral y JPG del mismo panel común, sin modificar imágenes originales.
  await pagina.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function(cb, tipo, calidad) {
      if (this.width === 1280 && tipo === 'image/jpeg') window.calidadJpg = calidad;
      return original.call(this, blob => cb(this.width === 1280 && tipo === 'image/png' ? new Blob([blob, new Uint8Array(Math.max(0, 2_097_153 - blob.size))], { type: blob.type }) : blob), tipo, calidad);
    };
  });
  const grande = pagina.waitForEvent('download'); await botonDescarga().click(); await (await grande).saveAs(path.join(destino, 'mayor-2mb.png'));
  const jpg = pagina.waitForEvent('download');
  await pagina.getByRole('region', { name: 'Descargar imágenes', exact: true }).getByRole('button', { name: 'Descargar JPG (calidad 0,92)', exact: true }).click();
  await (await jpg).saveAs(path.join(destino, 'alternativa.jpg'));
  assert.equal(await pagina.evaluate(() => window.calidadJpg), .92);
  await pagina.locator('#cronica-titulo').fill('PalabraImposible'.repeat(12)); await esperar();
  assert.equal(await botonDescarga().isDisabled(), true);
  const antigua = structuredClone(ficha);
  delete antigua.datos.youtube; delete antigua.datos.encuadreYoutube; antigua.datos.activa = 1;
  const rutaAntigua = path.join(destino, 'ficha-anterior.json');
  await fs.writeFile(rutaAntigua, JSON.stringify(antigua));
  await pagina.getByLabel('Archivo de ficha de trabajo', { exact: true }).setInputFiles(rutaAntigua);
  await pagina.getByRole('button', { name: 'Descartar y cambiar a la ficha seleccionada', exact: true }).click();
  await esperar();
  assert.equal(await pagina.getByRole('combobox', { name: /^Formato/ }).inputValue(), '4-5');
  assert.equal(await pagina.locator('#cronica-titulo').inputValue(), ficha.datos.titulo);
  assert.equal(errores.length, 0, errores.join('\n'));
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ casos, fichaYProyecto: true, umbralYJpg: true, bloqueoExceso: true, errores }, null, 2));
  console.log('Verificadas ' + casos.length + ' portadas, ficha, proyecto, JPG y bloqueo. Capturas: ' + destino);
} catch (error) { await pagina.screenshot({path: path.join(destino, 'error.png'), fullPage: true}); await fs.writeFile(path.join(destino, 'error.html'), await pagina.content()); throw error; } finally { await navegador.close(); }
