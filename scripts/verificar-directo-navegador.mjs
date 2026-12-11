import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { inflateSync } from 'node:zlib';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Comprobación funcional D1/D2 sobre build, sin regresión ni referencias de imágenes.
const raiz = process.env.ESTUDIO_AUDITORIA || path.join(os.tmpdir(), 'estudio-redes-audit');
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')).href);
const reserva = createServer();
reserva.listen(0, '127.0.0.1'); await once(reserva, 'listening');
const puerto = reserva.address().port;
await new Promise(resolve => reserva.close(resolve));
const base = `http://127.0.0.1:${puerto}`;
const password = 'prueba-local-directo-d1';
const servidor = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(puerto)], {
  env: { ...process.env, ESTUDIO_PASSWORD: password }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
});
let salida = '';
servidor.stdout.on('data', datos => { salida += datos; });
servidor.stderr.on('data', datos => { salida += datos; });
let navegador;
try {
  let listo = false;
  for (let intento = 0; intento < 100; intento++) {
    try { if ((await fetch(`${base}/directo/overlay`)).ok) { listo = true; break; } } catch { /* Espera de arranque. */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  assert.ok(listo, salida);
  for (const ruta of ['/directo/panel', '/directo/overlay/privado', '/']) {
    const respuesta = await fetch(base + ruta, { redirect: 'manual' });
    assert.equal(respuesta.status, 307, ruta);
    assert.equal(new URL(respuesta.headers.get('location'), base).pathname, '/acceso');
  }
  assert.equal((await fetch(`${base}/images/institucional/escudo.webp`)).status, 200);
  navegador = await chromium.launch({ channel: 'chrome', headless: true });
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 1080 } });
  const errores = [];
  contexto.on('page', pagina => {
    pagina.on('pageerror', error => { errores.push(String(error)); console.error('Error de página:', String(error)); });
    pagina.on('console', mensaje => { if (mensaje.type() === 'error') errores.push(mensaje.text()); });
  });
  const overlay = await contexto.newPage();
  await overlay.goto(`${base}/directo/overlay`);
  const escena = overlay.getByRole('main');
  assert.deepEqual(await escena.evaluate(e => [e.clientWidth, e.clientHeight]), [1920, 1080]);
  assert.deepEqual(await overlay.evaluate(() => [document.documentElement, document.body].map(e => getComputedStyle(e).backgroundColor)), ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
  // El alfa del primer píxel debe ser cero incluso en la imagen compuesta por Chromium.
  const png = await overlay.screenshot({ omitBackground: true });
  const bloques = [];
  assert.equal(png[25], 6, 'PNG RGBA');
  for (let pos = 8; pos < png.length;) {
    const largo = png.readUInt32BE(pos), tipo = png.toString('ascii', pos + 4, pos + 8);
    if (tipo === 'IDAT') bloques.push(png.subarray(pos + 8, pos + 8 + largo));
    pos += largo + 12;
  }
  assert.equal(inflateSync(Buffer.concat(bloques))[4], 0, 'Alfa del fondo transparente');

  const acceso = await contexto.request.post(`${base}/api/acceso`, { headers: { Origin: base }, data: { password } });
  assert.equal(acceso.status(), 200);
  const valorCookie = acceso.headers()['set-cookie'].match(/estudio_sesion=([^;]+)/)[1];
  await contexto.addCookies([{ name: 'estudio_sesion', value: valorCookie, url: base, httpOnly: true, sameSite: 'Lax' }]);
  const panel = await contexto.newPage();
  await panel.setViewportSize({ width: 380, height: 1000 });
  await panel.goto(`${base}/directo/panel`);
  await panel.getByText('● overlay conectado', { exact: true }).waitFor();
  assert.ok(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const estiloBase = await overlay.evaluate(() => JSON.parse(localStorage.getItem('sagrada-cena-directo-estilo-v1')));
  async function aplicarEstilo(style) {
    await overlay.evaluate(style => window.canalPrueba.postMessage({ type: 'style', style }), style);
    await overlay.waitForFunction(style => localStorage.getItem('sagrada-cena-directo-estilo-v1') === JSON.stringify(style), style);
  }
  if (!process.argv.includes('--banners')) {
  await panel.getByLabel('Nombre', { exact: true }).fill('Prueba D1');
  await panel.getByLabel('Cargo (opcional)', { exact: true }).fill('Control de emisión');
  await panel.getByRole('button', { name: 'Lanzar rótulo 1' }).click();
  await overlay.getByText('Prueba D1', { exact: true }).waitFor();
  await overlay.locator('[data-phase="visible"]').waitFor({ state: 'attached', timeout: 5000 }).catch(async error => {
    console.error(await overlay.locator('main').innerHTML());
    throw error;
  });
  await panel.getByText(/En antena: Prueba D1/).waitFor();
  await panel.getByLabel('Nombre', { exact: true }).focus();
  await panel.keyboard.press('Escape');
  assert.equal(await overlay.locator('[data-phase="visible"]').count(), 1, 'Esc ignorada al editar');
  await panel.getByRole('button', { name: 'OCULTAR', exact: true }).click();
  await overlay.getByText('Prueba D1', { exact: true }).waitFor({ state: 'detached' });
  await panel.getByLabel('Ocultar solo').fill('1');
  await panel.locator('h1').click();
  await panel.keyboard.press('1');
  await overlay.getByText('Prueba D1', { exact: true }).waitFor();
  await overlay.getByText('Prueba D1', { exact: true }).waitFor({ state: 'detached' });
  await panel.getByRole('tab', { name: 'Créditos' }).click();
  await overlay.evaluate(() => {
    window.canalPrueba = new BroadcastChannel('lacena-overlay');
    window.canalPrueba.onmessage = ({ data }) => { if (data.type === 'tk:update') window.ultimaConfiguracion = data.cfg; };
  });
  const rodillo = overlay.getByRole('region', { name: 'Rodillo de créditos' });
  await panel.getByLabel(/^Créditos \(/).fill('Cargo: Nombre\nSonido: Equipo');
  await panel.getByRole('button', { name: 'Iniciar créditos' }).click();
  await rodillo.waitFor();
  await panel.getByText('Rodillo: en marcha', { exact: true }).waitFor();
  assert.equal(await rodillo.getAttribute('data-estilo'), 'banda');
  const cinta = rodillo.locator('div').last();
  // Mide el movimiento durante fotogramas reales, sin comparar imágenes.
  async function medir() {
    await overlay.bringToFront();
    return cinta.evaluate(async e => {
      const leer = () => ({ x: new DOMMatrixReadOnly(getComputedStyle(e).transform).m41, t: performance.now() });
      const inicio = leer();
      for (let i = 0; i < 15; i++) await new Promise(requestAnimationFrame);
      return { inicio, fin: leer() };
    });
  }
  const escudoAntes = await rodillo.locator('img').boundingBox();
  const lento = await medir();
  assert.ok(lento.fin.x < lento.inicio.x);
  assert.ok(Math.abs((lento.inicio.x - lento.fin.x) / (lento.fin.t - lento.inicio.t) * 1000 - 80) < 15, 'Velocidad 80 px/s');
  await panel.getByLabel(/^Separador/).selectOption('✦');
  await panel.getByLabel(/^Velocidad/).fill('500');
  await overlay.waitForFunction(() => window.ultimaConfiguracion?.speed === 500);
  const rapido = await medir();
  assert.ok(rapido.inicio.x <= lento.fin.x, 'tk:update conserva la posición');
  assert.ok(Math.abs((rapido.inicio.x - rapido.fin.x) / (rapido.fin.t - rapido.inicio.t) * 1000 - 500) < 40, `Velocidad 500 px/s: ${JSON.stringify(rapido)}`);
  assert.deepEqual(await rodillo.locator('img').boundingBox(), escudoAntes, 'Escudo fijo');
  assert.ok((await rodillo.textContent()).includes('✦'));
  await panel.getByRole('tab', { name: 'Estilo', exact: true }).click();
  await panel.getByLabel(/^Estilo del rodillo/).selectOption('sencillo');
  await panel.getByLabel(/^Tamaño del rodillo/).fill('48');
  await overlay.waitForFunction(() => {
    const e = document.querySelector('[aria-label="Rodillo de créditos"]');
    return e.dataset.estilo === 'sencillo' && getComputedStyle(e).fontSize === '48px';
  });
  assert.equal(await rodillo.evaluate(e => getComputedStyle(e).backgroundImage), 'none');
  assert.equal(await rodillo.evaluate(e => getComputedStyle(e).backgroundColor), 'rgba(0, 0, 0, 0)');
  await panel.getByLabel(/^Estilo del rodillo/).selectOption('banda');
  await overlay.waitForFunction(() => document.querySelector('[data-estilo="banda"]'));
  const cargoCredito = rodillo.getByText('Cargo:', { exact: true });
  assert.equal(await cargoCredito.evaluate(e => getComputedStyle(e).fontVariantCaps), 'small-caps');
  await panel.getByRole('tab', { name: 'Créditos' }).click();
  await panel.getByLabel(/^Créditos \(/).fill('Cargo: Nombre');
  // Primero completa un bucle; después cambia a una pasada en caliente.
  await overlay.bringToFront();
  await cinta.evaluate(async e => {
    let previo = new DOMMatrixReadOnly(getComputedStyle(e).transform).m41;
    for (let i = 0; i < 900; i++) {
      await new Promise(requestAnimationFrame);
      const x = new DOMMatrixReadOnly(getComputedStyle(e).transform).m41;
      if (x > previo + 100) return;
      previo = x;
    }
    throw new Error('El bucle no volvió a entrar');
  });
  await panel.getByLabel('Repetir en bucle', { exact: true }).uncheck();
  await overlay.bringToFront();
  await rodillo.waitFor({ state: 'hidden', timeout: 10000 });
  await panel.getByText('Rodillo: parado', { exact: true }).waitFor();
  await panel.getByLabel(/^Separador/).selectOption('|');
  assert.equal(await rodillo.isVisible(), false, 'Actualizar no inicia');
  await panel.getByRole('button', { name: 'Iniciar créditos' }).click();
  await rodillo.waitFor();
  await panel.getByRole('button', { name: 'Parar créditos' }).click();
  await rodillo.waitFor({ state: 'hidden' });
  await panel.getByRole('button', { name: 'Iniciar créditos' }).click();
  await rodillo.waitFor();
  await panel.getByRole('button', { name: 'Ocultar todo', exact: true }).click();
  await rodillo.waitFor({ state: 'hidden' });
  await panel.getByRole('tab', { name: 'Mosca' }).click();
  await panel.getByRole('switch', { name: 'Mostrar mosca' }).check();
  const mosca = overlay.locator('aside');
  await mosca.waitFor();
  await overlay.waitForFunction(() => getComputedStyle(document.querySelector('aside')).opacity === '1');
  assert.equal(await panel.getByLabel('Texto de la mosca').count(), 0);
  assert.equal(await mosca.innerText(), 'Sagrada\nCena\nSevilla');
  const geometria = await mosca.evaluate(e => {
    const caja = e.getBoundingClientRect(), texto = e.querySelector('span'), css = getComputedStyle(e);
    return { top: caja.top, right: 1920 - caja.right, lineHeight: parseFloat(getComputedStyle(texto).lineHeight),
      fontStyle: getComputedStyle(texto).fontStyle, peso: getComputedStyle(texto).fontWeight, tamano: getComputedStyle(texto).fontSize,
      color: css.color, crema: getComputedStyle(document.documentElement).getPropertyValue('--color-on-dark').trim(),
      sombra: getComputedStyle(texto).textShadow, filtros: [...e.querySelectorAll('img, [aria-hidden="true"]')].map(n => getComputedStyle(n).filter),
      fondo: css.backgroundColor, imagen: css.backgroundImage, pseudo: getComputedStyle(e, '::before').content, transicion: css.transitionProperty,
      escudo: e.querySelector('img').getBoundingClientRect().height };
  });
  assert.ok(geometria.top >= 54 && geometria.right >= 96, 'Margen seguro mínimo del 5 %');
  assert.ok(geometria.lineHeight >= 30);
  assert.equal(geometria.fontStyle, 'italic');
  assert.equal(geometria.escudo, 112);
  assert.equal(geometria.fondo, 'rgba(0, 0, 0, 0)', 'Mosca transparente');
  assert.equal(geometria.imagen, 'none');
  assert.equal(geometria.pseudo, 'none', 'Sin placa ni velo en pseudoelemento');
  assert.equal(geometria.peso, '700');
  assert.equal(geometria.tamano, '38px');
  assert.ok(await mosca.evaluate(e => getComputedStyle(e.querySelector('span')).fontFamily.split(',')[0].replaceAll('"', '').trim() === getComputedStyle(document.body).getPropertyValue('--font-sans').split(',')[0].replaceAll('"', '').trim()), 'Familia Lato local');
  assert.equal(await mosca.evaluate(e => getComputedStyle(e.querySelector('span')).fontSynthesis), 'none');
  assert.equal(geometria.color, await overlay.evaluate(crema => {
    const e = document.createElement('span'); e.style.color = crema; document.body.append(e);
    const color = getComputedStyle(e).color; e.remove(); return color;
  }, geometria.crema));
  assert.equal((geometria.sombra.match(/(?:rgba?|color)\(/g) || []).length, 2, 'Doble sombra de texto');
  for (const filtro of geometria.filtros) assert.equal((filtro.match(/drop-shadow/g) || []).length, 2, 'Doble sombra en escudo y filete');
  assert.ok(geometria.transicion.includes('opacity'), 'Fundido de entrada y salida');
  // Evidencia de lectura sobre los extremos de vídeo y del alfa sin placa.
  const destinoMosca = path.resolve('.orq/directo-mosca3');
  await mkdir(destinoMosca, { recursive: true });
  await overlay.evaluate(() => document.fonts.ready);
  const transparente = await overlay.screenshot({ path: path.join(destinoMosca, 'mosca-transparente.png'), omitBackground: true });
  assert.equal(await overlay.evaluate(async png => {
    const imagen = new Image(); imagen.src = 'data:image/png;base64,' + png; await imagen.decode();
    const lienzo = document.createElement('canvas'); lienzo.width = 1920; lienzo.height = 1080;
    const ctx = lienzo.getContext('2d'); ctx.drawImage(imagen, 0, 0);
    const r = document.querySelector('aside').getBoundingClientRect();
    return ctx.getImageData(Math.floor(r.x + 2), Math.floor(r.y + 2), 1, 1).data[3];
  }, transparente.toString('base64')), 0, 'Alfa cero dentro del margen de la firma');
  for (const color of ['crema', 'burdeos']) {
    await panel.getByLabel(/^Color de la firma/).selectOption(color);
    await overlay.waitForFunction(color => document.querySelector('aside').dataset.color === color, color);
    const estilos = await mosca.evaluate(e => {
      const texto = getComputedStyle(e.querySelector('span')), filete = getComputedStyle(e.querySelector('[aria-hidden="true"]'));
      const prueba = document.createElement('span'); prueba.style.color = 'var(--color-burgundy)'; e.append(prueba);
      const burdeos = getComputedStyle(prueba).color; prueba.remove();
      return { color: texto.color, sombra: texto.textShadow, filete: filete.backgroundColor, grosor: filete.width, burdeos,
        natural: [e.querySelector('img').naturalWidth, e.querySelector('img').naturalHeight],
        suavizado: texto.webkitFontSmoothing, renderizado: texto.textRendering };
    });
    assert.deepEqual(estilos.natural, [340, 452], 'Escudo original completo');
    assert.equal(estilos.grosor, '1px');
    assert.equal(estilos.suavizado, 'antialiased');
    assert.equal(estilos.renderizado, 'optimizelegibility');
    if (color === 'burdeos') {
      assert.equal(estilos.color, estilos.burdeos); assert.equal(estilos.filete, estilos.burdeos);
      assert.ok(!estilos.sombra.includes('28, 19, 17'), 'Halo sin sombra oscura');
      assert.equal((estilos.sombra.match(/(?:rgba?|color)\(/g) || []).length, 5, 'Cuatro direcciones y halo suave');
    }
    // Negro y gris son fondos de vídeo de prueba; no son colores del grafismo.
    for (const [nombre, fondo] of [['blanco', 'var(--color-white)'], ['negro', 'black'], ['gris-medio', 'rgb(128 128 128)']]) {
      await overlay.evaluate(fondo => { document.querySelector('main').style.background = fondo; }, fondo);
      await overlay.screenshot({ path: path.join(destinoMosca, color + '-' + nombre + '.png') });
    }
    await writeFile(path.join(destinoMosca, color + '.json'), JSON.stringify(estilos, null, 2));
  }
  await overlay.evaluate(() => { document.querySelector('main').style.background = ''; });
  await writeFile(path.join(destinoMosca, 'verificacion.json'), JSON.stringify(geometria, null, 2));
  await panel.getByLabel('Mostrar Sevilla', { exact: true }).uncheck();
  await mosca.getByText('Sevilla', { exact: true }).waitFor({ state: 'detached' });
  await panel.getByLabel('Mostrar Sevilla', { exact: true }).check();
  await mosca.getByText('Sevilla', { exact: true }).waitFor();
  // Un cliente anterior sigue encendiendo la firma, pero nunca cambia su texto.
  await overlay.evaluate(() => window.canalPrueba.postMessage({ type: 'bug', bug: { on: true, text: 'Texto antiguo' } }));
  await overlay.waitForFunction(() => document.querySelector('aside').textContent === 'SagradaCenaSevilla');
  assert.equal(await overlay.getByText('Texto antiguo', { exact: true }).count(), 0);
  await panel.getByRole('tab', { name: 'Estilo', exact: true }).click();
  await panel.getByLabel(/^Nivel de velo/).selectOption('marcado');
  await overlay.waitForFunction(() => JSON.parse(localStorage.getItem('sagrada-cena-directo-estilo-v1')).nivelVelo === 'marcado');
  assert.equal(await mosca.evaluate(e => getComputedStyle(e, '::before').content), 'none', 'El nivel de velo no añade fondo a la mosca');
  await overlay.reload();
  await mosca.waitFor();
  await panel.getByRole('button', { name: 'Ocultar todo', exact: true }).click();
  await mosca.waitFor({ state: 'hidden' });
  for (const demo of ['1', 'banda']) {
    await overlay.goto(`${base}/directo/overlay?demo=${demo}`);
    await overlay.getByText('Demostración de rótulo · OBS', { exact: true }).waitFor();
    if (demo === 'banda') await rodillo.waitFor();
  }
  // Geometría real, sin comparar imágenes: extremos de todos los controles de composición.
  await overlay.evaluate(() => { window.canalPrueba = new BroadcastChannel('lacena-overlay'); });
  await overlay.evaluate(() => document.fonts.ready);
  async function comprobarZona(separacion = true) {
    const cajas = await overlay.evaluate(() => {
      const leer = e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }; };
      const rotulo = document.querySelector('[data-position]');
      const rodillo = document.querySelector('[aria-label="Rodillo de créditos"]');
      return {
        rotulo: leer(rotulo), rodillo: leer(rodillo),
        elementos: [rotulo, ...rotulo.querySelectorAll('img'), rodillo, ...rodillo.querySelectorAll('img'),
          rodillo.firstElementChild.nextElementSibling, document.querySelector('aside'), ...document.querySelectorAll('aside img')].map(leer),
      };
    });
    for (const caja of cajas.elementos) {
      assert.ok(caja.x >= 95.9 && caja.right <= 1824.1 && caja.y >= 53.9 && caja.bottom <= 1026.1,
        `Fuera del título seguro: ${JSON.stringify(caja)}`);
    }
    if (separacion) assert.ok(cajas.rodillo.y - cajas.rotulo.bottom >= 23.9, 'Aire mínimo de 24 px');
  }
  await overlay.emulateMedia({ reducedMotion: 'reduce' });
  for (const position of ['izquierda', 'centro', 'derecha']) for (const margin of [24, 200])
    for (const height of [40, 300]) for (const scale of [.5, 1.5]) for (const crest of [false, true])
      for (const ticker of ['banda', 'sencillo']) for (const tickerSize of [20, 72]) {
        const style = { ...estiloBase, position, margin, height, scale, crest, ticker, tickerSize };
        await aplicarEstilo(style);
        await overlay.evaluate(async () => { await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); });
        await comprobarZona();
      }
  await overlay.emulateMedia({ reducedMotion: 'no-preference' });
  await aplicarEstilo({ ...estiloBase, position: 'izquierda', margin: 24, height: 40, scale: 1, ticker: 'banda', tickerSize: 72 });
  const esperarAltura = valor => overlay.waitForFunction(valor => Math.abs(parseFloat(getComputedStyle(document.querySelector('[data-position]')).bottom) - valor) < .1, valor);
  await esperarAltura(54 + 72 * 1.4 + 26 + 24);
  assert.ok(await overlay.locator('[data-position]').evaluate(e => getComputedStyle(e).transitionProperty.includes('bottom')), 'Transición de convivencia');
  await overlay.evaluate(() => window.canalPrueba.postMessage({ type: 'tk:stop' }));
  await esperarAltura(54);
  assert.ok((await overlay.locator('[data-position]').boundingBox()).y > 54);
  await overlay.evaluate(() => window.canalPrueba.postMessage({ type: 'tk:start', cfg: { lines: ['Cargo: Prueba de zona segura'], sep: '·', speed: 80, loop: true } }));
  await esperarAltura(54 + 72 * 1.4 + 26 + 24);
  await comprobarZona();
  console.log('Composición segura: 192 combinaciones de Estilo, escudos, banda/sencillo, separación de 24 px, transición y retorno del rótulo.');
  // Evidencia focalizada sobre vídeo blanco y negro; no ejecuta la regresión del estudio.
  const destino = path.resolve('.orq/directo-velo');
  await mkdir(destino, { recursive: true });
  const contrastes = [];
  await overlay.emulateMedia({ reducedMotion: 'reduce' });
  await overlay.evaluate(() => {
    document.querySelector('main').style.background = 'var(--color-white)';
    window.canalPrueba.postMessage({ type: 'lt:show', item: { title: 'Sagrada Cena', sub: 'Emisión desde Los Terceros' }, auto: 0 });
    window.canalPrueba.postMessage({ type: 'bug', bug: { on: true, showSevilla: true } });
  });
  await overlay.getByText('Emisión desde Los Terceros', { exact: true }).waitFor();
  await overlay.locator('[data-phase="visible"]').waitFor();
  const quieto = await overlay.addStyleTag({ content: '[class*="cintaRodillo"] { transform: translate3d(0,0,0) !important; }' });
  for (const [video, fondoVideo] of [['blanco', 'var(--color-white)'], ['negro', 'black']])
  for (const nivelVelo of ['sutil', 'medio', 'marcado']) for (const position of ['izquierda', 'centro', 'derecha']) {
    // Negro puro simula exclusivamente el vídeo de prueba, no el grafismo.
    await overlay.evaluate(fondo => { document.querySelector('main').style.background = fondo; }, fondoVideo);
    await aplicarEstilo({ ...estiloBase, nivelVelo, position, margin: 96, height: 96, scale: 1, opacity: 1, crest: false, ticker: 'banda', tickerSize: 36 });
    await overlay.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); });
    const velos = await overlay.evaluate(() => {
      const caja = document.querySelector('[data-position] > div:last-child');
      const banda = document.querySelector('[aria-label="Rodillo de créditos"]');
      return [caja, banda].map(e => {
        const css = getComputedStyle(e, '::before');
        return { filtro: css.filter, fondo: css.backgroundImage, mascara: css.maskImage, alto: css.top, bajo: css.bottom };
      });
    });
    for (const velo of velos) { assert.equal(velo.filtro, 'none'); assert.ok(velo.fondo.startsWith('linear-gradient')); }
    assert.equal(velos[0].mascara, 'none', 'Rótulo sin fundido vertical');
    assert.equal(velos[0].alto, '0px'); assert.equal(velos[0].bajo, '0px');
    assert.equal(velos[1].alto, '-120px', 'Fundido superior ampliado');
    assert.ok(velos[1].mascara.includes('120px'), 'Fundidos laterales de Banda');
    const zonas = await overlay.evaluate(() => {
      // La mosca se verifica aparte: su lectura depende de sombras sobre vídeo, no de un velo.
      const elementos = [...document.querySelectorAll('[class*="nombre"], [class*="cargo"]:not([class*="cargoCredito"]), [class*="credito"], [class*="cargoCredito"], [class*="separador"]')];
      return elementos.map(e => {
        const rango = document.createRange(); rango.selectNodeContents(e);
        const r = rango.getBoundingClientRect();
        return { texto: e.textContent, x: r.x, y: r.y, ancho: r.width, alto: r.height, color: getComputedStyle(e).color };
      }).filter(r => r.ancho && r.x >= 0 && r.x + r.ancho <= 1920);
    });
    await overlay.screenshot({ path: path.join(destino, nivelVelo + '-' + position + '-' + video + '.png') });
    const ocultar = await overlay.addStyleTag({ content: '[class*="textos"], [class*="textoMosca"], [class*="cintaRodillo"] { visibility: hidden !important; }' });
    const fondo = await overlay.screenshot();
    await ocultar.evaluate(e => e.remove());
    const mediciones = await overlay.evaluate(async ({ png, zonas }) => {
      const imagen = new Image(); imagen.src = 'data:image/png;base64,' + png; await imagen.decode();
      const lienzo = document.createElement('canvas'); lienzo.width = 1920; lienzo.height = 1080;
      const ctx = lienzo.getContext('2d'); ctx.drawImage(imagen, 0, 0);
      const luminancia = rgb => rgb.map(c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((a,c,i) => a + c * [.2126,.7152,.0722][i], 0);
      return zonas.map(z => {
        const tinta = luminancia(z.color.match(/[\d.]+/g).slice(0,3).map(Number));
        let minimo = Infinity;
        // Recorre toda la caja de texto, incluidos los extremos del fundido.
        for (let x = Math.floor(z.x); x < Math.ceil(z.x + z.ancho); x++) for (let y = Math.floor(z.y); y < Math.ceil(z.y + z.alto); y++) {
          const fondo = luminancia([...ctx.getImageData(x, y, 1, 1).data].slice(0,3));
          minimo = Math.min(minimo, (Math.max(tinta, fondo) + .05) / (Math.min(tinta, fondo) + .05));
        }
        return { texto: z.texto, contraste: minimo };
      });
    }, { png: fondo.toString('base64'), zonas });
    contrastes.push({ video, nivelVelo, position, mediciones });
    for (const m of mediciones) assert.ok(m.contraste >= 4.5, JSON.stringify({ video, nivelVelo, position, ...m }));
  }
  await quieto.evaluate(e => e.remove());
  await writeFile(path.join(destino, 'contrastes.json'), JSON.stringify(contrastes, null, 2));
  console.log('Velos: 18 capturas sobre blanco y negro y contraste de texto ≥ 4,5:1 en los tres niveles y posiciones.');
  }
  await overlay.evaluate(() => { window.canalPrueba?.close(); window.canalPrueba = new BroadcastChannel('lacena-overlay'); });
  // Banners: controles reales, estado de antena, fundido, ajuste y tres posiciones.
  await overlay.emulateMedia({ reducedMotion: 'no-preference' });
  await panel.getByRole('button', { name: 'Ocultar todo', exact: true }).click();
  await panel.getByRole('tab', { name: 'Banners', exact: true }).click();
  await panel.getByLabel('Título del mensaje 1 (opcional)', { exact: true }).fill('Bienvenidos');
  await panel.getByLabel(/^Texto del mensaje 1\b/).fill('Nos preparamos para compartir este tiempo de oración en la Hermandad de la Sagrada Cena.');
  await panel.getByLabel(/^Duración del mensaje 1/).fill('60');
  await panel.getByRole('button', { name: 'Añadir mensaje', exact: true }).click();
  await panel.getByLabel(/^Texto del mensaje 2\b/).fill('Hazte hermano y comparte nuestra vida de fe, culto y caridad.');
  await panel.getByLabel(/^Duración del mensaje 2/).fill('60');
  await panel.getByRole('button', { name: 'Iniciar banners', exact: true }).click();
  const banner = overlay.getByRole('region', { name: 'Banner de directo', exact: true });
  await banner.waitFor();
  await panel.getByText(/En antena:.*Banner: Bienvenidos/).waitFor();
  await panel.getByRole('button', { name: 'Siguiente', exact: true }).click();
  await banner.locator('[data-saliente="true"]').waitFor();
  assert.equal(await banner.locator('[data-saliente="false"]').count(), 1, 'Dos mensajes durante el fundido cruzado');
  await banner.locator('[data-saliente="true"]').waitFor({ state: 'detached' });
  await panel.getByRole('button', { name: 'Anterior', exact: true }).click();
  await panel.getByRole('button', { name: 'Pausar banners', exact: true }).click();
  await panel.getByText('Banner: en pausa · mensaje 1', { exact: true }).waitFor();
  const progresoBanner = banner.locator('[class*="progresoBanner"]');
  await overlay.bringToFront();
  const progresoPausa = await progresoBanner.evaluate(async e => {
    const antes = getComputedStyle(e).transform;
    for (let i = 0; i < 10; i++) await new Promise(requestAnimationFrame);
    return [antes, getComputedStyle(e).transform];
  });
  assert.equal(progresoPausa[0], progresoPausa[1], 'La pausa congela la barra');
  await panel.getByLabel('Título del mensaje 1 (opcional)', { exact: true }).fill('Avisos de la Hermandad');
  await panel.getByText(/En antena:.*Avisos de la Hermandad/).waitFor();
  await panel.getByRole('button', { name: 'Bajar mensaje 1', exact: true }).click();
  await panel.getByText(/En antena:.*Hazte hermano/).waitFor();
  await panel.getByRole('button', { name: 'Subir mensaje 2', exact: true }).click();
  await panel.getByRole('tab', { name: 'Estilo', exact: true }).click();
  await panel.getByLabel(/^Nivel de velo/).selectOption('medio');
  await aplicarEstilo({ ...estiloBase, scale: 1.5, height: 300, tickerSize: 72, position: 'derecha', nivelVelo: 'medio' });
  await overlay.evaluate(() => {
    window.canalPrueba.postMessage({ type: 'lt:show', item: { title: 'Sagrada Cena', sub: 'Emisión en directo' }, auto: 0 });
    window.canalPrueba.postMessage({ type: 'tk:start', cfg: { lines: ['Realización: Equipo de comunicación'], sep: '·', speed: 80, loop: true } });
    window.canalPrueba.postMessage({ type: 'bug', bug: { on: true } });
  });
  await overlay.locator('[data-phase="visible"]').waitFor();
  await panel.getByRole('tab', { name: 'Banners', exact: true }).click();
  const destinoBanner = path.resolve('.orq/directo-banner');
  await mkdir(destinoBanner, { recursive: true });
  const cajasBanner = [];
  for (const posicion of ['inferior', 'derecha', 'espera']) {
    await panel.getByLabel(/^Posición del banner/).selectOption(posicion);
    await overlay.waitForFunction(p => document.querySelector('[aria-label="Banner de directo"]')?.dataset.position === p, posicion);
    await banner.locator('[data-saliente="true"]').waitFor({ state: 'detached' });
    await overlay.bringToFront();
    await banner.evaluate(async () => { for (let i = 0; i < 30; i++) await new Promise(requestAnimationFrame); });
    const cajas = await banner.evaluate(e => {
      const leer = n => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }; };
      return { caja: leer(e), texto: [...e.querySelectorAll('[data-saliente="false"] > div')].map(leer),
        rotulo: leer(document.querySelector('[data-phase]')), firma: leer(document.querySelector('aside')) };
    });
    for (const caja of cajas.texto) assert.ok(caja.x >= 96 && caja.right <= 1824 && caja.y >= 54 && caja.bottom <= 1026, JSON.stringify(caja));
    const barraProgreso = await progresoBanner.boundingBox();
    assert.ok(barraProgreso.y >= 54 && barraProgreso.y + barraProgreso.height <= 1026, 'Progreso dentro de la zona segura en las tres posiciones');
    if (posicion !== 'espera') {
      assert.ok(cajas.caja.bottom <= cajas.rotulo.y - 23.9, 'Banner sobre rótulo');
      assert.ok(cajas.caja.y >= cajas.firma.bottom + 23.9, 'Banner bajo firma');
    } else assert.equal(await overlay.locator('aside').getAttribute('data-on'), 'true', 'Firma común en espera');
    cajasBanner.push({ posicion, ...cajas });
    for (const [nombre, fondo] of [['blanco', 'var(--color-white)'], ['negro', 'black']]) {
      await overlay.evaluate(fondo => { document.querySelector('main').style.background = fondo; }, fondo);
      await overlay.screenshot({ path: path.join(destinoBanner, `${posicion}-${nombre}.png`) });
    }
    // Caso límite: palabra indivisible y saltos explícitos.
    await panel.getByLabel(/^Texto del mensaje 1\b/).fill(('Oración\n'.repeat(100) + 'x'.repeat(399)).slice(0, 1200));
    await banner.locator('[data-saliente="true"]').waitFor({ state: 'detached' });
    const ajuste = await banner.locator('[data-saliente="false"] > div').last().evaluate(e => {
      const css = getComputedStyle(e), r = e.getBoundingClientRect(), padre = e.parentElement.getBoundingClientRect();
      return { lineas: e.scrollHeight / parseFloat(css.lineHeight), ancho: e.scrollWidth <= e.clientWidth, dentro: r.y >= padre.y - 1 && r.bottom <= padre.bottom + 1 };
    });
    assert.ok(ajuste.lineas <= 4.1 && ajuste.ancho && ajuste.dentro, JSON.stringify(ajuste));
    await panel.getByLabel(/^Texto del mensaje 1\b/).fill('Nos preparamos para compartir este tiempo de oración en la Hermandad de la Sagrada Cena.');
  }
  await writeFile(path.join(destinoBanner, 'verificacion.json'), JSON.stringify(cajasBanner, null, 2));
  await panel.getByRole('button', { name: 'Borrar mensaje 2', exact: true }).click();
  await panel.getByLabel('Bucle de banners', { exact: true }).uncheck();
  await panel.getByLabel(/^Duración del mensaje 1/).fill('1');
  await panel.getByRole('button', { name: 'Iniciar banners', exact: true }).click();
  await overlay.bringToFront();
  await banner.waitFor({ state: 'detached', timeout: 5000 });
  await panel.getByText('Banner: oculto', { exact: true }).waitFor();
  await panel.getByRole('button', { name: 'Iniciar banners', exact: true }).click();
  await banner.waitFor();
  await panel.getByRole('button', { name: 'Ocultar todo', exact: true }).click();
  await banner.waitFor({ state: 'detached' });
  await overlay.goto(`${base}/directo/overlay?demo=banner`);
  await banner.waitFor();
  console.log('Banners: controles, pausa, fundido, actualización, orden, una vuelta, ocultar todo, demo, ajuste a cuatro líneas y seis capturas correctos.');
  await overlay.close();
  await panel.getByText('● overlay desconectado', { exact: true }).waitFor({ timeout: 10000 });
  assert.deepEqual(errores, []);
  console.log(process.argv.includes('--banners')
    ? 'Navegador Banners correcto: alfa, contraseña, controles, composición y reconexión; sin errores.'
    : 'Navegador directo correcto: rótulos, rodillo, mosca, banners, velos, composición y reconexión; sin errores.');
} finally {
  await navegador?.close();
  if (servidor.exitCode === null) { servidor.kill(); await once(servidor, 'exit'); }
}
