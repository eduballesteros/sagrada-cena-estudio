// Pruebas de interacción P01. Un solo navegador; ejecutar después de compilar.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(auditoria, 'p01');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1000 } });
const errores = [], pruebas = [], capturas = [], arboles = [];
pagina.on('pageerror', error => errores.push(String(error)));
await pagina.addInitScript(() => {
  window.__tintas = [];
  const pintar = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (texto, ...argumentos) {
    if (this.canvas.closest('#lienzo')) window.__tintas.push(String(texto));
    return pintar.call(this, texto, ...argumentos);
  };
});
const abrir = async () => {
  await pagina.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
};
const quieto = async () => {
  await pagina.waitForFunction(() => [...document.querySelectorAll('[aria-busy]')].every(nodo => nodo.getAttribute('aria-busy') !== 'true'));
  await pagina.waitForTimeout(150);
};
async function captura(nombre) { await pagina.screenshot({ path: path.join(destino, nombre + '.png') }); capturas.push(nombre); }
async function confirmar() { if (await pagina.getByRole('dialog').count()) await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click(); }
try {
  await abrir();
  await quieto();
  const tarjetas = pagina.locator('button').filter({ hasText: 'Úsala para' });
  assert.equal(await tarjetas.count(), 17);
  for (const tarjeta of await tarjetas.all()) assert.ok(await tarjeta.locator('canvas').count());
  await captura('galeria-escritorio');
  pruebas.push('17 tarjetas con caso editorial y miniatura del motor.');

  // Agenda libre: escritura real, con espacios, sin usar la sintaxis de pegado.
  await pagina.getByLabel('Plantilla oficial', { exact: true }).selectOption('M02'); await confirmar();
  await pagina.getByLabel('Variante', { exact: true }).selectOption('2'); await confirmar();
  await pagina.locator('#texto-title').fill('Agenda aprobada');
  for (const [indice, dia, acto] of [[1, 'Lunes 7', 'Primer acto aprobado'], [2, 'Miércoles 9', 'Segundo acto aprobado'], [3, 'Viernes 11', 'Tercer acto aprobado']]) {
    await pagina.getByRole('button', { name: 'Añadir acto', exact: true }).click();
    await pagina.getByRole('textbox', { name: `Día del acto ${indice} (obligatorio)`, exact: true }).pressSequentially(dia);
    await pagina.getByRole('textbox', { name: `Descripción del acto ${indice} (obligatorio)`, exact: true }).pressSequentially(acto);
  }
  await pagina.getByRole('button', { name: 'Subir acto 3', exact: true }).click();
  assert.equal(await pagina.getByRole('textbox', { name: 'Día del acto 2 (obligatorio)', exact: true }).inputValue(), 'Viernes 11');
  await pagina.getByRole('button', { name: 'Quitar acto 3', exact: true }).click();
  await quieto();
  arboles.push('AGENDA LIBRE\n' + await pagina.locator('#texto-rows').ariaSnapshot());
  await captura('agenda-escritorio');
  const antes = await pagina.locator('#lienzo canvas').evaluate(canvas => canvas.toDataURL());
  await pagina.locator('[class*="help"]').evaluateAll(nodos => nodos.forEach(nodo => { nodo.textContent = 'AYUDA QUE NO DEBE EXPORTARSE'; }));
  const despues = await pagina.locator('#lienzo canvas').evaluate(canvas => canvas.toDataURL());
  assert.equal(antes, despues);
  const tintas = await pagina.evaluate(() => window.__tintas);
  assert.ok(tintas.some(texto => texto.includes('Primer acto aprobado')));
  assert.ok(!tintas.some(texto => /Recomendación:|Ayuda:|AYUDA QUE|MUESTRA|sin validez editorial/i.test(texto)));
  await fs.writeFile(path.join(destino, 'agenda.png'), Buffer.from(antes.split(',')[1], 'base64'));
  pruebas.push('Agenda de tres días escrita sin |; subir, quitar y espacios conservados. Ayudas ausentes del PNG y de fillText.');

  await pagina.setViewportSize({ width: 390, height: 844 });
  await pagina.locator('#texto-rows').scrollIntoViewIfNeeded();
  assert.ok(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await captura('agenda-390');
  await pagina.getByRole('button', { name: 'Revisar', exact: true }).click();
  await quieto(); await captura('lienzo-390');
  await pagina.locator('[data-campo="texto-title"]').click({ force: true });
  await pagina.waitForFunction(() => document.activeElement?.id === 'texto-title');
  assert.equal(await pagina.locator('#texto-title').inputValue(), 'Agenda aprobada');
  await pagina.getByLabel('Plantilla oficial', { exact: true }).selectOption('M05');
  await pagina.getByRole('dialog').waitFor(); await captura('cambio-390');
  await pagina.getByRole('button', { name: 'Conservar mi trabajo', exact: true }).click();
  assert.equal(await pagina.locator('#texto-title').inputValue(), 'Agenda aprobada');
  pruebas.push('390 px sin desbordamiento; P04 devuelve foco y conserva la agenda; diálogo conserva el trabajo.');

  // Vocabulario y estados accesibles de todas las variantes libres vigentes.
  await pagina.setViewportSize({ width: 1440, height: 1000 });
  for (const [plantilla, variantes] of [['M01', 2], ['M02', 3], ['M02B', 1], ['M03', 4], ['M04', 1], ['M05', 3], ['M06', 1]]) {
    await abrir();
    await pagina.getByLabel('Plantilla oficial', { exact: true }).selectOption(plantilla); await confirmar();
    for (let variante = 0; variante < variantes; variante++) {
      await pagina.getByLabel('Variante', { exact: true }).selectOption(String(variante)); await confirmar();
      const datos = await pagina.locator('input[id^="texto-"],textarea[id^="texto-"]').evaluateAll(controles => controles.map(control => ({ nombre: control.getAttribute('aria-label'), valor: control.value })));
      assert.ok(datos.length);
      assert.ok(datos.every(dato => /\((obligatorio|opcional)\)/.test(dato.nombre) && dato.valor === ''));
      assert.ok(datos.every(dato => !/^(Texto|Lugar, predicador o referencia) \(/.test(dato.nombre)));
      arboles.push(`${plantilla}/${variante}\n` + await pagina.locator('#texto-title').ariaSnapshot());
    }
  }
  pruebas.push('Nombres accesibles contextuales y campos vacíos: todas las variantes libres M01–M06 y M02B.');

  for (const modelo of ['culto-titular', 'evento-inscripcion', 'cronica', 'domingo-oracion', 'campana', 'evento-externo', 'agenda-semanal', 'agenda-diaria', 'convocatoria']) {
    await abrir(); await pagina.locator('#modelo-' + modelo).click(); await confirmar(); await quieto();
    assert.ok(await pagina.locator('input[type="date"]').evaluateAll(controles => controles.every(control => control.value === '')));
    const campos = pagina.locator('textarea,input:not([type]),input[type="text"]');
    const datos = await campos.evaluateAll(controles => controles.map(control => ({ id: control.id, valor: control.value })));
    assert.ok(datos.every(dato => !/2026|19:30|18:00|Jeremías|Archidiócesis|Humildad|Convivencia/.test(dato.valor)), modelo);
    arboles.push(`${modelo}\n` + await pagina.locator('main').ariaSnapshot());
    if (modelo === 'agenda-semanal') {
      await pagina.locator('#fecha-semana').fill('2026-12-07');
      await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
      for (const dia of [0, 2]) {
        const seccion = pagina.locator('#secciones-' + dia);
        await seccion.getByRole('button', { name: /^Añadir acto a / }).click();
        await seccion.locator('textarea').fill(dia ? 'Acto del miércoles' : 'Acto del lunes');
      }
      await quieto(); await pagina.locator('#secciones-0').scrollIntoViewIfNeeded(); await captura('semana-guiada');
    }
    if (modelo === 'evento-inscripcion') {
      await pagina.getByRole('combobox', { name: /^Variante del evento/ }).selectOption('entrada'); await confirmar();
      assert.equal(await pagina.locator('input[type="date"]').first().inputValue(), '');
    }
  }
  pruebas.push('M07, M08 y nueve modelos guiados: fechas y datos sensibles vacíos; agenda semanal rellenada por días sin |; variante Concierto sin fecha precargada.');
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ pruebas, errores, capturas }, null, 2));
  await fs.writeFile(path.join(destino, 'accesibilidad.txt'), arboles.join('\n\n'));
  const tokens = await fs.readFile('src/styles/variables.css', 'utf8');
  await fs.writeFile(path.join(destino, 'hoja.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><title>P01 · Sagrada Cena</title><style>${tokens} body{background:var(--color-paper);color:var(--color-ink);font-family:Arial,sans-serif;margin:32px} .capturas{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px} img{max-width:100%;border:1px solid var(--color-line)} a{color:var(--color-burgundy)}</style><h1>P01 · Sagrada Cena</h1><p>Pruebas locales headless. No sustituyen lector de pantalla ni móvil físicos.</p><ul>${pruebas.map(prueba => `<li>${prueba}</li>`).join('')}</ul><p><a href="resultados.json">Resultados</a> · <a href="accesibilidad.txt">Árboles de accesibilidad</a> · <a href="agenda.png">PNG de la agenda</a></p><div class="capturas">${capturas.map(nombre => `<figure><figcaption>${nombre}</figcaption><a href="${nombre}.png"><img src="${nombre}.png" alt="${nombre}"></a></figure>`).join('')}</div></html>`);
}
console.log(pruebas.join('\n'));
console.log('Hoja: ' + path.join(destino, 'hoja.html'));
