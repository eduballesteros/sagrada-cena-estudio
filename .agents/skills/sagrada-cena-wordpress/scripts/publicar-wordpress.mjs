#!/usr/bin/env node
/**
 * Generador y publicador de entradas en el WordPress oficial de la
 * Hermandad Sacramental de la Sagrada Cena de Sevilla (https://sagradacenadesevilla.org).
 *
 * Modos de uso:
 *   1) Generar solo el HTML oficial (.hc + <style>) listo para revisar o pegar:
 *      node .agents/skills/sagrada-cena-wordpress/scripts/publicar-wordpress.mjs --entrada entrada.json --solo-html salida.html
 *
 *   2) Publicar en WordPress vía API REST (crea borrador por defecto):
 *      node .agents/skills/sagrada-cena-wordpress/scripts/publicar-wordpress.mjs --entrada entrada.json --publicar [--estado draft|publish] [--actualizar <id>]
 *
 * Variables de entorno (en el entorno o en .env.local):
 *   WP_URL=https://sagradacenadesevilla.org
 *   WP_USER=<usuario-wordpress>
 *   WP_APP_PASSWORD=<contrasena-de-aplicacion>
 */
import fs from 'fs';
import path from 'path';

const CSS_OFICIAL_HC = `<style>
@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;700&family=Playfair+Display:wght@700&display=swap');
.hc{--vino:#8B0000;--oro:#C5A059;--linea:#EADCC9;--tinta:#2C2C2C;max-width:1000px;margin:0 auto;padding:3rem 2rem;background:#fff;color:var(--tinta);font-family:'EB Garamond',Garamond,Georgia,serif;font-size:1.3rem;font-weight:500;line-height:1.5}
.hc *,.hc *::before,.hc *::after{box-sizing:border-box}
.hc a{color:var(--vino);font-weight:700;text-decoration:none;border-bottom:1px solid var(--oro);transition:color .2s,border-color .2s;word-break:break-word}
.hc a:hover{color:#5c0000;border-bottom-color:var(--vino)}
.hc .hc-cab{padding-bottom:2rem;border-bottom:3px solid var(--vino)}
.hc .hc-cab h2{margin:0;font:700 clamp(2rem,6vw,3.4rem)/1.05 'Playfair Display',Georgia,serif;letter-spacing:.01em;text-transform:uppercase;color:var(--vino)}
.hc .hc-intro,.hc .hc-cuerpo{padding:2.25rem 0 1.25rem}
.hc .hc-intro p,.hc .hc-cuerpo p{margin:0 0 1.1rem;max-width:46rem;line-height:1.7}
.hc .hc-intro p:last-child,.hc .hc-cuerpo p:last-child{margin-bottom:0}
.hc strong{font-weight:700;color:var(--vino);background:linear-gradient(transparent 62%,rgba(197,160,89,.32) 0)}
.hc .hc-fila{display:grid;grid-template-columns:17rem 1fr;gap:0 2.5rem;padding:2.25rem 0;border-top:1px solid var(--linea)}
.hc .hc-dest{border-top:2px solid var(--oro)}
.hc .hc-fila>h3{margin:0;font:700 1.4rem/1.3 'Playfair Display',Georgia,serif;letter-spacing:.06em;text-transform:uppercase;color:var(--oro)}
.hc .hc-cont>p{margin:0 0 1rem;max-width:46rem;line-height:1.7}
.hc .hc-cont>p:last-child{margin-bottom:0}
.hc .hc-lista{list-style:none;margin:0;padding:0;max-width:46rem}
.hc .hc-lista li{position:relative;padding:.9rem 0 .9rem 1.6rem;border-top:1px solid var(--linea);line-height:1.6}
.hc .hc-lista li:first-child{padding-top:0;border-top:0}
.hc .hc-lista li:first-child::before{top:.6rem}
.hc .hc-lista li::before{content:"";position:absolute;left:0;top:1.5rem;width:.5rem;height:.5rem;background:var(--oro)}
.hc a.hc-boton{display:inline-block;padding:1.1rem 2.2rem;background:var(--vino);color:#fff;border:0;border-bottom:3px solid var(--oro);border-radius:2px;font:700 .95rem/1.2 Inter,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;transition:background .2s,transform .2s}
.hc a.hc-boton span{color:var(--oro)}
.hc a.hc-boton:hover{transform:translateY(-2px);background:#5c0000;color:#fff}
.hc .hc-cat{margin:0 0 .9rem;font:600 .85rem/1 Inter,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--oro)}
.hc .hc-cont>p+.hc-lista{margin-top:1.2rem}
@media(max-width:720px){.hc{padding:2rem 1rem}.hc .hc-fila{grid-template-columns:1fr;gap:.9rem 0;padding:1.75rem 0}}
</style>`;

