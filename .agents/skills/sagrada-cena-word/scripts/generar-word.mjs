#!/usr/bin/env node
/**
 * Generador de documentos Word (.docx) oficiales de la
 * Hermandad Sacramental de la Sagrada Cena de Sevilla.
 *
 * Uso:
 *   node .agents/skills/sagrada-cena-word/scripts/generar-word.mjs --entrada datos.json --salida salida.docx
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLANTILLA_DIR = path.resolve(__dirname, '..', 'plantilla');

const SEDE_CANONICA = 'Iglesia de Nuestra Señora de Consolación (Los Terceros)';
const ORGANIZACION_DEFECTO = 'HERMANDAD SACRAMENTAL DE LA SAGRADA CENA DE SEVILLA';
const FIRMA_DEFECTO = `Sagrada Cena | Sevilla · ${SEDE_CANONICA}`;

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if ((a === '--entrada' || a === '-e') && argv[i + 1]) {
      args.entrada = argv[++i];
    } else if ((a === '--salida' || a === '-s') && argv[i + 1]) {
      args.salida = argv[++i];
    }
  }
  if (!args.entrada || !args.salida) {
    console.error('Uso: node generar-word.mjs --entrada <datos.json> --salida <documento.docx>');
    process.exit(1);
  }
  return args;
}

function copiarDirectorio(origen, destino) {
  fs.mkdirSync(destino, { recursive: true });
  for (const entrada of fs.readdirSync(origen, { withFileTypes: true })) {
    const rutaOrigen = path.join(origen, entrada.name);
    const rutaDestino = path.join(destino, entrada.name);
    if (entrada.isDirectory()) {
      copiarDirectorio(rutaOrigen, rutaDestino);
    } else {
      fs.copyFileSync(rutaOrigen, rutaDestino);
    }
  }
}

function esc(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Convierte marcado ligero en runs de Word:
 * - **texto** -> negrita en burdeos (#8B0000)
 * - __texto__ -> negrita en tinta oscura (#2B2B2B)
 * - *texto*   -> cursiva
 * - \n        -> salto de línea (<w:br/>)
 */
function renderizarRuns(texto, baseRPr = '') {
  const baseInterior = baseRPr.replace(/^<w:rPr>|<\/w:rPr>$/g, '');
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g;
  let ultimo = 0;
  let m;

  while ((m = regex.exec(String(texto ?? ''))) !== null) {
    if (m.index > ultimo) {
      tokens.push({ tipo: 'normal', texto: texto.slice(ultimo, m.index) });
    }
    const bruto = m[0];
    if (bruto.startsWith('**')) {
      tokens.push({ tipo: 'negritaBurdeos', texto: bruto.slice(2, -2) });
    } else if (bruto.startsWith('__')) {
      tokens.push({ tipo: 'negritaOscura', texto: bruto.slice(2, -2) });
    } else {
      tokens.push({ tipo: 'cursiva', texto: bruto.slice(1, -1) });
    }
    ultimo = regex.lastIndex;
  }
  if (ultimo < String(texto ?? '').length) {
    tokens.push({ tipo: 'normal', texto: String(texto ?? '').slice(ultimo) });
  }

  return tokens
    .map((tok) => {
      let rPr = baseRPr;
      if (tok.tipo === 'negritaBurdeos') {
        rPr = `<w:rPr>${baseInterior}<w:b/><w:color w:val="8B0000"/></w:rPr>`;
      } else if (tok.tipo === 'negritaOscura') {
        rPr = `<w:rPr>${baseInterior}<w:b/><w:color w:val="2B2B2B"/></w:rPr>`;
      } else if (tok.tipo === 'cursiva') {
        rPr = `<w:rPr>${baseInterior}<w:i/></w:rPr>`;
      }
      const segmentos = tok.texto.split('\n');
      const contenido = segmentos
        .map((seg, i) => `${i > 0 ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(seg)}</w:t>`)
        .join('');
      return `<w:r>${rPr}${contenido}</w:r>`;
    })
    .join('');
}

/**
 * Lee ancho y alto en píxeles de PNG o JPEG sin dependencias externas.
 */
