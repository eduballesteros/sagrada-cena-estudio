#!/usr/bin/env node
// Acompañante de Antigravity CLI (agy) para Claude Code, al estilo de codex-companion.
// Mantiene la conversación de agy entre encargos y guarda un registro de trabajos.
//
// Uso:
//   node .claude/agy/agy-companion.mjs task [--plan] [--resume-last | --conversation <id>] [--model <m>] "<encargo>" | @archivo.md
//   node .claude/agy/agy-companion.mjs status
//   node .claude/agy/agy-companion.mjs result [<trabajo>]
//
// Por defecto escribe archivos (--mode accept-edits). --plan solo analiza.
// agy en modo no interactivo deniega los comandos de terminal; por eso cada encargo
// lleva una regla que le pide usar solo sus herramientas de archivos. No se tocan permisos.

import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const raiz = process.cwd();
const dirTrabajos = join(tmpdir(), 'agy-companion', basename(raiz));
mkdirSync(dirTrabajos, { recursive: true });

const REGLA = [
  'REGLAS DE EJECUCIÓN (obligatorias):',
  '- No ejecutes comandos de terminal bajo ninguna circunstancia: en este modo se deniegan y la tarea se detiene.',
  '  Usa solo tus herramientas de lectura, búsqueda y escritura de archivos.',
  '- Si un paso necesitaría la terminal (build, tests, git, instalar), no lo hagas: indícalo en la entrega como «no verificado».',
  '- No hagas commit, push ni despliegues. Responde en castellano.',
  '',
].join('\n');

function trabajos() {
  return readdirSync(dirTrabajos)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(dirTrabajos, f), 'utf8')))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

function guardar(t) {
  writeFileSync(join(dirTrabajos, `${t.id}.json`), JSON.stringify(t, null, 2));
}

const [orden, ...args] = process.argv.slice(2);

if (orden === 'status') {
  const lista = trabajos();
  if (!lista.length) console.log('Sin trabajos de agy en este proyecto.');
  for (const t of lista) {
    console.log(`${t.id} | ${t.estado} | ${t.modo} | conversación ${t.conversacion ?? '—'} | ${t.duracion ?? '—'} s | ${t.resumen}`);
  }
  process.exit(0);
}

if (orden === 'result') {
  const lista = trabajos();
  const t = args[0] ? lista.find((x) => x.id === args[0]) : lista.at(-1);
  if (!t) { console.log('No hay ese trabajo.'); process.exit(1); }
  console.log(`# ${t.id} (${t.estado}) · conversación ${t.conversacion ?? '—'}\n`);
  console.log(t.respuesta ?? t.error ?? '(sin respuesta)');
  process.exit(0);
}

if (orden !== 'task') {
  console.log('Órdenes: task, status, result');
  process.exit(1);
}

let modo = 'accept-edits';
let conversacion = null;
let modelo = null;
const resto = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--plan') modo = 'plan';
  else if (a === '--write') modo = 'accept-edits';
  else if (a === '--resume-last') conversacion = trabajos().filter((t) => t.conversacion).at(-1)?.conversacion ?? null;
  else if (a === '--conversation') conversacion = args[++i];
  else if (a === '--model') modelo = args[++i];
  else resto.push(a);
}
let encargo = resto.join(' ');
if (encargo.startsWith('@')) encargo = readFileSync(resolve(encargo.slice(1)), 'utf8');
if (!encargo.trim()) { console.log('Falta el encargo.'); process.exit(1); }

const id = `agy-${Date.now().toString(36)}`;
const t = {
  id, estado: 'en curso', modo, conversacion, inicio: new Date().toISOString(),
  resumen: encargo.replace(/\s+/g, ' ').slice(0, 90),
};
guardar(t);

const cli = ['-p', REGLA + encargo, '--mode', modo, '--output-format', 'json', '--print-timeout', '0s'];
if (conversacion) cli.push('--conversation', conversacion);
if (modelo) cli.push('--model', modelo);

const r = spawnSync('agy', cli, { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: false });
const salida = (r.stdout ?? '').trim().split('\n').filter((l) => l.startsWith('{')).at(-1);
try {
  const j = JSON.parse(salida);
  Object.assign(t, {
    estado: j.status === 'SUCCESS' ? 'completado' : 'fallido',
    conversacion: j.conversation_id ?? conversacion,
    respuesta: j.response, duracion: Math.round(j.duration_seconds ?? 0),
  });
} catch {
  Object.assign(t, { estado: 'fallido', error: ((r.stdout ?? '') + (r.stderr ?? '')).trim().slice(-4000) });
}
guardar(t);
console.log(`[agy] ${t.id} · ${t.estado} · conversación ${t.conversacion ?? '—'}\n`);
console.log(t.respuesta ?? t.error ?? '');
if (existsSync(join(raiz, '.git'))) {
  const g = spawnSync('git', ['status', '--short'], { cwd: raiz, encoding: 'utf8' });
  console.log(`\n[agy] Estado del árbol de trabajo:\n${g.stdout}`);
}
process.exit(t.estado === 'completado' ? 0 : 1);