function parseArgs(argv) {
  const args = { estado: 'draft', publicar: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if ((a === '--entrada' || a === '-e') && argv[i + 1]) args.entrada = argv[++i];
    else if (a === '--solo-html' && argv[i + 1]) args.soloHtml = argv[++i];
    else if (a === '--publicar') args.publicar = true;
    else if (a === '--estado' && argv[i + 1]) args.estado = argv[++i];
    else if (a === '--actualizar' && argv[i + 1]) args.actualizar = Number(argv[++i]);
  }
  if (!args.entrada) {
    console.error('Uso: node publicar-wordpress.mjs --entrada <datos.json> [--solo-html <salida.html>] [--publicar] [--estado draft|publish] [--actualizar <id>]');
    process.exit(1);
  }
  return args;
}

function cargarEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Convierte marcado ligero a HTML limpio:
 * - **texto** -> <strong>texto</strong>
 * - *texto*   -> <em>texto</em>
 * - [texto](https://...) -> <a href="..." target="_blank" rel="noopener">texto</a>
 */
function formatoInline(texto) {
  let s = escHtml(texto);
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return s;
}

function construirHtml(datos, galeriaSubida = []) {
  const lineas = [];
  lineas.push('<div class="hc">');
  lineas.push('');
  lineas.push('<header class="hc-cab">');
  if (datos.categoriaVisual) {
    lineas.push(`  <p class="hc-cat">${escHtml(datos.categoriaVisual)}</p>`);
  }
  lineas.push(`  <h2>${escHtml(datos.titularCabecera || datos.titulo)}</h2>`);
  lineas.push('</header>');

  // Cuerpo narrativo (crónicas, priostía, noticias)
  if (Array.isArray(datos.cuerpo) && datos.cuerpo.length > 0) {
    lineas.push('');
    lineas.push('<article class="hc-cuerpo">');
    for (const p of datos.cuerpo) {
      lineas.push(`  <p>${formatoInline(p)}</p>`);
    }
    lineas.push('</article>');
  }

  // Introducción (convocatorias, cultos, eventos)
  if (Array.isArray(datos.intro) && datos.intro.length > 0) {
    lineas.push('');
    lineas.push('<section class="hc-intro">');
    for (const p of datos.intro) {
      lineas.push(`  <p>${formatoInline(p)}</p>`);
    }
    lineas.push('</section>');
  }

  // Filas estructuradas (Fecha, Lugar, Horario, Inscripción, etc.)
  for (const fila of datos.filas || []) {
    const clase = fila.destacada ? 'hc-fila hc-dest' : 'hc-fila';
    lineas.push('');
    lineas.push(`<section class="${clase}">`);
    lineas.push(`  <h3>${escHtml(fila.titulo)}</h3>`);
    lineas.push('  <div class="hc-cont">');
    for (const p of fila.parrafos || []) {
      lineas.push(`    <p>${formatoInline(p)}</p>`);
    }
    if (Array.isArray(fila.lista) && fila.lista.length > 0) {
      lineas.push('    <ul class="hc-lista">');
      for (const item of fila.lista) {
        lineas.push(`      <li>${formatoInline(item)}</li>`);
      }
      lineas.push('    </ul>');
    }
    if (fila.boton && fila.boton.url && fila.boton.texto) {
      lineas.push(
        `    <p><a class="hc-boton" href="${escHtml(fila.boton.url)}" target="_blank" rel="noopener">${escHtml(fila.boton.texto)}<span aria-hidden="true"> →</span></a></p>`
      );
    }
    lineas.push('  </div>');
    lineas.push('</section>');
  }

  lineas.push('');
  lineas.push('</div>');
  lineas.push('');
  lineas.push(CSS_OFICIAL_HC);

  // Bloque Gutenberg de galería si se han subido imágenes
  if (galeriaSubida.length > 0) {
    lineas.push('');
    lineas.push('<!-- wp:gallery {"linkTo":"none"} -->');
    lineas.push('<figure class="wp-block-gallery has-nested-images columns-default is-cropped">');
    for (const img of galeriaSubida) {
      const cap = img.pie ? `<figcaption class="wp-element-caption">${escHtml(img.pie)}</figcaption>` : '';
      lineas.push(`<!-- wp:image {"id":${img.id},"sizeSlug":"large","linkDestination":"none"} -->`);
      lineas.push(`<figure class="wp-block-image size-large"><img src="${escHtml(img.url)}" alt="${escHtml(img.alt || '')}" class="wp-image-${img.id}"/>${cap}</figure>`);
      lineas.push('<!-- /wp:image -->');
    }
    lineas.push('</figure>');
    lineas.push('<!-- /wp:gallery -->');
  }

  return lineas.join('\n');
}

function mimeDesdeExtension(ruta) {
  const ext = path.extname(ruta).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

async function subirImagenWp(wpUrl, authHeader, rutaArchivo, alt = '', pie = '') {
  const bytes = fs.readFileSync(rutaArchivo);
  const nombre = path.basename(rutaArchivo);
  const res = await fetch(`${wpUrl}/wp-json/wp/v2/media`, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': mimeDesdeExtension(rutaArchivo),
      'Content-Disposition': `attachment; filename="${nombre.replace(/"/g, '')}"`
    },
    body: bytes
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Error subiendo ${nombre} (${res.status}): ${txt.slice(0, 300)}`);
  }
  const media = await res.json();
  if (alt || pie) {
    await fetch(`${wpUrl}/wp-json/wp/v2/media/${media.id}`, {
      method: 'POST',
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ alt_text: alt, caption: pie })
    });
  }
  return { id: media.id, url: media.source_url, alt, pie };
}

async function main() {
  const args = parseArgs(process.argv);
  cargarEnvLocal();

  const rutaEntrada = path.resolve(args.entrada);
  const datos = JSON.parse(fs.readFileSync(rutaEntrada, 'utf8'));

  if (!datos.titulo) {
    throw new Error('El JSON de entrada debe incluir el campo "titulo".');
  }

  // Modo solo HTML (sin conexión)
  if (args.soloHtml || !args.publicar) {
    const html = construirHtml(datos);
    if (args.soloHtml) {
      const rutaSalida = path.resolve(args.soloHtml);
      fs.mkdirSync(path.dirname(rutaSalida), { recursive: true });
      fs.writeFileSync(rutaSalida, html, 'utf8');
      console.log(`HTML generado correctamente: ${rutaSalida} (${html.length} caracteres)`);
    } else {
      console.log(html);
    }
    if (!args.publicar) return;
  }

  // Modo publicación vía API REST
  const wpUrl = (process.env.WP_URL || 'https://sagradacenadesevilla.org').replace(/\/+$/, '');
  const wpUser = process.env.WP_USER;
  const wpPass = process.env.WP_APP_PASSWORD;

  if (!wpUser || !wpPass) {
    console.error('Faltan credenciales WP_USER y/o WP_APP_PASSWORD en el entorno o en .env.local.');
    console.error('Usa --solo-html <salida.html> si solo deseas generar el HTML listo para pegar en WordPress.');
    process.exit(1);
  }

  const authHeader = 'Basic ' + Buffer.from(`${wpUser}:${wpPass}`).toString('base64');
  const dirBase = path.dirname(rutaEntrada);

  let featuredMediaId = datos.featuredMediaId || undefined;
  if (datos.imagenDestacada && datos.imagenDestacada.ruta) {
    const rutaImg = path.resolve(dirBase, datos.imagenDestacada.ruta);
    const subida = await subirImagenWp(wpUrl, authHeader, rutaImg, datos.imagenDestacada.alt || datos.titulo, datos.imagenDestacada.pie || '');
    featuredMediaId = subida.id;
    console.log(`Imagen destacada subida: ID ${subida.id}`);
  }

  const galeriaSubida = [];
  for (const item of datos.galeria || []) {
    if (item.ruta) {
      const rutaImg = path.resolve(dirBase, item.ruta);
      const subida = await subirImagenWp(wpUrl, authHeader, rutaImg, item.alt || '', item.pie || '');
      galeriaSubida.push(subida);
      console.log(`Foto de galería subida: ID ${subida.id}`);
    }
  }

  const htmlFinal = construirHtml(datos, galeriaSubida);
  const payload = {
    title: datos.titulo,
    content: htmlFinal,
    status: args.estado || datos.estado || 'draft',
    categories: Array.isArray(datos.categorias) && datos.categorias.length > 0 ? datos.categorias : [1]
  };
  if (datos.extracto) payload.excerpt = datos.extracto;
  if (featuredMediaId) payload.featured_media = featuredMediaId;

  const endpoint = args.actualizar
    ? `${wpUrl}/wp-json/wp/v2/posts/${args.actualizar}`
    : `${wpUrl}/wp-json/wp/v2/posts`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Error publicando en WordPress (${res.status}): ${txt.slice(0, 400)}`);
  }

  const post = await res.json();
  console.log(`Entrada ${args.actualizar ? 'actualizada' : 'creada'} en WordPress:`);
  console.log(`  ID: ${post.id}`);
  console.log(`  Estado: ${post.status}`);
  console.log(`  Enlace: ${post.link}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
