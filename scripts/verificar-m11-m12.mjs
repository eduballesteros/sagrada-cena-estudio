// Verificación funcional y de persistencia de M11 (Comunicado oficial y Portada de Reel) y M12 (Itinerario y Necrológica).
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const dirSalida = path.join(auditoria, 'm11-m12');
await fs.mkdir(dirSalida, { recursive: true });

const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const contexto = await navegador.newContext({ viewport: { width: 1440, height: 1100 }, acceptDownloads: true });
const pagina = await contexto.newPage();

const erroresPagina = [];
const erroresConsola = [];
const escrituras = [];
const resultados = [];

pagina.on('pageerror', e => erroresPagina.push(e.message));
pagina.on('console', m => {
  if (m.type() === 'error') erroresConsola.push(m.text());
});
pagina.on('request', r => {
  if (['POST', 'PUT', 'PATCH'].includes(r.method())) escrituras.push(`${r.method()} ${r.url()}`);
});
pagina.on('dialog', d => d.accept());

const comprobar = (condicion, mensaje) => {
  assert.ok(condicion, mensaje);
  resultados.push(mensaje);
};

const quieto = async () => {
  await pagina.waitForFunction(() => {
    const el = document.querySelector('[aria-busy]');
    return !el || el.getAttribute('aria-busy') === 'false';
  });
  await pagina.waitForTimeout(120);
};

async function leerCanvasNoVacio() {
  return pagina.evaluate(() => {
    const c = document.querySelector('#lienzo canvas');
    if (!(c instanceof HTMLCanvasElement) || c.width !== 1080) return false;
    const ctx = c.getContext('2d');
    if (!ctx) return false;
    const datos = ctx.getImageData(0, 0, Math.min(c.width, 200), Math.min(c.height, 200)).data;
    let suma = 0;
    for (let i = 0; i < datos.length; i += 4) suma += datos[i] + datos[i + 1] + datos[i + 2];
    return suma > 0;
  });
}

async function volverAGaleria() {
  const volverGuiado = pagina.getByRole('button', { name: 'Volver a la galería', exact: true });
  const cambiarModelo = pagina.getByRole('button', { name: '← Cambiar modelo', exact: true });
  if (await volverGuiado.isVisible()) {
    await volverGuiado.click();
  } else {
    await cambiarModelo.click();
  }
  const confirmar = pagina.getByRole('button', { name: /Salir sin guardar|Continuar|Descartar/i });
  if (await confirmar.isVisible({ timeout: 500 }).catch(() => false)) {
    await confirmar.click();
  }
  await pagina.locator('#modelos-inicio').waitFor();
}

