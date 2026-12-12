// Verificación focalizada del velo horizontal; no ejecuta la regresión visual.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const salida = path.resolve('.orq/miniatura-velo');
const fuente = await fs.readFile('src/components/social-studio/youtube.tsx', 'utf8');
const arbol = ts.createSourceFile('youtube.tsx', fuente, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
// Ejecutar las funciones reales sin cargar React, CSS ni sus dependencias de interfaz.
const funciones = arbol.statements.filter(n => ts.isFunctionDeclaration(n) && ['veloLateralYoutube', 'veloBurdeosYoutube'].includes(n.name?.text));
const codigo = ts.transpileModule(funciones.map(n => n.getText(arbol)).join('\n'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const entorno = { exports: {}, medidasYoutube: { ancho: 1280, alto: 720 } };
vm.runInNewContext(codigo, entorno);
const css = await fs.readFile('src/styles/variables.css', 'utf8');
const token = nombre => css.match(new RegExp('--color-' + nombre + ':\\s*(#[a-f\\d]{6})', 'i'))[1];
const paleta = Object.fromEntries(['paper', 'burgundy-deep', 'on-dark', 'on-dark-muted', 'gold-light', 'ink', 'burgundy', 'muted'].map(n => [n, token(n)]));
function registrar(dibujar) {
  const rampas = [];
  const ctx = {
    createLinearGradient(x0, y0, x1, y1) {
      const rampa = { x0, y0, x1, y1, paradas: [] };
      rampas.push(rampa);
      return { addColorStop: (posicion, color) => rampa.paradas.push({ posicion, color }) };
    },
    save() {}, restore() {}, fillRect() {},
  };
  dibujar(ctx);
  return rampas;
}
const casos = [];
for (const tema of ['oscuro', 'claro']) for (const nivel of ['sutil', 'medio', 'marcado']) {
  const claro = tema === 'claro';
  const rampas = registrar(ctx => entorno.exports.veloLateralYoutube(ctx, claro ? paleta.paper : paleta['burgundy-deep'], nivel, claro));
  assert.equal(rampas.length, 1);
  const rampa = rampas[0];
  assert.equal(rampa.paradas.length, 6);
  const puntos = rampa.paradas.map(p => ({ x: rampa.x0 + p.posicion * (rampa.x1 - rampa.x0), alfa: parseInt(p.color.slice(-2), 16) / 255 }));
  const alfa = x => {
    if (x <= puntos[0].x) return puntos[0].alfa;
    for (let i = 1; i < puntos.length; i++) if (x <= puntos[i].x) {
      const a = puntos[i - 1], b = puntos[i];
      return a.alfa + (b.alfa - a.alfa) * (x - a.x) / (b.x - a.x);
    }
    return 0;
  };
  const caidaMaxima100 = Math.max(...puntos.flatMap(p => [p.x, p.x - 100]).map(x => alfa(x) - alfa(x + 100)));
  assert.ok(caidaMaxima100 <= .32 + 1e-10, `${tema}/${nivel}: caída ${caidaMaxima100}`);
  assert.ok(alfa(680) >= (claro ? .90 : .75));
  assert.equal(alfa(320), 1);
  for (const division of [640, 768]) {
    const pieza = { tema, nivelVelo: nivel, veloBurdeosYoutube: true };
    const panel = registrar(ctx => entorno.exports.veloBurdeosYoutube(ctx, pieza, paleta, division));
    assert.equal(panel[0].x0, division);
    assert.equal(panel[0].paradas.length, 5);
    assert.equal(panel[0].paradas[0].color.slice(-2), 'ff');
    assert.equal(panel[0].paradas.at(-1).color.slice(-2), '00');
    assert.equal(registrar(ctx => entorno.exports.veloBurdeosYoutube(ctx, { ...pieza, veloBurdeosYoutube: false }, paleta, division)).length, 0);
  }
  casos.push({ tema, nivel, rampa, alfa680: alfa(680), caidaMaxima100 });
}
const { chromium } = await import(pathToFileURL(path.join(os.tmpdir(), 'estudio-redes-audit/node_modules/playwright/index.mjs')).href);
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const pagina = await navegador.newPage();
  const mediciones = await pagina.evaluate(({ casos, paleta }) => {
    const rgb = color => color.match(/[a-f\d]{2}/gi).slice(0, 3).map(c => parseInt(c, 16));
    const luminancia = canales => canales.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
    const contraste = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    return casos.map(caso => {
      const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
      const ctx = c.getContext('2d');
      // Negro y blanco puros son estímulos adversos de prueba, no colores de interfaz.
      ctx.fillStyle = caso.tema === 'claro' ? 'rgb(0 0 0)' : 'rgb(255 255 255)'; ctx.fillRect(0, 0, c.width, c.height);
      const r = caso.rampa, g = ctx.createLinearGradient(r.x0, r.y0, r.x1, r.y1);
      for (const p of r.paradas) g.addColorStop(p.posicion, p.color);
      ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
      const datos = ctx.getImageData(0, 350, c.width, 1).data;
      const roles = caso.tema === 'claro' ? ['ink', 'muted', 'burgundy'] : ['on-dark', 'on-dark-muted', 'gold-light'];
      const contrastes = Object.fromEntries(roles.map(rol => {
        // El antetítulo ocupa la parte izquierda; comprobar el acento hasta x=580.
        const fin = rol === 'gold-light' ? 580 : 680;
        let minimo = Infinity;
        for (let x = 50; x <= fin; x++) minimo = Math.min(minimo, contraste(luminancia(rgb(paleta[rol])), luminancia(Array.from(datos.slice(x * 4, x * 4 + 3)))));
        return [rol, minimo];
      }));
      return { ...caso, pixel680: Array.from(datos.slice(680 * 4, 680 * 4 + 3)), contrastes };
    });
  }, { casos, paleta });
  for (const caso of mediciones) for (const [rol, ratio] of Object.entries(caso.contrastes)) assert.ok(ratio >= 4.5, `${caso.tema}/${caso.nivel}/${rol}: ${ratio}`);
  await fs.mkdir(salida, { recursive: true });
  await fs.writeFile(path.join(salida, 'verificacion.json'), JSON.stringify({ casos: mediciones, paneles: '12 rampas activas y 12 desactivadas comprobadas', regresion: 'No ejecutada por petición expresa' }, null, 2));
  console.log(JSON.stringify(mediciones.map(({ tema, nivel, alfa680, caidaMaxima100, contrastes }) => ({ tema, nivel, alfa680, caidaMaxima100, contrastes })), null, 2));
} finally { await navegador.close(); }
