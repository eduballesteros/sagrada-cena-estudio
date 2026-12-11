// Regresión visual: compara píxeles RGBA con tolerancia de 2/255 y hasta un 0,1 % fuera de ella.
//
// Uso (con el servidor de desarrollo en marcha: npm run dev):
//   npm run regresion -- referencia   guarda el estado actual como referencia
//   npm run regresion                 compara el estado actual con la referencia
//   npm run regresion -- comprobar --solo agenda   limita los casos a los que contienen «agenda»
//   npm run regresion -- referencia --solo visuales   referencia independiente para M09–M16
//
// Casos: 29 combinaciones de plantilla, variante y formato (M01–M06), las dos láminas de la agenda
// semanal y las siete agendas diarias de la semana del 30/11/2026. Usa siempre los mismos datos y la
// misma semana para que el resultado no dependa del día en que se ejecuta.
//
// Las imágenes se guardan fuera del repositorio. Playwright se toma del instrumental de auditoría local
// (variable ESTUDIO_AUDITORIA o %TEMP%/estudio-redes-audit), sin añadir dependencias al proyecto.

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const auditoria = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const url = process.env.ESTUDIO_URL || 'http://127.0.0.1:3103';
const args = process.argv.slice(2);
const modo = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--solo') || 'comprobar';
const solo = args.includes('--solo') ? args[args.indexOf('--solo') + 1] : null;
if (args.includes('--solo') && (!solo || solo.startsWith('--'))) {
  console.error('Indica un filtro después de «--solo».');
  process.exit(2);
}
if (!['referencia', 'comprobar'].includes(modo)) {
  console.error('Modo desconocido: usa «referencia» o «comprobar».');
  process.exit(2);
}

const raiz = path.join(auditoria, solo === 'visuales' ? 'regresion-plantillas-visuales' : 'regresion');
const dirReferencia = path.join(raiz, 'referencia');
const dirActual = path.join(raiz, 'actual');
const destino = modo === 'referencia' ? dirReferencia : dirActual;
if (!solo) await fs.rm(destino, { recursive: true, force: true });
await fs.mkdir(destino, { recursive: true });

let chromium;
try {
  ({ chromium } = await import(pathToFileURL(path.join(auditoria, 'node_modules/playwright/index.mjs')).href));
} catch {
  console.error(`No encuentro Playwright en ${auditoria}. Instálalo allí o indica ESTUDIO_AUDITORIA.`);
  process.exit(2);
}

const SEMANA = '2026-11-30';
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const PLANTILLAS = [['M01', 2], ['M02', 3], ['M02B', 1], ['M03', 4], ['M04', 1], ['M05', 3], ['M06', 1]];
const TEXTOS = [
  ['eyebrow', 'PRUEBA'],
  ['body', 'Contenido de prueba: oración, tradición y patrimonio.'],
  ['details', 'Fecha aprobada | 20:00'],
  ['reference', 'Texto de referencia'],
  ['rows', 'Lunes | Primer acto\nMartes | Segundo acto'],
  ['cta', 'sagradacenadesevilla.org'],
  ['number', '02 | 04'],
];

// Chrome puede cambiar Canvas de GPU a CPU tras las lecturas entre casos.
// Ambos caminos remuestrean de forma distinta: fijamos software desde el arranque,
// también para los lienzos auxiliares, sin modificar el motor de la aplicación.
const argumentosNavegador = ['--disable-gpu'];
const navegador = await chromium.launch({ channel: 'chrome', headless: true, args: argumentosNavegador });
const entorno = { navegador: navegador.version(), plataforma: process.platform, argumentos: argumentosNavegador };
console.log(`Chrome ${entorno.navegador} · Canvas por software (--disable-gpu)`);
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const errores = [];
pagina.on('pageerror', (e) => errores.push(String(e)));

const campo = (n) => pagina.locator('label').filter({ hasText: new RegExp('^' + n) }).locator('input,textarea');
const selector = (n) => pagina.locator('label').filter({ hasText: new RegExp('^' + n) }).locator('select');
const quieto = async () => {
  await pagina.waitForFunction(() => document.querySelector('[aria-busy]')?.getAttribute('aria-busy') === 'false');
  await pagina.waitForTimeout(120);
};
const abrir = async () => {
  await pagina.goto(url);
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor({ timeout: 60000 });
};
const desplegarTodo = async () => {
  const boton = pagina.getByRole('button', { name: 'Desplegar todo', exact: true });
  if (await boton.count()) await boton.click();
};
const guardados = [];
const omitidos = [];
const iguales = [];
const distintos = [];
const nuevos = [];
const resultados = {};
const TOLERANCIA_CANAL = 2;
const PORCENTAJE_MAXIMO = 0.1;

