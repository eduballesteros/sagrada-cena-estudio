#!/usr/bin/env node
/**
 * Validador y publicador de noticias para la nueva web de la Hermandad de la
 * Sagrada Cena de Sevilla (/sagrada-cena, Payload CMS 3 + Postgres).
 *
 * Modos de uso:
 *   1) Validar el JSON y generar el payload Lexical listo para revisar (sin escribir):
 *      node .agents/skills/sagrada-cena-web-noticias/scripts/publicar-noticia-web.mjs --entrada noticia.json --solo-payload salida.json
 *
 *   2) Subir medios y crear/actualizar el borrador vía API REST de Payload (SIEMPRE en borrador):
 *      node .agents/skills/sagrada-cena-web-noticias/scripts/publicar-noticia-web.mjs --entrada noticia.json --publicar [--actualizar <id>] [--url <url>]
 *
 * Variables de entorno (en el entorno o en .env.local):
 *   WEB_URL=http://127.0.0.1:3000
 *   WEB_EMAIL=<correo-cuenta-comunicacion-o-admin>
 *   WEB_PASSWORD=<contrasena-panel>
 */
import fs from 'node:fs';
import path from 'node:path';

const CATEGORIAS = new Set(['Comunicado', 'Cultos', 'Hermandad', 'Convocatoria']);
const TAMANOS_IMAGEN = new Set(['pequena', 'mediana', 'completo']);
const ALINEACIONES_IMAGEN = new Set(['izquierda', 'centro', 'derecha']);
const MIME_POR_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
};

function parseArgs(argv) {
  const args = { publicar: false, url: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if ((a === '--entrada' || a === '-e') && argv[i + 1]) args.entrada = argv[++i];
    else if (a === '--solo-payload' && argv[i + 1]) args.soloPayload = argv[++i];
    else if (a === '--publicar') args.publicar = true;
    else if (a === '--actualizar' && argv[i + 1]) args.actualizar = argv[++i];
    else if (a === '--url' && argv[i + 1]) args.url = argv[++i];
    else if (a === '--estado' || a === '--avisar-moviles') {
      throw new Error('Por norma editorial, este script guarda SIEMPRE en borrador (draft) y sin aviso a móviles. La publicación definitiva se realiza manualmente desde /admin.');
    }
  }
  if (!args.entrada) {
    console.error('Uso: node publicar-noticia-web.mjs --entrada <datos.json> [--solo-payload <salida.json>] [--publicar] [--actualizar <id>] [--url <url>]');
    process.exit(1);
  }
  return args;
}

function cargarEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}

/* ——— Conversión de marcado ligero a nodos Lexical ——— */
const BASE = { direction: 'ltr', format: '', indent: 0, version: 1 };

function nodoTexto(texto, formato = 0) {
  return texto.split('\n').flatMap((parte, idx) => [
    ...(idx > 0 ? [{ type: 'linebreak', version: 1 }] : []),
    ...(parte ? [{ type: 'text', text: parte, format: formato, detail: 0, mode: 'normal', style: '', version: 1 }] : []),
  ]);
}

/**
 * Convierte **negrita**, *cursiva* y [texto](https://... | mailto:... | tel:...)
 * en nodos Lexical compatibles con Payload 3.94.
 */
function parsearInline(texto) {
  const src = String(texto ?? '');
  const nodos = [];
  const regex = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let ultimo = 0;
  let m;
  while ((m = regex.exec(src)) !== null) {
    if (m.index > ultimo) nodos.push(...nodoTexto(src.slice(ultimo, m.index), 0));
    if (m[2] && m[3]) {
      nodos.push({
        ...BASE,
        type: 'link',
        version: 3,
        fields: { linkType: 'custom', url: m[3], newTab: m[3].startsWith('http') },
        children: nodoTexto(m[2], 0),
      });
    } else if (m[4]) {
      nodos.push(...nodoTexto(m[4], 1));
    } else if (m[5]) {
      nodos.push(...nodoTexto(m[5], 2));
    }
    ultimo = regex.lastIndex;
  }
  if (ultimo < src.length) nodos.push(...nodoTexto(src.slice(ultimo), 0));
  return nodos;
}

