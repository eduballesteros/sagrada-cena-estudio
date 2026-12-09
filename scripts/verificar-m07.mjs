// Compara DOM, atributos y geometría de los seis editores en escritorio y móvil.
// Con el servidor en 3103: node scripts/verificar-m07.mjs referencia antes de extraer;
// después: node scripts/verificar-m07.mjs. Evidencias fuera del repositorio.
import { urlEstudio } from './apoyo-verificacion.mjs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const destino = path.join(raiz, 'm07');
await fs.mkdir(destino, { recursive: true });
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const nombres = ['Campaña', 'Crónica', 'Domingo y oración', 'Evento con inscripción', 'Evento externo', 'libre'];
try {
  for (const ancho of [1440, 390]) for (const nombre of nombres) {
    const pagina = await navegador.newPage({ viewport: { width: ancho, height: 1100 } });
    await pagina.goto(urlEstudio);
    await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
    await pagina.getByRole('button', { name: nombre === 'libre' ? 'Abrir composición libre' : new RegExp('^' + nombre + ' '), exact: nombre === 'libre' }).click();
    await pagina.waitForFunction(() => [...document.querySelectorAll('[aria-busy]')].every(n => n.getAttribute('aria-busy') === 'false'));
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.waitForTimeout(300);
    const datos = await pagina.locator('main').evaluate(n => {
      const ids = new Map();
      const normalizar = s => s.replace(/_r_[\w]+_/g, id => { if (!ids.has(id)) ids.set(id, 'id-' + ids.size); return ids.get(id); });
      // Se ignoran solo identificadores internos de React y espacios de JSX.
      const recorrer = nodo => nodo.nodeType === 3 ? (nodo.textContent.trim() || null) : nodo.nodeType !== 1 ? null : ({
        etiqueta: nodo.tagName, atributos: [...nodo.attributes].map(a => [a.name, normalizar(a.value)]).sort(),
        caja: Object.values(nodo.getBoundingClientRect().toJSON()).map(v => typeof v === 'number' ? Math.round(v * 100) / 100 : v),
        hijos: [...nodo.childNodes].map(recorrer).filter(Boolean),
      });
      return recorrer(n);
    });
    const archivo = path.join(destino, `${ancho}-${nombre}.json`);
    if (process.argv.includes('referencia')) await fs.writeFile(archivo, JSON.stringify(datos));
    else assert.deepEqual(datos, JSON.parse(await fs.readFile(archivo, 'utf8')), `${ancho}: ${nombre}`);
    await pagina.close();
  }
  console.log('M07: DOM, atributos accesibles y geometría idénticos en 12 vistas.');
} finally { await navegador.close(); }