function leerDimensionesImagen(ruta) {
  const buf = fs.readFileSync(ruta);
  // PNG
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ancho: buf.readUInt32BE(16), alto: buf.readUInt32BE(20), ext: 'png' };
  }
  // JPEG
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marcador = buf[offset + 1];
      offset += 2;
      if (marcador === 0xd8 || marcador === 0xd9) continue;
      const longitud = buf.readUInt16BE(offset);
      if (marcador >= 0xc0 && marcador <= 0xcf && marcador !== 0xc4 && marcador !== 0xc8 && marcador !== 0xcc) {
        const alto = buf.readUInt16BE(offset + 3);
        const ancho = buf.readUInt16BE(offset + 5);
        return { ancho, alto, ext: 'jpeg' };
      }
      offset += longitud;
    }
  }
  return { ancho: 1200, alto: 800, ext: path.extname(ruta).replace('.', '').toLowerCase() || 'jpeg' };
}

// Constructores de bloques XML con el formato institucional de la Hermandad
const pOrg = (texto) =>
  `<w:p><w:pPr><w:spacing w:after="40" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:color w:val="85652A"/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pMeta = (texto) =>
  `<w:p><w:pPr><w:spacing w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:color w:val="665E57"/><w:sz w:val="14"/><w:szCs w:val="14"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pTitulo = (texto) =>
  `<w:p><w:pPr><w:keepNext/><w:pBdr><w:top w:val="single" w:sz="6" w:space="10" w:color="C5A059"/></w:pBdr>` +
  `<w:spacing w:before="40" w:after="90" w:line="290" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:rPr><w:b/><w:color w:val="8B0000"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pSubtitulo = (texto) =>
  `<w:p><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="10" w:color="8B0000"/></w:pBdr>` +
  `<w:spacing w:after="220" w:line="276" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:rPr><w:i/><w:color w:val="665E57"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pEpigrafe = (texto) =>
  `<w:p><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="E2DACD"/></w:pBdr>` +
  `<w:spacing w:before="200" w:after="100" w:line="240" w:lineRule="auto"/></w:pPr>` +
  `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:color w:val="85652A"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pSubepigrafe = (texto) =>
  `<w:p><w:pPr><w:keepNext/><w:spacing w:before="140" w:after="60" w:line="260" w:lineRule="auto"/></w:pPr>` +
  `<w:r><w:rPr><w:b/><w:color w:val="8B0000"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pParrafo = (texto) =>
  `<w:p><w:pPr><w:spacing w:after="130" w:line="300" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr>` +
  `${renderizarRuns(texto)}</w:p>`;

const pVinyeta = (texto) =>
  `<w:p><w:pPr><w:spacing w:after="90" w:line="288" w:lineRule="auto"/><w:ind w:left="340" w:hanging="200"/><w:jc w:val="both"/></w:pPr>` +
  `<w:r><w:rPr><w:b/><w:color w:val="85652A"/></w:rPr><w:t xml:space="preserve">◆  </w:t></w:r>` +
  `${renderizarRuns(texto)}</w:p>`;

const pNumerada = (num, texto) =>
  `<w:p><w:pPr><w:spacing w:after="95" w:line="288" w:lineRule="auto"/><w:ind w:left="360" w:hanging="240"/><w:jc w:val="both"/></w:pPr>` +
  `<w:r><w:rPr><w:b/><w:color w:val="8B0000"/></w:rPr><w:t xml:space="preserve">${esc(num)}. </w:t></w:r>` +
  `${renderizarRuns(texto)}</w:p>`;