function construirLexical(bloques, resolverMedia) {
  const children = [];
  for (const b of bloques) {
    const tipo = b.tipo || 'parrafo';
    if (tipo === 'parrafo') {
      const texto = String(b.texto ?? '').trim();
      if (!texto) continue;
      children.push({ ...BASE, type: 'paragraph', textFormat: 0, textStyle: '', children: parsearInline(texto) });
    } else if (tipo === 'h2' || tipo === 'h3') {
      const texto = String(b.texto ?? '').trim();
      if (!texto) continue;
      children.push({ ...BASE, type: 'heading', tag: tipo, children: parsearInline(texto) });
    } else if (tipo === 'cita') {
      const texto = String(b.texto ?? '').trim();
      if (!texto) continue;
      children.push({ ...BASE, type: 'quote', children: parsearInline(texto) });
    } else if (tipo === 'lista') {
      const items = (b.elementos || []).map((e) => String(e ?? '').trim()).filter(Boolean);
      if (!items.length) continue;
      const ordenada = Boolean(b.ordenada);
      children.push({
        ...BASE,
        type: 'list',
        listType: ordenada ? 'number' : 'bullet',
        tag: ordenada ? 'ol' : 'ul',
        start: 1,
        children: items.map((item, idx) => ({
          ...BASE,
          type: 'listitem',
          value: idx + 1,
          children: parsearInline(item),
        })),
      });
    } else if (tipo === 'separador') {
      children.push({ type: 'horizontalrule', version: 1 });
    } else if (tipo === 'imagen') {
      const fotoId = resolverMedia(b);
      const tamano = TAMANOS_IMAGEN.has(b.tamano) ? b.tamano : 'mediana';
      const alineacion = ALINEACIONES_IMAGEN.has(b.alineacion) ? b.alineacion : 'centro';
      children.push({
        type: 'block',
        version: 2,
        format: '',
        fields: {
          blockType: 'imagen',
          foto: fotoId,
          ...(b.pie ? { pie: String(b.pie).slice(0, 200) } : {}),
          tamano,
          ...(tamano !== 'completo' ? { alineacion } : {}),
        },
      });
    } else if (tipo === 'galeria') {
      const fotos = (b.fotos || []).map((f) => resolverMedia(f));
      if (fotos.length < 2) throw new Error('El bloque «galeria» requiere al menos 2 fotografías.');
      children.push({
        type: 'block',
        version: 2,
        format: '',
        fields: {
          blockType: 'galeria',
          fotos,
          ...(b.pie ? { pie: String(b.pie).slice(0, 200) } : {}),
        },
      });
    } else if (tipo === 'html') {
      const codigo = String(b.codigo ?? '').trim();
      if (!codigo) continue;
      children.push({
        type: 'block',
        version: 2,
        format: '',
        fields: {
          blockType: 'html',
          codigo,
          centrado: b.centrado !== false,
        },
      });
    } else {
      throw new Error(`Tipo de bloque no reconocido: «${tipo}».`);
    }
  }
  return { root: { ...BASE, type: 'root', children } };
}

/* ——— Validación de datos y rutas ——— */
function resolverRutaMedia(baseDir, item) {
  if (item.id !== undefined && item.id !== null) return null;
  if (!item.ruta) throw new Error('Cada imagen requiere «ruta» (archivo local) o «id» (medio ya subido).');
  const abs = path.isAbsolute(item.ruta) ? item.ruta : path.resolve(baseDir, item.ruta);
  if (!fs.existsSync(abs)) throw new Error(`No existe el archivo de imagen: ${abs}`);
  const ext = path.extname(abs).toLowerCase();
  if (!MIME_POR_EXT[ext]) throw new Error(`Formato no admitido (${ext}): ${abs}`);
  if (!item.alt || !String(item.alt).trim()) throw new Error(`Falta texto alternativo («alt») para la imagen: ${item.ruta}`);
  return { abs, mime: MIME_POR_EXT[ext], nombre: path.basename(abs) };
}