// Se decodifican ambos PNG en el mismo navegador, sin depender de su compresión.
async function comparar(actual, referencia) {
  return pagina.evaluate(async ({ actual, referencia, tolerancia }) => {
    const cargar = async (datos) => {
      const imagen = new Image();
      imagen.src = 'data:image/png;base64,' + datos;
      await imagen.decode();
      const lienzo = document.createElement('canvas');
      lienzo.width = imagen.naturalWidth;
      lienzo.height = imagen.naturalHeight;
      const contexto = lienzo.getContext('2d', { willReadFrequently: true });
      contexto.drawImage(imagen, 0, 0);
      return { ancho: lienzo.width, alto: lienzo.height, datos: contexto.getImageData(0, 0, lienzo.width, lienzo.height).data };
    };
    const a = await cargar(actual);
    const r = await cargar(referencia);
    if (a.ancho !== r.ancho || a.alto !== r.alto) {
      return { dimensiones: `${a.ancho}×${a.alto} frente a ${r.ancho}×${r.alto}` };
    }
    const maximos = [0, 0, 0, 0];
    let fuera = 0;
    for (let i = 0; i < a.datos.length; i += 4) {
      let supera = false;
      for (let canal = 0; canal < 4; canal++) {
        const diferencia = Math.abs(a.datos[i + canal] - r.datos[i + canal]);
        maximos[canal] = Math.max(maximos[canal], diferencia);
        if (diferencia > tolerancia) supera = true;
      }
      if (supera) fuera++;
    }
    return { porcentaje: 100 * fuera / (a.ancho * a.alto), maximos };
  }, { actual: actual.toString('base64'), referencia: referencia.toString('base64'), tolerancia: TOLERANCIA_CANAL });
}
async function guardar(nombre) {
  await quieto();
  const panel = pagina.getByRole('region', { name: 'Descargar imágenes', exact: true });
  const botones = await panel.getByRole('button').allTextContents();
  if (botones.length < 1 || botones.length > 2 || botones.some(texto => !/^Descargar (imagen|esta lámina|todas \(\d+\))$/.test(texto))) throw new Error('El panel debe ofrecer una o dos acciones de descarga.');
  if (await panel.getByRole('checkbox', { name: 'Alta resolución (2×) · para imprimir o archivar', exact: true }).isChecked()) throw new Error('La regresión histórica requiere PNG estándar.');
  const datos = await pagina.locator('#lienzo canvas').evaluate((c) => c.toDataURL('image/png'));
  await fs.writeFile(path.join(destino, nombre + '.png'), Buffer.from(datos.split(',')[1], 'base64'));
  guardados.push(nombre);
}
const incluye = (nombre) => !solo || (solo === 'visuales' ? /^M(?:09|1[0-6])(?:-|$)/.test(nombre) : nombre.includes(solo));