const pRecuadro = (titulo, texto) =>
  `<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblBorders>` +
  `<w:top w:val="single" w:sz="4" w:space="0" w:color="E2DACD"/>` +
  `<w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2DACD"/>` +
  `<w:left w:val="single" w:sz="18" w:space="0" w:color="8B0000"/>` +
  `<w:right w:val="single" w:sz="4" w:space="0" w:color="E2DACD"/>` +
  `</w:tblBorders><w:tblCellMar><w:top w:w="110" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:left w:w="180" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
  `<w:tblGrid><w:gridCol w:w="9638"/></w:tblGrid>` +
  `<w:tr><w:tc><w:tcPr><w:tcW w:w="9638" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="FAF8F5"/></w:tcPr>` +
  (titulo
    ? `<w:p><w:pPr><w:spacing w:after="50" w:line="250" w:lineRule="auto"/></w:pPr>` +
      `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:color w:val="85652A"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr><w:t>${esc(titulo)}</w:t></w:r></w:p>`
    : '') +
  `<w:p><w:pPr><w:spacing w:after="0" w:line="285" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr>${renderizarRuns(texto)}</w:p>` +
  `</w:tc></w:tr></w:tbl>` +
  `<w:p><w:pPr><w:spacing w:before="0" w:after="100" w:line="120" w:lineRule="auto"/></w:pPr></w:p>`;

const pTabla = (cabeceras, filas, anchosOpcionales) => {
  const nCols = cabeceras.length;
  const totalW = 9638;
  let anchos = anchosOpcionales;
  if (!Array.isArray(anchos) || anchos.length !== nCols) {
    const base = Math.floor(totalW / nCols);
    anchos = cabeceras.map((_, i) => (i === nCols - 1 ? totalW - base * (nCols - 1) : base));
  }
  const grid = anchos.map((w) => `<w:gridCol w:w="${w}"/>`).join('');

  const celdasCabecera = cabeceras
    .map(
      (h, i) =>
        `<w:tc><w:tcPr><w:tcW w:w="${anchos[i]}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="8B0000"/><w:vAlign w:val="center"/></w:tcPr>` +
        `<w:p><w:pPr><w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/></w:pPr>` +
        `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr>` +
        `<w:t>${esc(h)}</w:t></w:r></w:p></w:tc>`
    )
    .join('');

  const filasCuerpo = filas
    .map((fila, rIdx) => {
      const relleno = rIdx % 2 === 1 ? 'FAF8F5' : 'FFFFFF';
      const celdas = fila
        .map(
          (celda, cIdx) =>
            `<w:tc><w:tcPr><w:tcW w:w="${anchos[cIdx]}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${relleno}"/><w:vAlign w:val="top"/></w:tcPr>` +
            `<w:p><w:pPr><w:spacing w:before="20" w:after="20" w:line="264" w:lineRule="auto"/></w:pPr>` +
            `${renderizarRuns(celda, '<w:rPr><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>')}</w:p></w:tc>`
        )
        .join('');
      return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${celdas}</w:tr>`;
    })
    .join('');

  return (
    `<w:tbl><w:tblPr><w:tblW w:w="${totalW}" w:type="dxa"/><w:tblBorders>` +
    `<w:top w:val="single" w:sz="6" w:space="0" w:color="8B0000"/>` +
    `<w:bottom w:val="single" w:sz="6" w:space="0" w:color="8B0000"/>` +
    `<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2DACD"/>` +
    `<w:left w:val="none"/><w:right w:val="none"/><w:insideV w:val="none"/>` +
    `</w:tblBorders><w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid>${grid}</w:tblGrid>` +
    `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>${celdasCabecera}</w:tr>` +
    `${filasCuerpo}</w:tbl>` +
    `<w:p><w:pPr><w:spacing w:before="0" w:after="100" w:line="120" w:lineRule="auto"/></w:pPr></w:p>`
  );
};

const pImagen = (rId, docPrId, nombre, cx, cy, pie) => {
  const dibujo =
    `<w:p><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="${pie ? '60' : '160'}"/><w:jc w:val="center"/></w:pPr>` +
    `<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">` +
    `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>` +
    `<wp:docPr id="${docPrId}" name="${esc(nombre)}"/>` +
    `<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
    `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="${esc(nombre)}"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
    `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;

  const pPie = pie
    ? `<w:p><w:pPr><w:spacing w:before="0" w:after="160" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
      `<w:r><w:rPr><w:i/><w:color w:val="665E57"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t>${esc(pie)}</w:t></w:r></w:p>`
    : '';

  return dibujo + pPie;
};

