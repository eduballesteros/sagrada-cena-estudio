import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Verificación aislada: no modifica los 70 casos ni sus referencias históricas.
const raiz = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'youtube-cronica/miniatura');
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
  assert.deepEqual(await pagina.locator('#lienzo > div canvas').first().evaluate(c => [c.width, c.height]), [1280, 720]);
  assert.equal(await botonDescarga().isEnabled(), true, await pagina.locator('main').innerText());
  const tinta = await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.tintas);
  assert.ok(tinta.length > 3);
  const subtitulo = tinta.find(t => t.valor === 'Los Terceros');
  const distintivo = tinta.find(t => ['4K', 'Estreno', 'Resumen'].includes(t.valor));
  if (subtitulo && distintivo) assert.ok(distintivo.y0 - subtitulo.y1 >= 16, 'Distintivo separado al menos 16 px');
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
  await pagina.locator('#modelo-miniatura-youtube').click();
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  assert.equal(await pagina.getByRole('combobox', { name: 'Formato', exact: true }).count(), 0);
  await campo('Elegir fotografía').setInputFiles(path.resolve('public/images/titulares/encarnacion/imagen-2026.webp'));
  await pagina.locator('#miniatura-youtube-eyebrow').fill('PATRIMONIO');
  await pagina.locator('#miniatura-youtube-reference').fill('Los Terceros');
  await campo('Distintivo').selectOption('4K');
  for (const [foto, archivo] of Object.entries({ vertical: 'public/images/titulares/encarnacion/imagen-2026.webp', horizontal: 'public/proyectos-iniciales/cronica-besamanos-subterraneo/03-altar-cultos.jpg' })) {
    await campo('Composición').selectOption('sangre');
    await campo('Elegir fotografía').setInputFiles(path.resolve(archivo));
    for (const composicion of ['sangre', 'banda', 'heraldica']) {
      await campo('Composición').selectOption(composicion);
      assert.equal(await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).count(), composicion === 'banda' ? 1 : 0);
      for (const completa of composicion === 'banda' ? [false, true] : [false]) {
        if (composicion === 'banda') await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).setChecked(completa);
        for (const tema of ['claro', 'oscuro']) {
          await pagina.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
          for (const credito of ['', 'Archivo']) {
            if (composicion !== 'heraldica') await campo('Crédito fotográfico').fill(credito);
            for (const [longitud, titulo] of Object.entries({ corto: 'Patrimonio de la Sagrada Cena', largo: 'Sagrada Cena en las calles de Sevilla' })) {
              await pagina.locator('#miniatura-youtube-title').fill(titulo);
              await captura(`${composicion}-${tema}-${longitud}-${foto}-${completa ? 'completa' : 'rellenar'}-${credito ? 'credito' : 'sin-credito'}`);
            }
          }
        }
      }
    }
  }
  await pagina.getByRole('img', { name: 'Miniatura a tamaño móvil', exact: true }).screenshot({ path: path.join(destino, 'vista-168x94.png') });
  await campo('Composición').selectOption('banda');
  await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).uncheck();
  await campo('Zoom').fill('1.5');
  await campo('Posición horizontal').fill('72');
  await campo('Posición vertical').fill('31');
  await pagina.getByRole('textbox', { name: 'Nombre del proyecto', exact: true }).fill('Prueba miniatura YouTube');
  await esperar();
  const antes = await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.toDataURL());
  await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).check();
  await esperar();
  const completaAntes = await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.toDataURL());
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByRole('button', { name: 'Guardado', exact: true }).waitFor();
  await pagina.reload();
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  await pagina.getByRole('article', { name: 'Prueba miniatura YouTube', exact: true }).getByRole('button', { name: 'Abrir', exact: true }).click();
  await esperar();
  await pagina.getByRole('button', { name: 'Desplegar todo', exact: true }).click();
  assert.equal(await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).isChecked(), true);
  assert.equal(await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.toDataURL()), completaAntes);
  await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).uncheck();
  await esperar();
  assert.equal(await campo('Zoom').inputValue(), '1.5');
  assert.equal(await campo('Posición horizontal').inputValue(), '72');
  assert.equal(await campo('Posición vertical').inputValue(), '31');
  assert.equal(await pagina.locator('#lienzo > div canvas').first().evaluate(c => c.toDataURL()), antes);
  // Umbral con un PNG válido ampliado: comprueba el panel común y el JPG real.
  await pagina.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function(cb, tipo, calidad) {
      if (this.width === 1280 && tipo === 'image/jpeg') window.calidadJpg = calidad;
      return original.call(this, blob => cb(this.width === 1280 && tipo === 'image/png' ? new Blob([blob, new Uint8Array(Math.max(0, 2_097_153 - blob.size))], { type: blob.type }) : blob), tipo, calidad);
    };
  });
  const grande = pagina.waitForEvent('download');
  await botonDescarga().click();
  await (await grande).saveAs(path.join(destino, 'umbral-mayor-2mb.png'));
  const panel = pagina.getByRole('region', { name: 'Descargar imágenes', exact: true });
  const jpg = pagina.waitForEvent('download');
  await panel.getByRole('button', { name: 'Descargar JPG (calidad 0,92)', exact: true }).click();
  await (await jpg).saveAs(path.join(destino, 'alternativa.jpg'));
  assert.equal(await pagina.evaluate(() => window.calidadJpg), .92);
  const dimensionesJpg = await pagina.evaluate(async url => { const i = new Image(); i.src = url; await i.decode(); return [i.width, i.height]; }, 'data:image/jpeg;base64,' + (await fs.readFile(path.join(destino, 'alternativa.jpg'))).toString('base64'));
  assert.deepEqual(dimensionesJpg, [1280, 720]);
  await pagina.locator('#miniatura-youtube-title').fill('TextoImposible'.repeat(12));
  await esperar();
  assert.equal(await botonDescarga().isDisabled(), true);
  assert.equal(errores.length, 0, errores.join('\n'));
  const ejemplo = 'public/proyectos-iniciales/miniatura-youtube-besamanos/';
  const datos = JSON.parse(await fs.readFile(ejemplo + 'ficha.json', 'utf8')).datos;
  // La ficha histórica carece de fotoCompleta: abrirla comprueba la compatibilidad.
  await pagina.getByLabel('Archivo de ficha de trabajo', { exact: true }).setInputFiles(path.resolve(ejemplo + 'ficha.json'));
  await pagina.getByRole('button', { name: 'Descartar y cambiar a la ficha seleccionada', exact: true }).click();
  await esperar();
  assert.equal(await pagina.locator('#miniatura-youtube-title').inputValue(), datos.titulo);
  await campo('Composición').selectOption('banda');
  assert.equal(await pagina.getByRole('checkbox', { name: 'Foto completa', exact: true }).isChecked(), false);
  await campo('Composición').selectOption(datos.composicionMiniatura);
  await campo('Elegir fotografía').setInputFiles(path.resolve(ejemplo + 'virgen-subterraneo.jpg'));
  await esperar();
  assert.equal(await botonDescarga().isEnabled(), true);
  const ejemploPng = await pagina.locator('#lienzo > div canvas').first().evaluate(c => {
    const mini = document.createElement('canvas'); mini.width = 640; mini.height = 360;
    const ctx = mini.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, 640, 360);
    return mini.toDataURL();
  });
  const bytesEjemplo = Buffer.from(ejemploPng.split(',')[1], 'base64');
  assert.deepEqual([bytesEjemplo.readUInt32BE(16), bytesEjemplo.readUInt32BE(20)], [640, 360]);
  await fs.writeFile(path.join(destino, 'ejemplo-640x360.png'), bytesEjemplo);
  if (process.argv.includes('--actualizar-miniatura')) await fs.writeFile(ejemplo + 'miniatura.png', bytesEjemplo);
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ casos, guardadoLocalConFotoYEncuadre: true, bloqueoPorExceso: true, umbral2MBYJpg092: true, errores }, null, 2));
  console.log(`Verificadas ${casos.length} piezas, descargas y guardado local. Capturas: ${destino}`);
} catch (error) { await pagina.screenshot({path: path.join(destino, 'error.png'), fullPage: true}); await fs.writeFile(path.join(destino, 'error.html'), await pagina.content()); throw error; } finally { await navegador.close(); }
