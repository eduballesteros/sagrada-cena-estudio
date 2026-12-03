import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import sharp from 'sharp';

// Audita HEAD y el árbol de trabajo sin levantar otro servidor ni alterar la referencia.
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'firma-916');
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 1100 } });
const resultados = [], contrastes = [], pares = [];
const cache = new Map();
const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
try {
  await pagina.route('**/__firma_916/**', async ruta => {
    const [, version, nombre] = new URL(ruta.request().url()).pathname.match(/__firma_916\/(antes|despues)\/([\w-]+)\.js$/);
    const clave = version + '/' + nombre;
    if (!cache.has(clave)) {
      const archivo = `src/components/social-studio/${nombre}.ts`;
      const original = version === 'antes' ? execFileSync('git', ['show', `${head}:${archivo}`], { encoding: 'utf8' }) : await fs.readFile(archivo, 'utf8');
      const js = ts.transpileModule(original, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/from '(\.\/[\w-]+)'/g, "from '$1.js'");
      cache.set(clave, js);
    }
    await ruta.fulfill({ contentType: 'text/javascript', body: cache.get(clave) });
  });
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  await pagina.evaluate(async () => {
    const raiz = document.querySelector('main'), css = getComputedStyle(raiz);
    window.fuentesAuditoria = { display: css.getPropertyValue('--font-serif').trim(), text: css.getPropertyValue('--font-sans').trim(), editorial: css.getPropertyValue('--font-editorial').trim() };
    const cargar = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
    const [crest, texture, parish, photo] = await Promise.all(['/images/institucional/escudo.webp', '/images/terceros/capilla-sacramental.webp', '/images/institucional/emblema-parroquia-san-roman.webp', '/images/titulares/encarnacion/imagen-2026.webp'].map(cargar));
    window.recursosAuditoria = { crest, texture, parish, photo };
    const proto = CanvasRenderingContext2D.prototype, pintar = proto.fillText;
    proto.fillText = function(valor, x, y) {
      const m = this.measureText(valor);
      (this.canvas.tintas ??= []).push({ valor, color: this.fillStyle, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent });
      if (!window.ocultarAuditoria) return pintar.apply(this, arguments);
    };
  });
  const base = { template: 'M01', variant: 0, zoom: 1, positionX: 50, positionY: 18, opacity: .88, credit: 'Autoría de prueba' };
  const texto = { eyebrow: 'PRUEBA', title: 'Vida de hermandad', details: '7 de diciembre', openingHours: '20:00 h', reference: 'Los Terceros · Sevilla', body: 'Oración, tradición y patrimonio.', rows: '', cta: '', number: '' };
  const casos = [
    { nombre: 'culto', ...base, cultoTitular: true, text: { ...texto, eyebrow: 'Solemne Triduo', title: 'Señor de la Sagrada Cena', rows: 'Lunes 7: Santa Misa\nMartes 8: veneración' } },
    { nombre: 'cronica-portada', ...base, cronica: { pagina: 0, total: 2 }, text: texto },
    { nombre: 'cronica-foto', ...base, cronica: { pagina: 1, total: 2 }, text: texto },
    { nombre: 'domingo', ...base, template: 'M05', domingo: { pagina: 0, doble: false }, text: texto },
    ...[0, 1].map(pagina => ({ nombre: `domingo-doble-${pagina}`, ...base, template: 'M05', domingo: { pagina, doble: true }, text: { ...texto, rows: 'Oración de prueba para la revisión.' } })),
    { nombre: 'campana', ...base, template: 'M04', campana: { modo: 'encuadre' }, text: { ...texto, number: 'PRUEBA' } },
    { nombre: 'externo', ...base, template: 'M04', externo: { blanco: false }, text: texto },
    { nombre: 'convocatoria', ...base, template: 'M08', text: texto },
    { nombre: 'diaria', ...base, template: 'M07', text: { ...texto, title: 'Agenda diaria', rows: 'Cultos | Santa Misa 20:00 h' } },
    ...['inscripcion', 'entrada'].flatMap(modalidad => [false, true].flatMap(carrusel => (carrusel ? [0, 1] : [0]).map(pagina => ({ nombre: `evento-${modalidad}-${carrusel ? pagina : 'unica'}`, ...base, template: 'M04', text: texto, paginaEvento: pagina, evento: { modalidad, lema: 'Vida de hermandad', hora: '20:00 h', precio: '10 €', venta: 'Secretaría', antetitulo: 'PRUEBA', titulo: 'Encuentro', fecha: '2026-12-07', fechaTexto: '7 de diciembre', lugar: 'Los Terceros', precios: [{ id: 'grupo-1', grupo: 'Hermanos', con: '25 €', sin: '10 €' }], salida: '18:00 h', vuelta: '22:00 h', pago: 'Secretaría', limite: '', limiteTexto: '', nota: 'Contenido de prueba', estado: 'activo', sello: 'PRUEBA', carrusel } })))),
  ];
  async function dibujar(caso, version, format, tema, adverso = false, nivelVelo = 'medio') {
    return pagina.evaluate(async ({ caso, version, format, tema, adverso, nivelVelo }) => {
      const motor = await import(`/__firma_916/${version}/render.js`);
      const c = document.createElement('canvas'), p = motor.readPalette(document.querySelector('main'));
      let recursos = window.recursosAuditoria;
      if (adverso) {
        const plano = document.createElement('canvas'); plano.width = 1080; plano.height = 1920;
        const ctx = plano.getContext('2d'); ctx.fillStyle = tema === 'claro' ? 'rgb(0 0 0)' : p.white; ctx.fillRect(0, 0, 1080, 1920);
        const i = new Image(); i.src = plano.toDataURL(); await i.decode(); recursos = { ...recursos, photo: i, texture: i };
      }
      window.ocultarAuditoria = adverso;
      const avisos = motor.renderComposition(c, { ...caso, format, tema, nivelVelo }, recursos, p, window.fuentesAuditoria);
      const tintas = c.tintas;
      let ratios = [];
      if (adverso) {
        const lum = rgb => rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
        ratios = tintas.filter(t => t.y0 >= 1640).map(t => {
          const tinta = t.color.slice(1).match(/../g).map(v => parseInt(v, 16));
          let minimo = Infinity;
          for (let y = Math.floor(t.y0); y <= Math.ceil(t.y1); y++) {
            const fondo = Array.from(c.getContext('2d').getImageData(540, y, 1, 1).data).slice(0, 3), a = lum(tinta), b = lum(fondo);
            minimo = Math.min(minimo, (Math.max(a, b) + .05) / (Math.min(a, b) + .05));
          }
          return { valor: t.valor, minimo };
        });
      }
      window.ocultarAuditoria = false;
      return { png: adverso ? null : c.toDataURL(), avisos, tintas, ratios };
    }, { caso, version, format, tema, adverso, nivelVelo });
  }
  for (const caso of casos) for (const tema of ['claro', 'oscuro']) for (const formato of caso.template === 'M07' ? ['9-16'] : ['4-5', '9-16']) {
    const nombre = `${caso.nombre}-${tema}-${formato}`;
    const anterior = await dibujar(caso, 'antes', formato, tema), actual = await dibujar(caso, 'despues', formato, tema);
    const antes = Buffer.from(anterior.png.split(',')[1], 'base64'), despues = Buffer.from(actual.png.split(',')[1], 'base64');
    if (formato === '4-5') assert.ok(antes.equals(despues), nombre + ': publicación idéntica');
    assert.equal(actual.avisos.length, 0, nombre + JSON.stringify(actual.avisos));
    assert.ok(actual.tintas.every(t => t.y1 < (formato === '9-16' ? 1840 : 1278.1)), nombre);
    if (formato === '9-16' && caso.cronica?.pagina !== 1) {
      const firma = actual.tintas.filter(t => ['Sagrada', 'Cena', 'Sevilla'].includes(t.valor));
      assert.equal(firma.length, 3, nombre + ': lockup completo');
      assert.equal(Math.round(firma[0].y0), 1665, nombre + ': posición común');
      assert.ok(firma.every(t => Math.abs(t.x0 - 225) < 10 && t.y1 < 1784), nombre + ': tamaño y alineación');
    }
    const editoriales = actual.tintas.filter(t => t.y0 > 420 && t.y0 < 1640);
    if (formato === '9-16') assert.ok(editoriales.every(t => t.y1 <= 1640), nombre + ': sin solapamiento');
    resultados.push({ nombre, identica: antes.equals(despues), tintas: actual.tintas });
    if (formato === '9-16') {
      await fs.writeFile(path.join(destino, nombre + '-antes.png'), antes); await fs.writeFile(path.join(destino, nombre + '-despues.png'), despues);
      pares.push({ nombre, antes, despues });
      for (const nivel of ['sutil', 'medio', 'marcado']) {
        const adverso = await dibujar(caso, 'despues', formato, tema, true, nivel);
        assert.ok(adverso.ratios.length > 0);
        assert.ok(adverso.ratios.every(t => t.minimo >= 4.5), nombre + JSON.stringify(adverso.ratios));
        contrastes.push({ nombre, nivel, ratios: adverso.ratios });
      }
    }
  }
  const css = await fs.readFile('src/styles/variables.css', 'utf8');
  const token = nombre => css.match(new RegExp('--color-' + nombre + ':\\s*(#[a-f0-9]{6})', 'i'))[1];
  const regresion = path.join(raiz, 'regresion');
  for (const archivo of await fs.readdir(path.join(regresion, 'actual'))) {
    const actual = await fs.readFile(path.join(regresion, 'actual', archivo));
    if (actual.readUInt32BE(20) !== 1920) continue;
    pares.push({ nombre: archivo.replace('.png', ''), antes: await fs.readFile(path.join(regresion, 'referencia', archivo)), despues: actual });
  }
  // Miniaturas en serie: la hoja no decodifica cien originales a la vez.
  for (const par of pares) for (const lado of ['antes', 'despues']) par[lado] = await sharp(par[lado]).resize({ width: 180 }).png().toBuffer();
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Firma 9:16 · antes y después</title><style>body{margin:24px;background:${token('paper')};color:${token('ink')};font:16px Arial}h1,h2{color:${token('burgundy')}}main{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}h2{font-size:12px}section>div{display:flex;gap:6px}figure{margin:0;width:50%}img{width:100%;display:block}figcaption{font-size:11px}</style><h1>Firma de historias · revisión para Claude</h1><p>HEAD ${head} → árbol de trabajo. Mismos datos, fotografías y fuentes. Referencia conservada. Cada pareja: antes / después.</p><main>${pares.map(p => `<section><h2>${p.nombre}</h2><div>${['antes', 'despues'].map(v => `<figure><figcaption>${v === 'antes' ? 'Antes' : 'Después'}</figcaption><img src="data:image/png;base64,${p[v].toString('base64')}"></figure>`).join('')}</div></section>`).join('')}</main></html>`;
  await fs.writeFile(path.join(destino, 'contactos.html'), html);
  await pagina.goto('about:blank'); await pagina.setContent(html); await pagina.locator('img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode())));
  await pagina.screenshot({ path: path.join(destino, 'contactos.png'), fullPage: true });
  const capturas = [];
  for (const nombre of await fs.readdir('public/guia-comunicacion')) {
    const b = await fs.readFile(path.join('public/guia-comunicacion', nombre));
    capturas.push({ nombre, ancho: b.readUInt32BE(16), alto: b.readUInt32BE(20) });
  }
  assert.ok(capturas.every(c => c.alto !== 1920), 'Regenerar las capturas 9:16 de la guía');
  console.log(JSON.stringify({ casos: resultados.length, publicacionesIdenticas: resultados.filter(r => r.nombre.endsWith('4-5')).length, parejas: pares.length, minimoPie: Math.min(...contrastes.flatMap(c => c.ratios.map(t => t.minimo))), capturas }, null, 2));
  await fs.writeFile(path.join(destino, 'resultados.json'), JSON.stringify({ head, resultados, contrastes, capturas }, null, 2));
} finally { await navegador.close(); }