const pSaltoPagina = () => `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;

const pCita = (texto) =>
  `<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="6" w:space="12" w:color="C5A059"/></w:pBdr>` +
  `<w:spacing w:before="240" w:after="160" w:line="312" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:rPr><w:i/><w:color w:val="8B0000"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

const pFirma = (texto) =>
  `<w:p><w:pPr><w:spacing w:before="40" w:after="0" w:line="312" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:color w:val="665E57"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr>` +
  `<w:t>${esc(texto)}</w:t></w:r></w:p>`;

function empaquetarYValidar(dirTrabajo, rutaSalida) {
  fs.mkdirSync(path.dirname(rutaSalida), { recursive: true });
  const psScript = `
$ErrorActionPreference = 'Stop'
$srcDir = '${dirTrabajo.replace(/'/g, "''")}'
$outDocx = '${rutaSalida.replace(/'/g, "''")}'

$xmlFiles = Get-ChildItem -Path $srcDir -Recurse -File | Where-Object { $_.Extension -in '.xml', '.rels' }
foreach ($f in $xmlFiles) {
    $doc = New-Object System.Xml.XmlDocument
    $doc.Load($f.FullName)
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
if (Test-Path $outDocx) { Remove-Item $outDocx -Force }

$zip = [System.IO.Compression.ZipFile]::Open($outDocx, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $allFiles = Get-ChildItem -Path $srcDir -Recurse -File
    foreach ($file in $allFiles) {
        $rel = $file.FullName.Substring($srcDir.Length + 1).Replace('\\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally {
    $zip.Dispose()
}
Write-Output ("OK|{0}|{1}" -f $xmlFiles.Count, (Get-Item $outDocx).Length)
`;
  const psPath = path.join(dirTrabajo, '..', 'empaquetar_temp.ps1');
  fs.writeFileSync(psPath, psScript, 'utf8');
  const out = execFileSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', psPath], { encoding: 'utf8' }).trim();
  fs.unlinkSync(psPath);
  return out;
}

