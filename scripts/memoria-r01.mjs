// Medición local reproducible: un navegador, sin subir fotografías.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'p22-r01');
await fs.mkdir(destino, { recursive: true });
const fase = process.argv[2] || 'despues';
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-precise-memory-info'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  await page.addInitScript(() => {
    window.medicion = { activas: 0, maximas: 0, decodes: 0, urls: 0, bitmaps: 0, dimensiones: [] };
    const m = window.medicion;
    const crear = URL.createObjectURL, revocar = URL.revokeObjectURL;
    const urls = new Set();
    URL.createObjectURL = function(b) { const u = crear.call(this, b); urls.add(u); m.urls = urls.size; return u; };
    URL.revokeObjectURL = function(u) { urls.delete(u); m.urls = urls.size; return revocar.call(this, u); };
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function() {
      const local = this.src.startsWith('blob:');
      if (local) { m.decodes++; m.activas++; m.maximas = Math.max(m.maximas, m.activas); }
      try { return await decode.call(this); } finally { if (local) { m.activas--; m.dimensiones.push([this.naturalWidth, this.naturalHeight]); } }
    };
    const bitmap = window.createImageBitmap, close = ImageBitmap.prototype.close;
    window.createImageBitmap = async function(...args) {
      m.decodes++; m.activas++; m.maximas = Math.max(m.maximas, m.activas);
      try { const b = await bitmap(...args); m.bitmaps++; return b; } finally { m.activas--; }
    };
    ImageBitmap.prototype.close = function() { m.bitmaps--; return close.call(this); };
  });
  await page.goto('http://127.0.0.1:3103');
  await page.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 }).catch(async e => { console.log(await page.locator('body').innerText()); throw e; });
  // Foto sintética de 48 MP con colores de los tokens, guardada solo en TEMP.
  const archivo = path.join(destino, 'foto-8000x6000.jpg');
  try { await fs.access(archivo); } catch {
    const datos = await page.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = 8000; c.height = 6000;
      const x = c.getContext('2d'); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-burgundy'); x.fillRect(0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9));
      const a = new Uint8Array(await b.arrayBuffer()); c.width = c.height = 0;
      return Array.from(a);
    });
    await fs.writeFile(archivo, Buffer.from(datos));
    await page.reload();
    await page.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  }
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const sistema = await browser.newBrowserCDPSession();
  async function medir() {
    const procesos = (await sistema.send('SystemInfo.getProcessInfo')).processInfo.filter(p => p.type === 'renderer').map(p => p.id);
    const residente = Number(execFileSync('powershell.exe', ['-NoProfile', '-Command', `(Get-Process -Id ${procesos.join(',')} | Measure-Object WorkingSet64 -Sum).Sum`], { encoding: 'utf8' }).trim());
    return { residenteRenderizadores: residente, memoriaJS: await page.evaluate(() => performance.memory.usedJSHeapSize), metricas: (await cdp.send('Performance.getMetrics')).metrics.filter(m => ['JSHeapUsedSize', 'JSHeapTotalSize'].includes(m.name)) };
  }
  const inicial = await medir(), muestras = [];
  const entrada = page.locator('#photo');
  for (let i = 1; i <= 3; i++) {
    await entrada.setInputFiles({ name: `foto-${i}.jpg`, mimeType: 'image/jpeg', buffer: await fs.readFile(archivo) });
    await page.waitForTimeout(100);
    muestras.push(await medir());
  }
  await page.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false', undefined, { timeout: 60000 });
  await page.waitForTimeout(1200);
  const final = await medir(), instrumental = await page.evaluate(() => window.medicion);
  const resultado = { fase, foto: '8000 × 6000, 48 MP; JPEG sintético local', inicial, muestras, final, instrumental };
  await fs.writeFile(path.join(destino, `memoria-${fase}.json`), JSON.stringify(resultado, null, 2));
  await page.screenshot({ path: path.join(destino, `memoria-${fase}.png`), fullPage: true });
  console.log(JSON.stringify(resultado));
} finally { await browser.close(); }