try {
  await abrir();

  // 1. Plantillas base con foto de prueba.
  if (PLANTILLAS.some(([id]) => incluye(id))) {
    await pagina.getByRole('button', { name: 'Abrir composición libre', exact: true }).click();
    await desplegarTodo();
    for (const [id, variantes] of PLANTILLAS) {
      await selector('Plantilla oficial').selectOption(id);
      if (await pagina.getByRole('dialog').count()) await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click();
      await desplegarTodo();
      for (let v = 0; v < variantes; v++) {
        for (const formato of id === 'M06' ? ['9-16'] : ['4-5', '9-16']) {
          const nombre = `${id}-${v}-${formato}`;
          if (!incluye(nombre)) continue;
          await selector('Variante').selectOption(String(v));
          if (await pagina.getByRole('dialog').count()) await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click();
          await desplegarTodo();
          // Cada caso restaura los mismos datos tras confirmar el cambio de composición.
          // La URL estable del mismo WebP conserva su decodificación entre casos.
          if (await campo('Elegir fotografía').count()) { await pagina.getByRole('button', { name: 'Usar Encarnación · archivo', exact: true }).click(); await quieto(); }
          if (await campo('Crédito fotográfico').count()) await campo('Crédito fotográfico').fill('Autoría de prueba');
          await pagina.locator('#texto-title').fill('Prueba de composición');
          // Conserva también la composición histórica M02/2 en 9:16, retirada del selector.
          // Solo la prueba añade esta opción al DOM; el producto mantiene su restricción.
          if (id === 'M02' && v === 2 && formato === '9-16') await selector('Formato').evaluate(select => {
            select.disabled = false;
            select.add(new Option('Composición histórica 9:16', '9-16'));
          });
          if (await selector('Formato').inputValue() !== formato) await selector('Formato').selectOption(formato);
          if (await campo('Posición vertical').count()) await campo('Posición vertical').first().fill(id === 'M04' && formato === '4-5' ? '35' : '50');
          for (const [n, valor] of TEXTOS) {
            const control = pagina.locator('#texto-' + n);
            if (!await control.count()) continue;
            if (await control.evaluate(elemento => elemento.tagName === 'FIELDSET')) {
              if (!await control.locator('details').evaluate(elemento => elemento.open)) await control.locator('summary').click();
              await control.locator('textarea').fill(valor);
            } else await control.fill(valor);
          }
          const titular = pagina.getByRole('checkbox', { name: 'La fotografía muestra a uno de los Sagrados Titulares.' });
          if (await titular.count()) await titular.check();
          await guardar(nombre);
        }
      }
    }
  }

  // 2. Agenda semanal y sus siete diarias, siempre con la semana del 30/11/2026.
  const casosAgenda = ['agenda-portada', 'agenda-semana', ...DIAS.map((d, i) => `diaria-${i + 1}-${d.toLowerCase()}`)];
  if (casosAgenda.some(incluye)) {
    await abrir();
    await pagina.getByRole('button', { name: /^Agenda semanal / }).click();
    await desplegarTodo();
    await pagina.locator('input[type=date]').first().fill(SEMANA);
    await pagina.locator('#texto-reference').fill('Del 30 de noviembre al 6 de diciembre');
    if (incluye('agenda-portada')) await guardar('agenda-portada');
    await pagina.getByRole('button', { name: '2 · Semana', exact: true }).click();
    await desplegarTodo();
    // Datos históricos explícitos: las muestras ya no se precargan en el producto.
    const actos = [
      ['Templo cerrado'], ['Templo abierto', 'Atención al Hermano (Hno. Mayor, Mayordomía y Secretaría) 19:30-21:30 h'],
      ['Templo abierto'], ['Templo abierto', 'Secretaría y Mayordomía 19:30-21:30 h', 'Jueves Eucarístico 19:30 h', 'Santa Misa 20:30 h'],
      ['Templo abierto'], ['Templo abierto', 'Santa Misa 20:30 h'], ['Templo abierto', 'Misa de Hermandad 12:30 h'],
    ];
    await pagina.getByText('Pegar la semana con | (opcional)', { exact: true }).click();
    await pagina.locator('#semana-sintaxis').fill(actos.flatMap((lineas, i) => lineas.map(linea => DIAS[i] + ' ' + (i ? i : 30) + ' | ' + linea)).join('\n'));
    await pagina.getByRole('button', { name: 'Aplicar horario de temporada revisado', exact: true }).click();
    const revisado = pagina.getByRole('checkbox', { name: 'He revisado los actos de esta semana' });
    if (await revisado.count()) await revisado.check();
    if (incluye('agenda-semana')) await guardar('agenda-semana');
    const sacar = pagina.getByRole('button', { name: 'Sacar agendas diarias', exact: true });
    if (await sacar.count()) {
      await sacar.click();
      for (const [i, dia] of DIAS.entries()) {
        const nombre = `diaria-${i + 1}-${dia.toLowerCase()}`;
        if (!incluye(nombre)) continue;
        await pagina.getByRole('button', { name: `${i + 1} · ${dia}`, exact: true }).click();
        await guardar(nombre);
      }
    } else {
      omitidos.push('diarias (no existe «Sacar agendas diarias»)');
    }
  }
  // 3. M09–M16 se añaden después de los 38 casos históricos, sin renombrarlos.
  const visuales = ['M09', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15', 'M16'];
  if (visuales.some(id => incluye(id))) {
    await abrir();
    await pagina.getByRole('button', { name: 'Abrir composición libre', exact: true }).click();
    await desplegarTodo();
    for (const id of visuales) {
      for (const formato of ['4-5', '9-16']) for (const tema of ['claro', 'oscuro']) {
        const nombre = id + '-0-' + formato + '-' + tema;
        if (!incluye(nombre)) continue;
        await selector('Plantilla oficial').selectOption(id);
        if (await pagina.getByRole('dialog').count()) await pagina.getByRole('button', { name: /^Descartar y cambiar a / }).click();
        await desplegarTodo();
        if (await selector('Formato').inputValue() !== formato) await selector('Formato').selectOption(formato);
        await pagina.getByRole('group', { name: 'Aspecto', exact: true }).getByRole('button', { name: tema === 'claro' ? 'Claro' : 'Oscuro', exact: true }).click();
        const fotos = id === 'M14' ? 0 : id === 'M16' ? 3 : id === 'M15' ? 2 : 1;
        for (let pos = 0; pos < fotos; pos++) {
          await pagina.getByRole('group', { name: 'Fotografía que se encuadra' }).getByRole('button', { name: new RegExp('^Foto ' + (pos + 1) + '( · Pendiente)?$') }).click();
          await pagina.getByRole('button', { name: 'Usar Encarnación · archivo', exact: true }).click();
          await quieto();
        }
        await pagina.locator('#texto-title').fill(id === 'M09' ? 'Titular\ngrande' : id === 'M14' ? 'Un texto protagonista: una frase, un lema o una cita.' : id === 'M13' ? 'Titular' : 'Titular libre');
        await pagina.locator('#texto-eyebrow').fill(['M09', 'M11', 'M12'].includes(id) ? 'Antetítulo' : id === 'M13' ? 'Subtítulo en cursiva' : '');
        await pagina.locator('#texto-body').fill(id === 'M14' ? '' : 'Texto libre de apoyo.');
        await pagina.locator('#texto-reference').fill(id === 'M14' ? 'Firma o referencia' : '');
        await pagina.locator('#texto-number').fill('02 | 05');
        if (fotos) await pagina.locator('#credit').fill('Autoría');
        await guardar(nombre);
      }
    }
  }
  if (modo === 'comprobar') for (const n of guardados) {
    const actual = await fs.readFile(path.join(dirActual, n + '.png'));
    let referencia;
    try { referencia = await fs.readFile(path.join(dirReferencia, n + '.png')); } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      nuevos.push(n);
      console.log(`${n}: sin referencia · fuera de tolerancia: n/d · máximo RGBA: n/d`);
      continue;
    }
    const resultado = await comparar(actual, referencia);
    resultados[n] = { ...resultado, sha256: createHash('sha256').update(actual).digest('hex') };
    const falla = !!resultado.dimensiones || resultado.porcentaje > PORCENTAJE_MAXIMO;
    (falla ? distintos : iguales).push(n);
    console.log(`${n}: ${falla ? 'FALLO' : 'APROBADO'} · ` + (resultado.dimensiones
      ? `dimensiones distintas (${resultado.dimensiones}) · fuera de tolerancia: n/d · máximo RGBA: n/d`
      : `${resultado.porcentaje.toFixed(6)} % fuera de tolerancia · máximo RGBA: ${resultado.maximos.join('/')}/255`));
  }
} finally {
  await navegador.close();
}

