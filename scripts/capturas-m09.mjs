// Evidencia antes/después fuera del repositorio, sin modificar la referencia de 38 piezas.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const fase = process.argv[2];
if (!['antes', 'despues'].includes(fase)) throw new Error('Indica antes o despues.');
const raiz = path.join(os.tmpdir(), 'estudio-redes-audit');
const destino = path.join(raiz, 'm09', fase);
await fs.mkdir(destino, { recursive: true });
const { chromium } = await import(pathToFileURL(path.join(raiz, 'node_modules/playwright/index.mjs')));
const navegador = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const pagina = await navegador.newPage();
  await pagina.route('**/__m09/*.js', async ruta => {
    const nombre = path.basename(new URL(ruta.request().url()).pathname, '.js');
    const fuente = await fs.readFile(`src/components/social-studio/${nombre}.ts`, 'utf8');
    const js = ts.transpileModule(fuente, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/from '(\.\/[\w-]+)'/g, "from '$1.js'");
    await ruta.fulfill({ contentType: 'text/javascript', body: js });
  });
  await pagina.goto('http://127.0.0.1:3103');
  await pagina.getByRole('status').filter({ hasText: 'Estudio preparado' }).waitFor();
  const piezas = await pagina.evaluate(async () => {
    const { renderComposition, readPalette } = await import('/__m09/render.js');
    const { emptyText } = await import('/__m09/model.js');
    const { eventoInicial } = await import('/__m09/evento-inscripcion.js');
    const css = getComputedStyle(document.querySelector('main'));
    const fuentes = { display: css.getPropertyValue('--font-serif').trim(), text: css.getPropertyValue('--font-sans').trim(), editorial: css.getPropertyValue('--font-editorial').trim() };
    const cargar = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
    const [crest, texture, parish, photo] = await Promise.all(['/images/institucional/escudo.webp', '/images/terceros/capilla-sacramental.webp', '/images/institucional/emblema-parroquia-san-roman.webp', '/images/titulares/encarnacion/imagen-2026.webp'].map(cargar));
    const piezas = [];
    for (const format of ['4-5', '9-16']) for (const tema of ['claro', 'oscuro']) for (const tipo of ['banda', 'entera', 'encuadre']) {
      const base = { template: 'M01', variant: 0, format, tema, zoom: 1, positionY: 18, opacity: .88, credit: 'Archivo', text: { ...emptyText, eyebrow: 'Solemne Triduo', title: 'Señor de la Sagrada Cena', details: '7 de diciembre', openingHours: '20:00 h', rows: 'Lunes: Santa Misa', reference: 'Santa Iglesia Catedral' } };
      const pieza = tipo === 'banda' ? { ...base, cultoTitular: true, cultoComposicion: 'banda' } : { ...base, template: 'M04', evento: { ...eventoInicial(), modalidad: 'entrada', modoImagen: tipo, titulo: 'Concierto', fechaTexto: '7 de diciembre', hora: '20:00 h', lugar: 'Los Terceros', precio: '10 €' } };
      const c = document.createElement('canvas');
      const avisos = renderComposition(c, pieza, { crest, texture, parish, photo }, readPalette(document.querySelector('main')), fuentes);
      piezas.push({ nombre: `${tipo}-${tema}-${format}`, png: c.toDataURL(), avisos: Array.from(avisos) });
    }
    return piezas;
  });
  for (const pieza of piezas) await fs.writeFile(path.join(destino, pieza.nombre + '.png'), Buffer.from(pieza.png.split(',')[1], 'base64'));
  await fs.writeFile(path.join(destino, 'avisos.json'), JSON.stringify(piezas.map(({ nombre, avisos }) => ({ nombre, avisos })), null, 2));
  if (fase === 'despues') {
    const parejas = await Promise.all(piezas.map(async pieza => ({ ...pieza, antes: 'data:image/png;base64,' + (await fs.readFile(path.join(raiz, 'm09/antes', pieza.nombre + '.png'))).toString('base64') })));
    const informe = await pagina.evaluate(async parejas => {
      const cargar = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
      const resultados = [], hojas = [];
      for (const tipo of ['banda', 'entera', 'encuadre']) {
        const hoja = document.createElement('canvas'); hoja.width = 540; hoja.height = 1920;
        const ctx = hoja.getContext('2d');
        let fila = 0;
        for (const pareja of parejas.filter(p => p.nombre.startsWith(tipo))) {
          const [antes, despues] = await Promise.all([cargar(pareja.antes), cargar(pareja.png)]);
          const c = document.createElement('canvas'); c.width = antes.width; c.height = antes.height;
          const x = c.getContext('2d');
          x.drawImage(antes, 0, 0); const a = x.getImageData(0, 0, c.width, c.height).data;
          x.clearRect(0, 0, c.width, c.height); x.drawImage(despues, 0, 0); const b = x.getImageData(0, 0, c.width, c.height).data;
          let distintos = 0, pie = 0;
          for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) {
            distintos++; if (i / 4 / c.width >= (c.height === 1350 ? 1100 : 1640)) pie++;
          }
          resultados.push({ nombre: pareja.nombre, ancho: c.width, alto: c.height, pixelesDistintos: distintos, cambiosEnPie: pie, avisos: pareja.avisos });
          ctx.drawImage(antes, 0, fila * 480, 270, antes.height / 4);
          ctx.drawImage(despues, 270, fila * 480, 270, despues.height / 4); fila++;
        }
        hojas.push({ tipo, png: hoja.toDataURL() });
      }
      return { resultados, hojas };
    }, parejas);
    for (const hoja of informe.hojas) await fs.writeFile(path.join(raiz, 'm09', hoja.tipo + '-comparacion.png'), Buffer.from(hoja.png.split(',')[1], 'base64'));
    await fs.writeFile(path.join(raiz, 'm09', 'comparacion.json'), JSON.stringify(informe.resultados, null, 2));
    console.log('Cambian: ' + informe.resultados.filter(p => p.pixelesDistintos).map(p => p.nombre).join(', '));
    if (informe.resultados.some(p => p.nombre.startsWith('encuadre') && p.pixelesDistintos || p.nombre.startsWith('entera') && p.cambiosEnPie)) throw new Error('Cambio fuera del alcance gráfico.');
  }
  console.log(`${piezas.length} capturas: ${destino}`);
} finally { await navegador.close(); }
