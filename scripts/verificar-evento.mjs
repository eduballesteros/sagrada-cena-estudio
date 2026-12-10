import { nombreCampo, mismosPixeles, urlEstudio } from './apoyo-verificacion.mjs';
// Verificación funcional con un único Chrome headless; evidencias fuera del repositorio.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(auditoria, 'evidence/evento-inscripcion');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const casos = [], imagenes = [], errores = [];
pagina.on('pageerror', error => errores.push(String(error)));
const campo = nombre => pagina.getByLabel(nombreCampo(nombre));
const quieto = async () => { await pagina.waitForFunction(() => document.querySelector('#lienzo')?.getAttribute('aria-busy') === 'false'); };
const comprobar = (nombre, resultado) => { assert.ok(resultado, nombre); casos.push({ nombre, resultado: 'Cumplido' }); };
async function descargar(nombre) {
  console.log('Comprobando ' + nombre);
  await quieto();
  const boton = pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true });
  assert.ok(await boton.isEnabled(), nombre + ': descarga habilitada');
  const espera = pagina.waitForEvent('download'); await boton.click(); const archivo = await espera;
  const ruta = path.join(destino, nombre + '.png'); await archivo.saveAs(ruta);
  const bytes = await fs.readFile(ruta);
  const canvas = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
  assert.ok(await mismosPixeles(bytes, Buffer.from(canvas.split(',')[1], 'base64')), 'Descarga igual al lienzo');
  imagenes.push({ nombre, datos: canvas });
  casos.push({ nombre, resultado: 'Cumplido', archivo: archivo.suggestedFilename(), ancho: bytes.readUInt32BE(16), alto: bytes.readUInt32BE(20) });
}
try {
  await pagina.goto(urlEstudio);
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
  const tarjeta = pagina.getByRole('button', { name: /^Evento con inscripción / });
  comprobar('Miniatura Canvas y destino visibles', await tarjeta.locator('canvas').count() === 1 && /publicación/i.test(await tarjeta.innerText()));
  await tarjeta.click();
  await campo('Fecha del evento').fill('2026-11-14');
  await campo('Fecha límite de inscripción').fill('2026-11-10');
  const datos = {
    'Antetítulo opcional': 'Convivencia', 'Título del evento': 'Convivencia en El Rocío',
    'Lugar del evento': 'El Rocío · Almonte', 'Salida: hora y punto de encuentro': '08:00 h · Plaza Ponce de León',
    'Vuelta: hora y lugar o estimación': '20:00 h · El Rocío', 'Forma y lugar de pago': 'Mayordomía · transferencia',
    'Nota breve opcional': 'Plazas limitadas',
  };
  for (const [nombre, valor] of Object.entries(datos)) await campo(nombre).fill(valor);
  for (let i = 1; i <= 3; i++) {
    if (i > 1) await pagina.getByRole('button', { name: 'Añadir grupo', exact: true }).click();
    await campo('Nombre del grupo · grupo ' + i).fill(['Hermanos', 'No hermanos', 'Menores'][i - 1]);
    await campo('Con autobús · grupo ' + i).fill(['25 €', '30 €', '15 €'][i - 1]);
    await campo('Sin autobús · grupo ' + i).fill(['15 €', '20 €', '10 €'][i - 1]);
  }
  await descargar('completo-sin-foto-4-5');
  const antes = await campo('Título del evento').inputValue();
  const imagenSinSello = await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL());
  for (const sello of ['Aplazado', 'Cancelado', 'Completo']) {
    await campo('Sello de estado').selectOption(sello);
    if (sello === 'Cancelado') await campo('Texto del sello').fill('CANCELADA');
    await descargar('sello-' + sello.toLowerCase() + '-4-5');
    await campo('Sello de estado').selectOption('');
    comprobar('Retirar ' + sello + ' conserva datos', await campo('Título del evento').inputValue() === antes && await campo('Con autobús · grupo 3').inputValue() === '15 €');
    await quieto();
    comprobar('Retirar ' + sello + ' recupera los mismos píxeles', imagenSinSello === await pagina.locator('#lienzo canvas').evaluate(c => c.toDataURL()));
  }
  await campo('Elegir fotografía').setInputFiles(path.resolve('public/images/titulares/encarnacion/imagen-2026.webp'));
  await campo('Crédito fotográfico opcional').fill('Autoría de prueba');
  await descargar('completo-con-foto-4-5');
  await campo('Sello de estado').selectOption('Cancelado');
  await campo('Texto del sello').fill('CANCELADA');
  await campo('Sello de estado').selectOption('Completo');
  comprobar('Cambiar estado recupera el texto correspondiente', await campo('Texto del sello').inputValue() === 'COMPLETO');
  await campo('Sello de estado').selectOption('Cancelado');
  comprobar('Concordancia manual conservada por estado', await campo('Texto del sello').inputValue() === 'CANCELADA');
  await campo('Sello de estado').selectOption('');
  // Fecha manual conservada y restauración por teclado con retorno de foco.
  await campo('Fecha del evento (texto)').fill('Fecha revisada');
  await campo('Fecha del evento').fill('2027-01-02');
  comprobar('Fecha manual conservada al cambiar año', await campo('Fecha del evento (texto)').inputValue() === 'Fecha revisada');
  const restaurar = pagina.getByRole('button', { name: 'Restaurar texto del modelo: Fecha del evento (texto)', exact: true });
  await restaurar.focus(); await pagina.keyboard.press('Enter');
  comprobar('Restauración de fecha con teclado y foco', await campo('Fecha del evento (texto)').inputValue() === 'Sábado 2 de enero' && await campo('Fecha del evento (texto)').evaluate(e => document.activeElement === e));
  await campo('Fecha límite de inscripción').fill('2026-12-31');
  comprobar('Límite al cambiar mes y año', await campo('Fecha límite (texto)').inputValue() === 'Hasta el jueves 31 de diciembre');
  await campo('Fecha del evento').fill('2026-11-14');
  await campo('Fecha límite de inscripción').fill('2026-11-10');
  for (let i = 1; i <= 3; i++) await campo('Con autobús · grupo ' + i).fill('');
  await descargar('sin-autobus-4-5');
  await campo('Antetítulo opcional').fill(''); await campo('Nota breve opcional').fill('');
  await descargar('opcionales-vacios-4-5');
  // Contenido que necesita el reparto en dos páginas, sin perder textos ni fotografía.
  await campo('Nota breve opcional').fill('Documentación necesaria para la convivencia y confirmación de asistencia. '.repeat(7));
  await quieto();
  comprobar('Exceso propone carrusel y bloquea descarga', await pagina.getByRole('button', { name: 'Activar Carrusel de dos láminas', exact: true }).count() === 1 && await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).isDisabled());
  const nota = await campo('Nota breve opcional').inputValue();
  await pagina.getByRole('button', { name: 'Activar Carrusel de dos láminas', exact: true }).click();
  await campo('Sello de estado').selectOption('Completo');
  await descargar('carrusel-01-4-5');
  await pagina.getByRole('button', { name: '02 · Horarios e inscripción', exact: true }).click();
  await descargar('carrusel-02-4-5');
  comprobar('Carrusel conserva datos', await campo('Nota breve opcional').inputValue() === nota && await campo('Crédito fotográfico opcional').inputValue() === 'Autoría de prueba');
  if (await campo('Formato').count()) {
    await campo('Formato').selectOption('9-16');
    await descargar('carrusel-02-9-16');
    await pagina.getByRole('button', { name: '01 · Evento y precios', exact: true }).click();
    await descargar('carrusel-01-9-16');
    await campo('Modo de composición').selectOption('una');
    await campo('Nota breve opcional').fill('Plazas limitadas');
    for (let i = 1; i <= 3; i++) await campo('Con autobús · grupo ' + i).fill(['25 €', '30 €', '15 €'][i - 1]);
    await descargar('completo-con-foto-9-16');
    await pagina.getByRole('button', { name: 'Quitar fotografía', exact: true }).click();
    await descargar('completo-sin-foto-9-16');
    comprobar('Historia conserva fechas y precios', await campo('Fecha del evento').inputValue() === '2026-11-14' && await campo('Sin autobús · grupo 3').inputValue() === '10 €');
  }
  await campo('Título del evento').fill('Palabralarguisima'.repeat(30));
  await quieto();
  comprobar('Palabra imposible bloquea descarga sin partirse', await pagina.getByRole('button', { name: /^Descargar (?:imagen|esta lámina)$/, exact: true }).isDisabled());
  assert.deepEqual(errores, []);
  // Contraste de cada pareja de texto usada en la pieza, resuelta de los tokens CSS.
  const contrastes = await pagina.locator('#lienzo canvas').evaluate(elemento => {
    const css = getComputedStyle(elemento);
    const luminancia = clave => {
      const color = css.getPropertyValue('--color-' + clave).trim();
      const hex = color.length === 4 ? '#' + [...color.slice(1)].map(c => c + c).join('') : color;
      const canales = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      return canales[0] * .2126 + canales[1] * .7152 + canales[2] * .0722;
    };
    return [['ink', 'paper'], ['ink', 'wash'], ['burgundy', 'paper'], ['white', 'burgundy-band'], ['muted', 'paper']].map(([texto, fondo]) => {
      const a = luminancia(texto), b = luminancia(fondo); return { texto, fondo, relacion: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) };
    });
  });
  comprobar('Contraste de todos los textos ≥ 4,5:1', contrastes.every(item => item.relacion >= 4.5));
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ casos, contrastes, errores }, null, 2));
  const hoja = '<html lang="es"><meta charset="utf-8"><title>Evento · hoja de contactos</title><body style="background:var(--color-paper);font-family:sans-serif"><h1>Evento con inscripción · pruebas</h1><div style="display:grid;grid-template-columns:repeat(4,240px);gap:20px">' + imagenes.map(({ nombre, datos }) => `<figure style="margin:0"><img width="240" src="${datos}"><figcaption>${nombre}</figcaption></figure>`).join('') + '</div></body></html>';
  await fs.writeFile(path.join(destino, 'contactos.html'), hoja);
  await pagina.setContent(hoja); await pagina.setViewportSize({ width: 1100, height: 900 });
  await pagina.screenshot({ path: path.join(destino, 'contactos.png'), fullPage: true });
  console.log(JSON.stringify({ casos: casos.length, destino, errores }, null, 2));
} catch (error) { console.log((await pagina.locator('body').innerText()).slice(0,6000)); await pagina.screenshot({path:path.join(destino,'error.png'),fullPage:true}); throw error; } finally { await navegador.close(); }
