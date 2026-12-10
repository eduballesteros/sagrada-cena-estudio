// Mide el fondo real del Canvas sin tinta sobre las fotografías adversas.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = process.env.CULTO_DESTINO || path.join(raiz, 'culto-a');
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage();
const mediciones = [];
await p.addInitScript(() => {
  const proto = CanvasRenderingContext2D.prototype, pintar = proto.fillText, fondo = proto.fillRect;
  proto.fillRect = function(x, y, w, h) { if (x === 0 && y === 0 && w === 1080 && h === this.canvas.height) this.canvas.tintas = []; return fondo.apply(this, arguments); };
  proto.fillText = function(valor, x, y) {
    const m = this.measureText(valor);
    (this.canvas.tintas ??= []).push({ valor, color: this.fillStyle, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent });
    if (!window.ocultarTexto) return pintar.apply(this, arguments);
  };
});
const quieto = async () => { await p.waitForFunction(() => document.querySelector('#lienzo [aria-busy]')?.getAttribute('aria-busy') === 'false'); await p.waitForTimeout(100); };
try {
  await p.goto('http://127.0.0.1:3103'); await p.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor(); await p.locator('#modelo-culto-titular').click();
  for (const [id, valor] of Object.entries({ eyebrow: 'Solemne Triduo', title: 'Santísimo Cristo de la Humildad y Paciencia', body: 'En honor de nuestro Sagrado Titular', details: '7 y 8 de diciembre', openingHours: '18:00 h', rows: 'Lunes 7: veneración y vigilia\nMartes 8: besapiés y Eucaristía\nMiércoles 9: Santa Misa', reference: 'Iglesia de Nuestra Señora de Consolación · Los Terceros' })) await p.locator('#texto-' + id).fill(valor);
  await p.locator('#credit').fill('Autoría de prueba');
  for (const tema of ['claro', 'oscuro']) {
    await p.getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
    const plano = await p.evaluate(tema => {
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
      const ctx = c.getContext('2d'); ctx.fillStyle = tema === 'claro' ? 'rgb(0 0 0)' : getComputedStyle(document.documentElement).getPropertyValue('--color-white').trim(); ctx.fillRect(0, 0, c.width, c.height); return c.toDataURL();
    }, tema);
    await p.locator('input[type=file]').first().setInputFiles({ name: 'adverso.png', mimeType: 'image/png', buffer: Buffer.from(plano.split(',')[1], 'base64') });
    for (const f of ['4-5', '9-16']) {
      await p.getByRole('button', { name: f === '4-5' ? '1 · Publicación 4:5' : '2 · Historia 9:16', exact: true }).click();
      for (const nivel of ['Sutil', 'Medio', 'Marcado']) {
        await p.evaluate(() => { window.ocultarTexto = false; });
        const radio = p.getByRole('radio', { name: nivel, exact: true });
        // Fuerza un dibujo nuevo aunque ya estuviera seleccionado.
        await p.getByRole('radio', { name: nivel === 'Medio' ? 'Sutil' : 'Medio', exact: true }).check(); await radio.check(); await quieto();
        assert.ok(await p.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/ }).isEnabled());
        await p.locator('#lienzo canvas').evaluate(async (c, nombre) => { window.fotoConTexto = c.toDataURL(); window.nombreFoto = nombre; }, `${tema}-${nivel}-${f}`);
        const imagen = await p.evaluate(() => window.fotoConTexto);
        await fs.writeFile(path.join(destino, `adverso-${tema}-${nivel}-${f}.png`), Buffer.from(imagen.split(',')[1], 'base64'));
        await p.evaluate(() => { window.ocultarTexto = true; });
        await p.getByRole('radio', { name: nivel === 'Medio' ? 'Sutil' : 'Medio', exact: true }).check(); await radio.check(); await quieto();
        const valores = await p.locator('#lienzo canvas').evaluate(c => {
          const ctx = c.getContext('2d');
          const lum = canales => canales.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
          return c.tintas.map(t => {
            const tinta = t.color.slice(1).match(/../g).map(v => parseInt(v, 16));
            let minimo = Infinity;
            for (let y = Math.floor(t.y0); y <= Math.ceil(t.y1); y++) {
              const fondo = Array.from(ctx.getImageData(10, y, 1, 1).data).slice(0, 3), luces = [lum(tinta), lum(fondo)].sort((a, b) => b - a);
              minimo = Math.min(minimo, (luces[0] + .05) / (luces[1] + .05));
            }
            return { ...t, minimo };
          });
        });
        mediciones.push({ tema, f, nivel, minimo: Math.min(...valores.map(v => v.minimo)), valores });
        console.log(tema, f, nivel, mediciones.at(-1).minimo);
      }
    }
  }
} finally { await fs.writeFile(path.join(destino, 'contrastes.json'), JSON.stringify(mediciones, null, 2)); await b.close(); }
assert.ok(mediciones.every(m => m.minimo >= 4.5), 'Toda tinta, incluido el separador, debe alcanzar 4,5:1.');