try {
  const url = process.env.ESTUDIO_URL || 'http://127.0.0.1:3110';
  await pagina.goto(url);
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });

  // 1. M11 · Comunicado oficial con 2 láminas + guardado y reapertura en IndexedDB
  await pagina.locator('#modelo-comunicado').click();
  await pagina.getByRole('heading', { name: 'Comunicado oficial', exact: true }).waitFor();
  await pagina.getByRole('button', { name: 'Cabildo General', exact: true }).click();
  await pagina.locator('#comunicado-titulo').fill('Convocatoria de Cabildo General Ordinario');
  await pagina.locator('#comunicado-cuerpo1').fill('Se convoca a todos los hermanos mayores de edad al Cabildo General Ordinario de Cuentas y Cultos.');
  await pagina.locator('#comunicado-doble').check();
  await pagina.locator('#comunicado-cuerpo2').fill('La sesión tendrá lugar en la Casa Hermandad con lectura de memoria anual y aprobación de cuentas.');
  await pagina.locator('#comunicado-cierre').fill('La Junta de Gobierno');
  await pagina.getByRole('button', { name: 'Usar la fecha de hoy', exact: true }).click();
  await quieto();

  comprobar(await leerCanvasNoVacio(), 'Comunicado oficial (lámina 1 de 2) dibuja lienzo válido');
  comprobar(await pagina.getByRole('button', { name: 'Descargar todas (2)', exact: true }).isEnabled(), 'Botón «Descargar las 2 láminas» habilitado');

  // Guardar proyecto en IndexedDB
  const nombreProyecto = 'Comunicado Cabildo Prueba M11';
  await pagina.getByLabel('Nombre del proyecto', { exact: true }).fill(nombreProyecto);
  await pagina.getByRole('button', { name: 'Guardar proyecto', exact: true }).click();
  await pagina.getByText('Proyecto guardado', { exact: false }).waitFor();
  comprobar(true, 'Comunicado oficial guardado en IndexedDB');

  await volverAGaleria();
  const listaTrabajos = pagina.getByRole('region', { name: 'Trabajos guardados', exact: true });
  const tarjeta = listaTrabajos.getByRole('article', { name: nombreProyecto, exact: true });
  await tarjeta.waitFor();
  await tarjeta.getByRole('button', { name: 'Abrir', exact: true }).click();
  await pagina.getByRole('heading', { name: 'Comunicado oficial', exact: true }).waitFor();
  await quieto();
  comprobar(await pagina.locator('#comunicado-titulo').inputValue() === 'Convocatoria de Cabildo General Ordinario', 'Comunicado reabierto desde IndexedDB conserva titular');
  comprobar(await pagina.locator('#comunicado-doble').isChecked(), 'Comunicado reabierto desde IndexedDB conserva segunda lámina activa');
  comprobar(await pagina.locator('#comunicado-cuerpo2').inputValue().then(v => v.includes('Casa Hermandad')), 'Comunicado reabierto desde IndexedDB conserva cuerpo 2');

  await volverAGaleria();

  // 2. M11 · Portada de Reel (M06 en 9:16)
  await pagina.locator('#modelo-portada-reel').click();
  await pagina.getByRole('heading', { name: 'Composición libre', exact: true }).waitFor();
  await quieto();
  const dimensionesReel = await pagina.locator('#lienzo').getByText('1080 × 1920').isVisible();
  comprobar(dimensionesReel, 'Portada de Reel abre M06 en formato 9:16 (1080 × 1920)');
  comprobar(await leerCanvasNoVacio(), 'Portada de Reel dibuja lienzo válido');

  await volverAGaleria();

  // 3. M12 · Itinerario y horarios
  await pagina.locator('#modelo-itinerario').click();
  await pagina.getByRole('heading', { name: 'Itinerario y horarios', exact: true }).waitFor();
  await pagina.getByRole('button', { name: 'Itinerario y horarios', exact: true }).click();
  await pagina.locator('#itinerario-titulo').fill('Traslado al Altar Mayor');
  await pagina.getByRole('button', { name: 'Usar sede canónica', exact: true }).click();
  await pagina.locator('#itinerario-punto-punto-1-hora').fill('19:00');
  await pagina.locator('#itinerario-punto-punto-1-lugar').fill('Salida desde Los Terceros');
  await pagina.getByRole('button', { name: 'Añadir punto de paso', exact: true }).click();
  await pagina.locator('#itinerario-punto-punto-2-hora').fill('20:15');
  await pagina.locator('#itinerario-punto-punto-2-lugar').fill('Entrada en el templo');
  await pagina.locator('#itinerario-nota').fill('Se ruega puntualidad a los hermanos participantes.');
  await pagina.getByRole('button', { name: 'Usar la fecha de hoy', exact: true }).click();
  await quieto();
  comprobar(await leerCanvasNoVacio(), 'Itinerario y horarios dibuja lienzo válido');
  comprobar(await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).isEnabled(), 'Itinerario listo para exportar PNG');

  await volverAGaleria();

  // 4. M12 · Necrológica sobria
  await pagina.locator('#modelo-necrologica').click();
  await pagina.getByRole('heading', { name: 'Necrológica sobria', exact: true }).waitFor();
  await pagina.getByRole('button', { name: 'Rogad a Dios por el alma de', exact: true }).click();
  await pagina.locator('#necrologica-nombre').fill('N. H. D. Manuel García Pérez');
  await pagina.getByRole('button', { name: 'Usar oración sugerida', exact: true }).click();
  await pagina.locator('#necrologica-misa').fill('Misa funeral · Viernes 12 de diciembre · 20:00 h · Los Terceros');
  await pagina.getByRole('button', { name: /Descanse en paz/i }).click();
  await pagina.getByRole('button', { name: 'Usar la fecha de hoy', exact: true }).click();
  await quieto();
  comprobar(await leerCanvasNoVacio(), 'Necrológica sobria dibuja lienzo válido');
  comprobar(await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).isEnabled(), 'Necrológica lista para exportar PNG');

  comprobar(erroresPagina.length === 0, `Sin errores de página (${erroresPagina.length})`);
  comprobar(erroresConsola.length === 0, `Sin errores de consola (${erroresConsola.length})`);
  comprobar(escrituras.length === 0, `Sin peticiones POST/PUT/PATCH al servidor (${escrituras.length})`);

  await fs.writeFile(path.join(dirSalida, 'resultados.json'), JSON.stringify({ resultados, erroresPagina, erroresConsola, escrituras }, null, 2));
  console.log(`VERIFICACION M11-M12 OK (${resultados.length} comprobaciones)`);
  for (const r of resultados) console.log(' - ' + r);
} finally {
  await navegador.close();
}
