// Matriz real de PNG sobre patrimonio: HEAD frente al árbol, sin tocar la referencia.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'm05');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage();
const cache = new Map(), resultados = [];
try {
  await pagina.route('**/__m05/**', async ruta => {
    const [, version, nombre] = new URL(ruta.request().url()).pathname.match(/__m05\/(antes|despues)\/([\w-]+)\.js$/);
    const clave = version + '/' + nombre;
    if (!cache.has(clave)) {
      const archivo = `src/components/social-studio/${nombre}.ts`;
      const original = version === 'antes' ? execFileSync('git', ['show', `HEAD:${archivo}`], { encoding: 'utf8' }) : await fs.readFile(archivo, 'utf8');
      cache.set(clave, ts.transpileModule(original, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/from '(\.\/[\w-]+)'/g, "from '$1.js'"));
    }
    await ruta.fulfill({ contentType: 'text/javascript', body: cache.get(clave) });
  });
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  await pagina.evaluate(async () => {
    const css = getComputedStyle(document.querySelector('main'));
    window.fuentesM05 = { display: css.getPropertyValue('--font-serif').trim(), text: css.getPropertyValue('--font-sans').trim(), editorial: css.getPropertyValue('--font-editorial').trim() };
    const cargar = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
    const [crest, texture, parish, photo] = await Promise.all(['/images/institucional/escudo.webp', '/images/terceros/capilla-sacramental.webp', '/images/institucional/emblema-parroquia-san-roman.webp', '/images/titulares/encarnacion/imagen-2026.webp'].map(cargar));
    window.recursosM05 = { crest, texture, parish, photo, filigrana: crest };
    const proto = CanvasRenderingContext2D.prototype, original = proto.fillText;
    proto.fillText = function(valor, x, y) {
      if (this.canvas.auditarM05) {
        const m = this.measureText(valor);
        const transformacion = this.getTransform();
        (this.canvas.tintas ??= []).push({ valor, color: this.fillStyle, font: this.font, align: this.textAlign, baseline: this.textBaseline, spacing: this.letterSpacing, transform: [transformacion.a, transformacion.b, transformacion.c, transformacion.d, transformacion.e, transformacion.f], x, y, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent });
        if (window.ocultarM05) return;
      }
      return original.apply(this, arguments);
    };
  });
  const texto = { eyebrow: 'PRUEBA', title: 'Vida de hermandad', details: '7 de diciembre | 20:00', openingHours: '20:00 h', reference: 'Los Terceros', body: 'Oración, tradición y patrimonio.', rows: 'Lunes | Primer acto\nMartes | Segundo acto', cta: 'sagradacenadesevilla.org', number: '' };
  const base = { template: 'M01', variant: 0, zoom: 1, positionX: 50, positionY: 50, opacity: .88, credit: 'Autoría de prueba', text: texto, fondoLiso: false };
  const casos = [
    ...[['M01', 1], ['M02', 0], ['M02', 1], ['M02', 2], ['M03', 0], ['M03', 3], ['M05', 0], ['M06', 0], ['M07', 0], ['M08', 0]].map(([template, variant]) => ({ ...base, template, variant, nombre: `${template}-${variant}`, filigrana: template === 'M08', text: template === 'M07' ? { ...texto, title: 'Agenda diaria' } : texto })),
    { ...base, nombre: 'campana', template: 'M04', campana: { modo: 'entera' }, filigrana: true },
    { ...base, nombre: 'externo', template: 'M04', externo: { blanco: false } },
    ...[0, 1].map(pagina => ({ ...base, nombre: `domingo-${pagina}`, template: 'M05', domingo: { pagina, doble: true }, filigrana: true })),
  ];
  const fondos = ['yeserias-los-terceros', 'monograma-mariano-los-terceros', 'damasco-burdeos'];
  for (const fondo of fondos) {
    await pagina.evaluate(async fondo => { const imagen = new Image(); imagen.src = `/images/fondos/${fondo}.webp`; await imagen.decode(); window.recursosM05.texture = imagen; }, fondo);
    for (const caso of casos) for (const tema of ['claro', 'oscuro']) for (const format of ['M06', 'M07'].includes(caso.template) ? ['9-16'] : ['4-5', '9-16']) for (const nivelVelo of ['sutil', 'medio', 'marcado']) {
      const nombre = `${fondo}-${caso.nombre}-${tema}-${format}-${nivelVelo}`;
      if (process.argv[2] && !nombre.includes(process.argv[2])) continue;
      for (const version of ['antes', 'despues']) {
        const salida = await pagina.evaluate(async ({ caso, tema, format, nivelVelo, version }) => {
          const motor = await import(`/__m05/${version}/render.js`), p = motor.readPalette(document.querySelector('main'));
          const c = { ...caso, tema, format, nivelVelo }, lienzo = document.createElement('canvas');
          lienzo.auditarM05 = true;
          window.ocultarM05 = false;
          const avisos = motor.renderComposition(lienzo, c, window.recursosM05, p, window.fuentesM05);
          const png = lienzo.toDataURL(), tintas = lienzo.tintas;
          const sinTexto = document.createElement('canvas'); sinTexto.auditarM05 = true;
          window.ocultarM05 = true;
          motor.renderComposition(sinTexto, c, window.recursosM05, p, window.fuentesM05);
          window.ocultarM05 = false;
          const ancho = lienzo.width, alto = lienzo.height;
          const imagen = lienzo.getContext('2d').getImageData(0, 0, ancho, alto).data;
          const fondo = sinTexto.getContext('2d').getImageData(0, 0, ancho, alto).data;
          const lum = rgb => rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
          const ratio = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
          const medidas = [];
          for (const tinta of tintas) {
            const x0 = Math.max(0, Math.floor(tinta.x0)), y0 = Math.max(0, Math.floor(tinta.y0));
            const w = Math.min(ancho - x0, Math.ceil(tinta.x1) - x0), h = Math.min(alto - y0, Math.ceil(tinta.y1) - y0);
            if (w <= 0 || h <= 0) continue;
            const rgb = tinta.color.slice(1).match(/../g).map(canal => parseInt(canal, 16));
            let minimo = Infinity, muestras = 0;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
              const i = ((y0 + y) * ancho + x0 + x) * 4;
              // Se miden interiores opacos presentes en el PNG, nunca una máscara aproximada.
              if (!rgb.every((canal, indice) => imagen[i + indice] === canal)) continue;
              minimo = Math.min(minimo, ratio(Array.from(imagen.slice(i, i + 3)), Array.from(fondo.slice(i, i + 3)))); muestras++;
            }
            if (muestras) medidas.push({ texto: tinta.valor, color: tinta.color, fuente: tinta.font, minimo, muestras });
          }
          // La filigrana seleccionada nunca debe modificar un fondo patrimonial visible.
          const sinSimbolo = document.createElement('canvas');
          motor.renderComposition(sinSimbolo, { ...c, filigrana: false }, window.recursosM05, p, window.fuentesM05);
          return { png, minimo: Math.min(...medidas.map(m => m.minimo)), medidas, avisos: Array.from(avisos), sinSolape: !c.filigrana || sinSimbolo.toDataURL() === png, ancho, alto };
        }, { caso, tema, format, nivelVelo, version });
        await fs.writeFile(path.join(destino, nombre + '-' + version + '.png'), Buffer.from(salida.png.split(',')[1], 'base64'));
        delete salida.png;
        resultados.push({ nombre, fondo, modelo: caso.nombre, tema, format, nivelVelo, version, ...salida });
      }
    }
    console.log('Fondo comprobado:', fondo);
  }
  if (process.argv[2]) {
    // Una revisión parcial conserva el resto de la matriz ya medida.
    const previo = JSON.parse(await fs.readFile(path.join(destino, 'contrastes.json'), 'utf8'));
    const claves = new Set(resultados.map(r => r.nombre + r.version));
    resultados.push(...previo.resultados.filter(r => !claves.has(r.nombre + r.version)));
  }
  const actuales = resultados.filter(r => r.version === 'despues');
  const minimos = Object.fromEntries(fondos.map(fondo => [fondo, Math.min(...actuales.filter(r => r.fondo === fondo).map(r => r.minimo))]));
  const informe = { metodo: 'PNG real y segunda pasada idéntica sin tinta. En las cajas reales de fillText se muestrean los interiores opacos cuyo RGB coincide exactamente con la tinta del token; se compara con el RGB del fondo compuesto en el mismo píxel. Excluye bordes suavizados. Umbral conservador 4,5 para toda la tinta, incluidos titulares; no se usan promedios. Todos los niveles, temas y formatos admitidos; M02/2 vertical se incluye como composición histórica.', minimos, resultados };
  await fs.writeFile(path.join(destino, 'contrastes.json'), JSON.stringify(informe, null, 2));
  await fs.writeFile(path.join(destino, 'contrastes.csv'), 'fondo;modelo;tema;formato;velo;version;minimo;sin-solape\n' + resultados.map(r => [r.fondo, r.modelo, r.tema, r.format, r.nivelVelo, r.version, r.minimo.toFixed(4), r.sinSolape].join(';')).join('\n'));
  await fs.writeFile(path.join(destino, 'indice.html'), '<!doctype html><meta charset="utf-8"><title>M05 · Antes y después</title><h1>M05 · Fondos y contraste</h1><p>' + informe.metodo + '</p><pre>' + JSON.stringify(minimos, null, 2) + '</pre>' + actuales.filter(r => r.nivelVelo === 'marcado').map(r => `<h2>${r.nombre} · ${r.minimo.toFixed(3)}:1</h2><img width="320" src="${r.nombre}-antes.png" alt="Antes"><img width="320" src="${r.nombre}-despues.png" alt="Después">`).join(''));
  console.log(JSON.stringify(minimos));
  const fallos = actuales.filter(r => !Number.isFinite(r.minimo) || r.minimo < 4.5 || !r.sinSolape || r.avisos.length);
  if (fallos.length) { console.log(JSON.stringify(fallos.slice(0, 8).map(r => ({ nombre: r.nombre, minimo: r.minimo, sinSolape: r.sinSolape, avisos: r.avisos, tintas: r.medidas.filter(m => m.minimo < 4.5) })), null, 2)); process.exitCode = 1; }
} finally { await navegador.close(); }