function main() {
  const { entrada, salida } = parseArgs(process.argv);
  const rutaEntrada = path.resolve(entrada);
  const rutaSalida = path.resolve(salida);
  const datos = JSON.parse(fs.readFileSync(rutaEntrada, 'utf8'));

  const dirBaseTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sagrada-cena-word-'));
  const dirTrabajo = path.join(dirBaseTmp, 'docx');

  try {
    copiarDirectorio(PLANTILLA_DIR, dirTrabajo);

    const refDocXml = fs.readFileSync(path.join(PLANTILLA_DIR, 'word', 'document.xml'), 'utf8');
    const inicioDoc = refDocXml.slice(0, refDocXml.indexOf('<w:body>') + '<w:body>'.length);
    const pEscudo = refDocXml.match(/<w:p\b[\s\S]*?<\/w:p>/)[0];
    const sectPr = refDocXml.match(/<w:sectPr[\s\S]*?<\/w:sectPr>/)[0];

    const partes = [];
    if (datos.mostrarEscudo !== false) {
      partes.push(pEscudo);
    }
    partes.push(pOrg(datos.organizacion || ORGANIZACION_DEFECTO));
    if (datos.antetitulo) {
      partes.push(pMeta(datos.antetitulo));
    }
    partes.push(pTitulo(datos.titulo || 'DOCUMENTO INSTITUCIONAL'));
    if (datos.subtitulo) {
      partes.push(pSubtitulo(datos.subtitulo));
    }

    // Gestión de imágenes adicionales
    const relsPath = path.join(dirTrabajo, 'word', '_rels', 'document.xml.rels');
    let relsXml = fs.readFileSync(relsPath, 'utf8');
    let nextImgIdx = 2;
    let nextRelNum = 30;
    let nextDocPrId = 10;

    for (const bloque of datos.bloques || []) {
      switch (bloque.tipo) {
        case 'epigrafe':
          partes.push(pEpigrafe(bloque.texto));
          break;
        case 'subepigrafe':
          partes.push(pSubepigrafe(bloque.texto));
          break;
        case 'parrafo':
          partes.push(pParrafo(bloque.texto));
          break;
        case 'lista':
          for (const item of bloque.elementos || []) {
            partes.push(pVinyeta(item));
          }
          break;
        case 'numerada':
          (bloque.elementos || []).forEach((item, idx) => {
            partes.push(pNumerada(idx + 1, item));
          });
          break;
        case 'recuadro':
          partes.push(pRecuadro(bloque.titulo || '', bloque.texto || ''));
          break;
        case 'tabla':
          partes.push(pTabla(bloque.cabeceras || [], bloque.filas || [], bloque.anchos));
          break;
        case 'imagen': {
          const rutaImg = path.resolve(path.dirname(rutaEntrada), bloque.ruta);
          if (!fs.existsSync(rutaImg)) {
            throw new Error(`Imagen no encontrada: ${rutaImg}`);
          }
          const dims = leerDimensionesImagen(rutaImg);
          const ext = dims.ext === 'png' ? 'png' : 'jpeg';
          const nombreMedia = `image${nextImgIdx++}.${ext}`;
          fs.copyFileSync(rutaImg, path.join(dirTrabajo, 'word', 'media', nombreMedia));
          const rId = `rId${nextRelNum++}`;
          relsXml = relsXml.replace(
            '</Relationships>',
            `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${nombreMedia}"/></Relationships>`
          );
          const maxAnchoEmu = Math.round((bloque.anchoCm || 14.5) * 360000);
          const maxAltoEmu = Math.round((bloque.altoMaxCm || 17) * 360000);
          let cx = maxAnchoEmu;
          let cy = Math.round((cx * dims.alto) / dims.ancho);
          if (cy > maxAltoEmu) {
            cy = maxAltoEmu;
            cx = Math.round((cy * dims.ancho) / dims.alto);
          }
          partes.push(pImagen(rId, nextDocPrId++, bloque.alt || nombreMedia, cx, cy, bloque.pie || ''));
          break;
        }
        case 'salto_pagina':
          partes.push(pSaltoPagina());
          break;
        default:
          throw new Error(`Tipo de bloque no reconocido: ${bloque.tipo}`);
      }
    }

    if (datos.citaFinal) {
      partes.push(pCita(datos.citaFinal));
    }
    if (datos.firma) {
      partes.push(pFirma(datos.firma));
    }

    fs.writeFileSync(relsPath, relsXml, 'utf8');
    fs.writeFileSync(path.join(dirTrabajo, 'word', 'document.xml'), `${inicioDoc}${partes.join('')}${sectPr}</w:body></w:document>`, 'utf8');

    // Cabecera páginas 2+
    const cabeceraTexto = datos.cabecera || `HERMANDAD DE LA SAGRADA CENA · ${(datos.titulo || 'DOCUMENTO').slice(0, 48).toUpperCase()}`;
    const headerPath = path.join(dirTrabajo, 'word', 'header1.xml');
    let headerXml = fs.readFileSync(headerPath, 'utf8');
    headerXml = headerXml.replace(/<w:t>[^<]*<\/w:t>/, `<w:t>${esc(cabeceraTexto)}</w:t>`);
    fs.writeFileSync(headerPath, headerXml, 'utf8');

    // Metadatos core.xml
    const corePath = path.join(dirTrabajo, 'docProps', 'core.xml');
    if (fs.existsSync(corePath)) {
      let coreXml = fs.readFileSync(corePath, 'utf8');
      if (coreXml.includes('<dc:title>')) {
        coreXml = coreXml.replace(/<dc:title>[\s\S]*?<\/dc:title>/, `<dc:title>${esc(datos.titulo || 'Documento')}</dc:title>`);
      } else {
        coreXml = coreXml.replace('</cp:coreProperties>', `<dc:title>${esc(datos.titulo || 'Documento')}</dc:title></cp:coreProperties>`);
      }
      fs.writeFileSync(corePath, coreXml, 'utf8');
    }

    const res = empaquetarYValidar(dirTrabajo, rutaSalida);
    const [, nXml, bytes] = res.split('|');
    console.log(`Documento generado correctamente: ${rutaSalida} (${bytes} bytes, ${nXml} XML validados)`);
  } finally {
    fs.rmSync(dirBaseTmp, { recursive: true, force: true });
  }
}

main();
