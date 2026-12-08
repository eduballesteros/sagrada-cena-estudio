// Comprueba carga voluntaria, conservación de datos y foco móvil sin tocar referencias.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'reduce' });
const errores = [];
pagina.on('pageerror', error => errores.push(String(error)));
const abrir = async nombre => {
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  await pagina.getByRole('button', { name: new RegExp('^' + nombre + ' ') }).click();
};
try {
  await abrir('Agenda semanal');
  assert.equal(await pagina.locator('#fecha-semana').inputValue(), '');
  assert.equal(await pagina.getByRole('button', { name: 'Cargar semana habitual', exact: true }).isDisabled(), true);
  await pagina.getByRole('button', { name: 'Próximo lunes', exact: true }).click();
  const semana = await pagina.locator('#fecha-semana').inputValue();
  assert.equal(new Date(semana + 'T12:00:00').getDay(), 1);
  await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
  assert.equal(await pagina.locator('#secciones-0 li').count(), 0);
  await pagina.locator('#cabecera-0').fill('Lunes personalizado');
  await pagina.getByRole('button', { name: 'Cargar semana habitual', exact: true }).click();
  assert.equal(await pagina.locator('#cabecera-0').inputValue(), 'Lunes personalizado');
  assert.equal(await pagina.locator('#texto-openingHours').inputValue(), '');
  assert.equal(await pagina.locator('#review').isChecked(), false);
  assert.equal(await pagina.locator('#secciones-3 li').count(), 4);
  const cuerpo = pagina.locator('#secciones-0 textarea').first();
  await cuerpo.fill('Texto manual que debe conservarse');
  await pagina.locator('#review').check();
  pagina.once('dialog', dialogo => dialogo.dismiss());
  await pagina.getByRole('button', { name: 'Cargar semana habitual', exact: true }).click();
  assert.equal(await cuerpo.inputValue(), 'Texto manual que debe conservarse');
  assert.equal(await pagina.locator('#review').isChecked(), true);
  pagina.once('dialog', dialogo => dialogo.accept());
  await pagina.getByRole('button', { name: 'Cargar semana habitual', exact: true }).click();
  assert.notEqual(await cuerpo.inputValue(), 'Texto manual que debe conservarse');
  assert.equal(await pagina.locator('#review').isChecked(), false);
  await pagina.getByRole('button', { name: '1 · Portada', exact: true }).click();
  await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
  assert.equal(await pagina.locator('#secciones-3 li').count(), 4);

  for (const nombre of ['Culto con Titular', 'Convocatoria', 'Crónica', 'Evento con inscripción', 'Campaña', 'Agenda diaria']) {
    await abrir(nombre);
    await pagina.getByRole('button', { name: 'Hoy', exact: true }).click();
    assert.ok(await pagina.locator('input[type=date]').first().inputValue(), nombre);
    if (nombre === 'Culto con Titular' || nombre === 'Convocatoria') {
      await pagina.locator('#texto-details').fill('Fecha visible manual');
      await pagina.getByRole('button', { name: 'Hoy', exact: true }).click();
      assert.equal(await pagina.locator('#texto-details').inputValue(), 'Fecha visible manual');
    }
  }
  const medidas = [];
  for (const nombre of ['Evento con inscripción', 'Campaña', 'Domingo y oración', 'Evento externo', 'Crónica']) {
    await abrir(nombre);
    assert.equal(await pagina.locator('main button:not([type])').count(), 0, nombre);
    assert.equal(await pagina.getByText('Variante visual', { exact: true }).count(), 0);
    for (const ancho of [320, 390, 900]) {
      await pagina.setViewportSize({ width: ancho, height: 844 });
      const titulo = pagina.locator('input[id$="titulo"], input[id$="title"], textarea[id$="titulo"], textarea[id$="title"]').first();
      await titulo.fill('Prueba de foco');
      await pagina.getByRole('button', { name: 'Revisar', exact: true }).click();
      const bloque = pagina.locator('[data-campo="' + await titulo.getAttribute('id') + '"]');
      await bloque.first().waitFor({ state: 'visible' });
      await bloque.first().click();
      await pagina.waitForFunction(() => document.activeElement?.getAttribute('data-salto-lienzo') === 'true');
      const medida = await titulo.evaluate(elemento => {
        const barra = document.querySelector('[data-barra-acciones]').getBoundingClientRect();
        const campo = elemento.getBoundingClientRect();
        return { arriba: campo.top, barra: barra.bottom, foco: document.activeElement === elemento };
      });
      assert.ok(medida.foco && medida.arriba >= medida.barra, `${nombre} ${ancho}: ${JSON.stringify(medida)}`);
      medidas.push({ nombre, ancho, ...medida });
      const salto = pagina.getByRole('link', { name: 'Saltar a la vista previa', exact: true });
      await salto.focus(); await salto.press('Enter');
      await pagina.waitForFunction(() => document.activeElement?.id === 'lienzo');
      await pagina.getByRole('button', { name: 'Editar', exact: true }).click();
    }
    await pagina.setViewportSize({ width: 1440, height: 1100 });
  }
  assert.deepEqual(errores, []);
  await fs.writeFile(path.join(raiz, 'agy-08-resultados.json'), JSON.stringify({ semana, medidas, errores }, null, 2));
  console.log('Semana voluntaria y cancelación, seis accesos Hoy y 15 saltos de foco móviles correctos.');
} finally { await navegador.close(); }