function validarEntrada(datos, baseDir) {
  if (!datos || typeof datos !== 'object') throw new Error('El archivo JSON debe contener un objeto.');
  const titulo = String(datos.titulo ?? '').trim();
  if (!titulo) throw new Error('Falta el campo obligatorio «titulo».');
  if (titulo.length > 250) throw new Error(`El campo «titulo» supera los 250 caracteres (${titulo.length}).`);

  const categoria = datos.categoria || 'Hermandad';
  if (!CATEGORIAS.has(categoria)) {
    throw new Error(`Categoría no válida: «${categoria}». Valores permitidos: ${[...CATEGORIAS].join(', ')}.`);
  }

  const resumen = String(datos.resumen ?? '').trim();
  if (!resumen) throw new Error('Falta el campo obligatorio «resumen».');
  if (resumen.length > 320) throw new Error(`El campo «resumen» supera los 320 caracteres (${resumen.length}).`);

  if (datos.autor && String(datos.autor).length > 200) {
    throw new Error('El campo «autor» supera los 200 caracteres.');
  }
  if (datos.fechaPublicacion && !Number.isFinite(Date.parse(datos.fechaPublicacion))) {
    throw new Error(`«fechaPublicacion» no es una fecha ISO válida: ${datos.fechaPublicacion}`);
  }
  if (datos.imagenPrincipal) {
    resolverRutaMedia(baseDir, datos.imagenPrincipal);
    if (datos.imagenPrincipal.pie && String(datos.imagenPrincipal.pie).length > 200) {
      throw new Error('El pie de «imagenPrincipal» supera los 200 caracteres.');
    }
  }

  const bloques = Array.isArray(datos.bloques) ? datos.bloques : [];
  for (const b of bloques) {
    if (b.tipo === 'imagen') resolverRutaMedia(baseDir, b);
    if (b.tipo === 'galeria') {
      if (!Array.isArray(b.fotos) || b.fotos.length < 2) {
        throw new Error('Un bloque «galeria» requiere al menos 2 fotografías en «fotos».');
      }
      for (const f of b.fotos) resolverRutaMedia(baseDir, f);
    }
  }
}

/* ——— Cliente API REST de Payload ——— */
async function apiJson(url, opciones) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), ...opciones });
  const texto = await res.text();
  let cuerpo;
  try { cuerpo = texto ? JSON.parse(texto) : {}; } catch { cuerpo = { raw: texto }; }
  if (!res.ok) {
    const detalle = cuerpo?.errors?.map((e) => e.message).join('; ') || cuerpo?.message || texto.slice(0, 300);
    throw new Error(`HTTP ${res.status} en ${url}: ${detalle}`);
  }
  return cuerpo;
}

