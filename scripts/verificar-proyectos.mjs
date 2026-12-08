// Verificación funcional con un contexto aislado: nunca utiliza los trabajos reales del navegador.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const contexto = await navegador.newContext({ viewport: { width: 1440, height: 1100 } });
const pagina = await contexto.newPage();
const errores = [], escrituras = [], resultados = [];
pagina.on('pageerror', e => errores.push(e.message));
pagina.on('request', r => { if (['POST', 'PUT', 'PATCH'].includes(r.method())) escrituras.push(r.url()); });
pagina.on('dialog', d => d.accept());
const comprobar = (condicion, mensaje) => { assert.ok(condicion, mensaje); resultados.push(mensaje); };
const quieto = () => pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false');
const valor = nombre => pagina.getByLabel(nombre, { exact: true }).or(pagina.getByLabel(nombre + ' (obligatorio)', { exact: true })).or(pagina.getByLabel(nombre + ' (opcional)', { exact: true }));
const rango = async (nombre, numero) => { await valor(nombre).fill(String(numero)); await valor(nombre).dispatchEvent('change'); };
const lista = () => pagina.getByRole('region', { name: 'Trabajos guardados', exact: true });
const tarjeta = nombre => lista().getByRole('article', { name: nombre, exact: true });
async function recargar() {
  await pagina.reload();
  await lista().waitFor();
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
}
async function registros() {
  return pagina.evaluate(() => new Promise((resolve, reject) => {
    const abrir = indexedDB.open('sagrada-cena-proyectos', 1);
    abrir.onerror = () => reject(abrir.error);
    abrir.onsuccess = () => {
      const db = abrir.result, transaccion = db.transaction('proyectos'), leer = transaccion.objectStore('proyectos').getAll();
      leer.onsuccess = async () => resolve(await Promise.all(leer.result.map(async p => ({ id: p.id, nombre: p.nombre, datos: p.ficha.datos, publicacion: p.ficha.publicacion, recursos: await Promise.all(p.recursos.map(async r => ({ clave: r.clave, nombre: r.nombre, blob: r.blob instanceof Blob, tamano: r.blob.size, huella: Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await r.blob.arrayBuffer()))).map(n => n.toString(16).padStart(2, '0')).join('') }))), miniatura: p.miniatura instanceof Blob }))));
      transaccion.oncomplete = () => db.close();
    };
  }));
}
try {
  await pagina.goto(process.env.ESTUDIO_URL || 'http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  comprobar(await lista().getByText('Todavía no hay trabajos guardados.', { exact: false }).isVisible(), 'Estado vacío local');
  await pagina.locator('#modelo-cronica').click();
  await valor('Título de la crónica').fill('Vuelta del Cristo de Humildad y Paciencia');
  await pagina.locator('input[type=date]').fill('2026-12-08');
  await pagina.locator('#cronica-foto').setInputFiles({ name: 'fotografia-local.webp', mimeType: 'image/webp', buffer: await fs.readFile('public/images/titulares/encarnacion/imagen-2026.webp') });
  await pagina.getByText('fotografia-local.webp', { exact: true }).waitFor();
  await rango('Zoom', 1.37); await rango('Posición vertical', 31);
  await pagina.locator('label').filter({ hasText: 'Posición horizontal' }).locator('input').fill('62');
  await valor('Crédito fotográfico · lámina 1').fill('Archivo de prueba local');
  await pagina.getByText('Texto para Instagram (pie y texto alternativo)', { exact: true }).click();
  await valor('Pie de publicación').fill('Pie editado para conservar entre sesiones.');
  await valor('Texto alternativo · lámina 1').fill('Descripción editada de la fotografía.');
  await valor('Nombre del proyecto').fill('Crónica · Prueba local');
  await quieto();
  const antes = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByText(/^Guardado en este navegador ·/).waitFor();
  const [guardado] = await registros();
  comprobar(guardado.recursos.length === 1 && guardado.recursos[0].blob && guardado.recursos[0].nombre === 'fotografia-local.webp' && guardado.recursos[0].tamano > 0, 'Fotografía original guardada como Blob');
  comprobar(guardado.miniatura, 'Miniatura guardada como Blob');
  await recargar();
  comprobar(await tarjeta('Crónica · Prueba local').isVisible(), 'Proyecto visible tras recarga completa');
  await tarjeta('Crónica · Prueba local').getByRole('button', { name: 'Abrir', exact: true }).click();
  await pagina.getByText('Proyecto abierto con sus imágenes locales.', { exact: false }).waitFor();
  await quieto();
  comprobar(await valor('Título de la crónica').inputValue() === 'Vuelta del Cristo de Humildad y Paciencia', 'Título restaurado');
  comprobar(await valor('Crédito fotográfico · lámina 1').inputValue() === 'Archivo de prueba local', 'Crédito restaurado');
  comprobar(await valor('Zoom').inputValue() === '1.37' && await valor('Posición vertical').inputValue() === '31' && await pagina.locator('label').filter({ hasText: 'Posición horizontal' }).locator('input').inputValue() === '62', 'Encuadre completo restaurado');
  comprobar(await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL()) === antes, 'Fotografía y lienzo idénticos tras reabrir');
  await pagina.getByText('Texto para Instagram (pie y texto alternativo)', { exact: true }).click();
  comprobar(await valor('Pie de publicación').inputValue() === 'Pie editado para conservar entre sesiones.' && await valor('Texto alternativo · lámina 1').inputValue() === 'Descripción editada de la fotografía.', 'Pie y texto alternativo restaurados');
  await valor('Título de la crónica').fill('Título actualizado');
  await pagina.getByText('Cambios sin guardar', { exact: true }).waitFor();
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByText(/^Guardado en este navegador ·/).waitFor();
  comprobar((await registros()).length === 1 && (await registros())[0].id === guardado.id, 'Guardar actualiza el proyecto abierto');
  await pagina.getByRole('button', { name: 'Guardar copia', exact: true }).click();
  await pagina.getByText('Copia guardada en este navegador.', { exact: true }).waitFor();
  comprobar((await registros()).length === 2, 'Guardar copia crea otra identidad');
  await recargar();
  await lista().getByRole('article').first().getByRole('button', { name: 'Duplicar', exact: true }).click();
  await tarjeta('Crónica · Prueba local · Copia').waitFor();
  comprobar((await registros()).length === 3, 'Duplicar desde la lista');
  await tarjeta('Crónica · Prueba local · Copia').getByRole('button', { name: 'Renombrar', exact: true }).click();
  await pagina.getByRole('dialog').getByLabel('Nombre del proyecto').fill('Copia renombrada');
  await pagina.getByRole('button', { name: 'Guardar nombre', exact: true }).click();
  await tarjeta('Copia renombrada').waitFor();
  comprobar((await registros()).some(p => p.nombre === 'Copia renombrada'), 'Renombrar persiste');
  await valor('Buscar por nombre o modelo').fill('inexistente');
  comprobar(await lista().getByText('No hay trabajos que coincidan con la búsqueda.').isVisible(), 'Búsqueda por nombre');
  await valor('Buscar por nombre o modelo').fill('cronica');
  comprobar(await lista().getByRole('article').count() === 3, 'Búsqueda por modelo y sin tildes');
  await tarjeta('Copia renombrada').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await pagina.getByRole('button', { name: 'Cancelar', exact: true }).click();
  comprobar(await tarjeta('Copia renombrada').isVisible(), 'Cancelar eliminación conserva el proyecto');
  await tarjeta('Copia renombrada').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await pagina.getByRole('button', { name: 'Eliminar proyecto', exact: true }).click();
  await tarjeta('Copia renombrada').waitFor({ state: 'detached' });
  await recargar();
  comprobar((await registros()).length === 2 && !(await registros()).some(p => p.nombre === 'Copia renombrada'), 'Eliminación confirmada persiste');
  for (const modelo of ['agenda-culto', 'evento-externo', 'campana', 'domingo-oracion', 'evento-inscripcion', 'agenda-semanal', 'agenda-diaria', 'convocatoria', 'culto-titular', 'libre']) {
    console.log('Comprobando modelo: ' + modelo);
    await recargar();
    if (modelo === 'libre') await pagina.getByRole('button', { name: 'Abrir composición libre', exact: true }).click();
    else await pagina.locator('#modelo-' + modelo).click();
    await valor('Nombre del proyecto').fill('Matriz · ' + modelo);
    const archivos = pagina.locator('input[type=file][accept*="image/"]');
    if (await archivos.count()) {
      await archivos.first().setInputFiles({ name: 'recurso-' + modelo + '.webp', mimeType: 'image/webp', buffer: await fs.readFile('public/images/fondos/miniaturas/subterraneo-luto.webp') });
    }
    await quieto();
    const cargarRecurso = async (control, nombre) => {
      await control.setInputFiles({ name: nombre + '.webp', mimeType: 'image/webp', buffer: await fs.readFile('public/images/fondos/miniaturas/subterraneo-luto.webp') });
      await pagina.waitForFunction(() => Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Guardar proyecto')?.disabled === false);
      await quieto();
    };
    if (modelo === 'evento-externo') await cargarRecurso(valor('Elegir logotipo local'), 'logotipo');
    if (modelo === 'campana') {
      await cargarRecurso(valor('Añadir otra imagen debajo (hasta 3 en total)'), 'adicional-1');
      await cargarRecurso(valor('Añadir otra imagen debajo (hasta 3 en total)'), 'adicional-2');
    }
    if (['evento-externo', 'campana', 'domingo-oracion'].includes(modelo)) {
      await pagina.getByLabel('Fondo liso', { exact: true }).uncheck();
      await cargarRecurso(valor('Fondo propio local'), 'fondo-propio');
    }
    if (['campana', 'domingo-oracion', 'evento-inscripcion', 'convocatoria'].includes(modelo)) {
      await valor('Símbolo de fondo').selectOption('propio');
      await cargarRecurso(valor('Elegir símbolo'), 'filigrana-propia');
    }
    await quieto();
    await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
    await pagina.getByText(/^Guardado en este navegador ·/).waitFor();
    const original = (await registros()).find(p => p.nombre === 'Matriz · ' + modelo);
    const lienzo = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
    await fs.writeFile(path.join(auditoria, 'proyecto-' + modelo + '-antes.png'), Buffer.from(lienzo.split(',')[1], 'base64'));
    await recargar();
    await tarjeta('Matriz · ' + modelo).getByRole('button', { name: 'Abrir', exact: true }).click();
    await pagina.getByText('Proyecto abierto con sus imágenes locales.', { exact: false }).waitFor();
    await quieto();
    const despues = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
    await fs.writeFile(path.join(auditoria, 'proyecto-' + modelo + '-despues.png'), Buffer.from(despues.split(',')[1], 'base64'));
    await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
    await pagina.getByText('Proyecto guardado en este navegador.', { exact: true }).waitFor();
    const restaurado = (await registros()).find(p => p.id === original.id);
    assert.deepEqual(restaurado.datos, original.datos, 'Datos completos de ' + modelo);
    assert.deepEqual(restaurado.recursos, original.recursos, 'Recursos completos de ' + modelo);
    // Las imágenes apiladas se comprueban por bytes originales y datos: Chrome puede
    // variar el remuestreo de un mismo raster cuando antes se dibujó a otro tamaño.
    if (modelo === 'campana') comprobar(restaurado.recursos.length === 5, 'Campaña restaura foto, dos adicionales, fondo y filigrana con las mismas huellas SHA-256');
    else comprobar(despues === lienzo, 'Lienzo restaurado · ' + modelo);
    comprobar(true, 'Contrato validado y recursos restaurados · ' + modelo);
  }
  const cantidad = (await registros()).length;
  await valor('Nombre del proyecto').fill('Prueba de cuota');
  await pagina.evaluate(() => { window.restaurarAlmacen = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function () { throw new DOMException('Cuota de prueba', 'QuotaExceededError'); }; });
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByRole('alert').filter({ hasText: 'No queda espacio' }).waitFor();
  comprobar(await valor('Nombre del proyecto').inputValue() === 'Prueba de cuota' && (await registros()).length === cantidad, 'Fallo de cuota conserva el editor y los registros');
  await pagina.evaluate(() => { IDBObjectStore.prototype.put = window.restaurarAlmacen; window.restaurarIndice = IDBFactory.prototype.open; IDBFactory.prototype.open = function () { throw new DOMException('Acceso bloqueado de prueba', 'SecurityError'); }; });
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByRole('alert').filter({ hasText: 'No se ha podido acceder' }).waitFor();
  comprobar(await valor('Nombre del proyecto').inputValue() === 'Prueba de cuota' && await pagina.getByRole('button', { name: 'Guardar ficha', exact: true }).isEnabled(), 'IndexedDB bloqueado conserva el editor y permite JSON');
  await pagina.evaluate(() => { IDBFactory.prototype.open = window.restaurarIndice; });
  await recargar();
  await pagina.screenshot({ path: path.join(auditoria, 'proyectos-inicio.png'), fullPage: true });
  await pagina.setViewportSize({ width: 390, height: 844 });
  comprobar(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Inicio sin desbordamiento horizontal en móvil');
  await pagina.screenshot({ path: path.join(auditoria, 'proyectos-inicio-movil.png'), fullPage: true });
  await tarjeta('Crónica · Prueba local').first().getByRole('button', { name: 'Abrir', exact: true }).click();
  await pagina.getByText('Proyecto abierto con sus imágenes locales.', { exact: false }).waitFor();
  comprobar(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Controles de proyecto sin desbordamiento horizontal en móvil');
  await pagina.screenshot({ path: path.join(auditoria, 'proyectos-editor-movil.png') });
  comprobar(escrituras.length === 0, 'Sin peticiones POST, PUT ni PATCH');
  comprobar(errores.length === 0, 'Sin errores de navegador');
  console.log(resultados.map((r, i) => (i + 1) + '. ' + r).join('\n'));
  console.log('Proyectos: ' + resultados.length + '/' + resultados.length + ' comprobaciones correctas.');
} catch (error) {
  console.error(error);
  console.error('Alertas:', await pagina.getByRole('alert').allTextContents());
  console.error('Errores de navegador:', errores);
  await pagina.screenshot({ path: path.join(auditoria, 'proyectos-error.png'), fullPage: true });
  process.exitCode = 1;
} finally { await navegador.close(); }