if (errores.length) console.warn('Errores de la página:\n' + errores.join('\n'));
const sha = (b) => createHash('sha256').update(b).digest('hex');

if (modo === 'referencia') {
  let hashes = {};
  if (solo) {
    try { ({ hashes } = JSON.parse(await fs.readFile(path.join(raiz, 'referencia.json'), 'utf8'))); } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  for (const n of guardados) hashes[n] = sha(await fs.readFile(path.join(destino, n + '.png')));
  await fs.writeFile(path.join(raiz, 'referencia.json'), JSON.stringify({ fecha: new Date().toISOString(), entorno, hashes }, null, 2));
  console.log(`Referencia guardada: ${guardados.length} piezas en ${dirReferencia}`);
  if (omitidos.length) console.log('Omitidos: ' + omitidos.join('; '));
  process.exit(0);
}

await fs.writeFile(path.join(destino, 'comprobacion.json'), JSON.stringify({ entorno, resultados, nuevos, omitidos, errores }, null, 2));
console.log(`Aprobadas: ${iguales.length}/${guardados.length}; fallidas: ${distintos.length + nuevos.length}`);
if (distintos.length) console.log('Cambian: ' + distintos.join(', '));
if (nuevos.length) console.log('Sin referencia: ' + nuevos.join(', '));
if (omitidos.length) console.log('Omitidos: ' + omitidos.join('; '));
console.log(`Imágenes: ${dirActual} (actual) y ${dirReferencia} (referencia)`);
process.exit(distintos.length || nuevos.length || errores.length || omitidos.length || !guardados.length ? 1 : 0);