async function iniciarSesion(baseUrl, email, password) {
  const data = await apiJson(`${baseUrl}/api/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!data.token) throw new Error('El servidor no devolvió un token de sesión.');
  return data.token;
}

async function subirMedio(baseUrl, token, baseDir, item, cache) {
  if (item.id !== undefined && item.id !== null) return item.id;
  const info = resolverRutaMedia(baseDir, item);
  const clave = `${info.abs}|${item.alt}|${item.autor || ''}`;
  if (cache.has(clave)) return cache.get(clave);

  const form = new FormData();
  const buffer = fs.readFileSync(info.abs);
  form.append('file', new Blob([buffer], { type: info.mime }), info.nombre);
  form.append('_payload', JSON.stringify({
    alt: String(item.alt).trim(),
    ...(item.autor ? { autor: String(item.autor).trim() } : {}),
  }));

  const res = await apiJson(`${baseUrl}/api/medios`, {
    method: 'POST',
    headers: { Authorization: `JWT ${token}` },
    body: form,
  });
  const id = res?.doc?.id ?? res?.id;
  if (!id) throw new Error(`No se obtuvo el identificador del medio subido: ${info.nombre}`);
  cache.set(clave, id);
  return id;
}

async function main() {
  cargarEnvLocal();
  const args = parseArgs(process.argv);
  const entradaAbs = path.resolve(process.cwd(), args.entrada);
  const baseDir = path.dirname(entradaAbs);
  const datos = JSON.parse(fs.readFileSync(entradaAbs, 'utf8'));

  validarEntrada(datos, baseDir);

  // Regla obligatoria: nunca publicar ni enviar avisos push desde el script; siempre borrador.
  const estado = 'draft';
  const avisarMoviles = false;

  if (args.soloPayload || !args.publicar) {
    let simulado = 1;
    const body = construirLexical(datos.bloques || [], (item) => item.id ?? `<MEDIA_${simulado++}:${item.ruta}>`);
    const payload = {
      title: datos.titulo.trim(),
      category: datos.categoria || 'Hermandad',
      summary: datos.resumen.trim(),
      ...(datos.imagenPrincipal ? { image: datos.imagenPrincipal.id ?? `<MEDIA_PORTADA:${datos.imagenPrincipal.ruta}>` } : {}),
      ...(datos.imagenPrincipal?.pie ? { imageCaption: datos.imagenPrincipal.pie.trim() } : {}),
      body,
      ...(datos.autor ? { author: datos.autor.trim() } : {}),
      ...(datos.fechaPublicacion ? { publishedAt: new Date(datos.fechaPublicacion).toISOString() } : {}),
      ...(datos.slug ? { slug: datos.slug.trim() } : {}),
      avisarMoviles,
      _status: estado,
    };
    const jsonOut = JSON.stringify(payload, null, 2);
    if (args.soloPayload) {
      const salidaAbs = path.resolve(process.cwd(), args.soloPayload);
      fs.mkdirSync(path.dirname(salidaAbs), { recursive: true });
      fs.writeFileSync(salidaAbs, jsonOut, 'utf8');
      console.log(`Payload validado y guardado en: ${salidaAbs}`);
    } else {
      console.log(jsonOut);
    }
    return;
  }

  const baseUrl = (args.url || process.env.WEB_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
  const email = process.env.WEB_EMAIL;
  const password = process.env.WEB_PASSWORD;
  if (!email || !password) {
    throw new Error('Faltan WEB_EMAIL o WEB_PASSWORD en el entorno o en .env.local.');
  }

  console.log(`Conectando con ${baseUrl}...`);
  const token = await iniciarSesion(baseUrl, email, password);
  const cacheMedios = new Map();

  let imageId;
  if (datos.imagenPrincipal) {
    imageId = await subirMedio(baseUrl, token, baseDir, datos.imagenPrincipal, cacheMedios);
    console.log(`Imagen principal lista (medio ID ${imageId}).`);
  }

  const idsBloques = new Map();
  for (const b of datos.bloques || []) {
    if (b.tipo === 'imagen') {
      idsBloques.set(b, await subirMedio(baseUrl, token, baseDir, b, cacheMedios));
    } else if (b.tipo === 'galeria') {
      for (const f of b.fotos || []) {
        idsBloques.set(f, await subirMedio(baseUrl, token, baseDir, f, cacheMedios));
      }
    }
  }

  const body = construirLexical(datos.bloques || [], (item) => idsBloques.get(item));
  const payload = {
    title: datos.titulo.trim(),
    category: datos.categoria || 'Hermandad',
    summary: datos.resumen.trim(),
    ...(imageId !== undefined ? { image: imageId } : {}),
    ...(datos.imagenPrincipal?.pie ? { imageCaption: datos.imagenPrincipal.pie.trim() } : {}),
    body,
    ...(datos.autor ? { author: datos.autor.trim() } : {}),
    ...(datos.fechaPublicacion ? { publishedAt: new Date(datos.fechaPublicacion).toISOString() } : {}),
    ...(datos.slug ? { slug: datos.slug.trim() } : {}),
    avisarMoviles,
    _status: estado,
  };

  const endpoint = args.actualizar
    ? `${baseUrl}/api/noticias/${encodeURIComponent(args.actualizar)}?draft=true`
    : `${baseUrl}/api/noticias?draft=true`;
  const method = args.actualizar ? 'PATCH' : 'POST';

  const res = await apiJson(endpoint, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `JWT ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const doc = res?.doc ?? res;
  console.log(`Noticia ${args.actualizar ? 'actualizada' : 'creada'} correctamente.`);
  console.log(`  ID:      ${doc.id}`);
  console.log(`  Estado:  ${doc._status}`);
  console.log(`  Slug:    ${doc.slug || '(pendiente)'}`);
  console.log(`  Panel:   ${baseUrl}/admin/collections/noticias/${doc.id}`);
  if (doc.slug) console.log(`  Web:     ${baseUrl}/noticias/${doc.slug}`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
