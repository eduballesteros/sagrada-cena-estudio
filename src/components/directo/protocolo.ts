import type { NivelVelo } from '../social-studio/velos';

export const CANAL = 'lacena-overlay';
export const CLAVE_ESTILO = 'sagrada-cena-directo-estilo-v1';
export const ESCUDO = '/images/institucional/escudo.webp';
export type Rotulo = { title: string; sub: string };
export type MensajeBanner = { title?: string; text: string; duration?: number };
export type Banners = { messages: MensajeBanner[]; loop: boolean; position: 'inferior' | 'derecha' | 'espera' };
export type EstadoBanner = { active: boolean; paused: boolean; index: number; item: MensajeBanner | null };
export function duracionBanner(item: MensajeBanner): number { return item.duration ?? 4 + .06 * ((item.title?.length ?? 0) + item.text.length); }
/** text se conserva para clientes anteriores; la firma institucional es fija. */
export type Mosca = { on: boolean; text?: string; showSevilla?: boolean; color?: 'crema' | 'burdeos' };
export type Creditos = { lines: string[]; sep: '. ' | '·' | '✦' | '|'; speed: number; loop: boolean };
export const FONDOS = ['burgundy-band', 'burgundy-deep', 'burgundy-darker'] as const;
export const TINTAS = ['on-dark', 'white', 'gold-light'] as const;
export const ACENTOS = ['gold', 'gold-light'] as const;
export type Estilo = {
  nivelVelo?: NivelVelo;
  ticker: 'banda' | 'sencillo'; position: 'izquierda' | 'centro' | 'derecha';
  margin: number; height: number; scale: number; opacity: number; crest: boolean; tickerSize: number;
  background: typeof FONDOS[number]; ink: typeof TINTAS[number]; accent: typeof ACENTOS[number];
};
export const ESTILO_INICIAL: Estilo = {
  ticker: 'banda', position: 'izquierda', margin: 80, height: 96, scale: 1,
  nivelVelo: 'medio', opacity: 1, crest: false, tickerSize: 36,
  background: 'burgundy-deep', ink: 'on-dark', accent: 'gold',
};
export type EstadoRotulo = { phase: 'oculto' | 'entrando' | 'visible' | 'saliendo'; item: Rotulo | null };
export type Orden =
  | { type: 'bn:start' | 'bn:update'; cfg: Banners }
  | { type: 'bn:next' | 'bn:prev' | 'bn:pause' | 'bn:stop' }
  | { type: 'lt:show'; item: Rotulo; auto: number }
  | { type: 'lt:hide' }
  | { type: 'tk:start' | 'tk:update'; cfg: Creditos }
  | { type: 'tk:stop' }
  | { type: 'bug'; bug: Mosca }
  | { type: 'style'; style: Estilo }
  | { type: 'hideAll' }
  | { type: 'ping' };
export type Respuesta =
  | { type: 'pong' | 'hello' }
  | { type: 'status'; lt: EstadoRotulo; tk: boolean; bug: Mosca; bn?: EstadoBanner };
export type Mensaje = Orden | Respuesta;

function objeto(v: unknown): v is Record<string, unknown> { return typeof v === 'object' && v !== null && !Array.isArray(v); }
function texto(v: unknown, max: number): v is string { return typeof v === 'string' && v.length <= max; }
function numero(v: unknown, min: number, max: number): v is number { return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max; }
function rotulo(v: unknown): v is Rotulo { return objeto(v) && texto(v.title, 80) && !!v.title.trim() && texto(v.sub, 120); }
function mosca(v: unknown): v is Mosca {
  return objeto(v) && typeof v.on === 'boolean' && (v.text === undefined || texto(v.text, 40))
    && (v.showSevilla === undefined || typeof v.showSevilla === 'boolean')
    && (v.color === undefined || v.color === 'crema' || v.color === 'burdeos');
}
export function esEstilo(v: unknown): v is Estilo {
  return objeto(v) && (v.nivelVelo === undefined || ['sutil', 'medio', 'marcado'].includes(v.nivelVelo as string))
    && (v.ticker === 'banda' || v.ticker === 'sencillo')
    && typeof v.position === 'string' && ['izquierda', 'centro', 'derecha'].includes(v.position)
    && numero(v.margin, 24, 200) && numero(v.height, 40, 300) && numero(v.scale, .5, 1.5)
    && numero(v.opacity, .3, 1) && typeof v.crest === 'boolean' && numero(v.tickerSize, 20, 72)
    && FONDOS.some(x => x === v.background) && TINTAS.some(x => x === v.ink) && ACENTOS.some(x => x === v.accent);
}
function creditos(v: unknown): v is Creditos {
  return objeto(v) && Array.isArray(v.lines) && v.lines.length <= 200 && v.lines.every(x => texto(x, 500))
    && typeof v.sep === 'string' && ['. ', '·', '✦', '|'].includes(v.sep) && numero(v.speed, 10, 500) && typeof v.loop === 'boolean';
}
function mensajeBanner(v: unknown): v is MensajeBanner {
  return objeto(v) && (v.title === undefined || texto(v.title, 120)) && texto(v.text, 1200) && !!v.text.trim()
    && (v.duration === undefined || numero(v.duration, 1, 3600));
}
export function esBanners(v: unknown): v is Banners {
  return objeto(v) && Array.isArray(v.messages) && v.messages.length <= 100 && v.messages.every(mensajeBanner)
    && typeof v.loop === 'boolean' && ['inferior', 'derecha', 'espera'].some(p => p === v.position);
}
function estadoBanner(v: unknown): v is EstadoBanner {
  return objeto(v) && typeof v.active === 'boolean' && typeof v.paused === 'boolean' && numero(v.index, 0, 99) && Number.isInteger(v.index)
    && (v.active ? mensajeBanner(v.item) : v.item === null && !v.paused);
}
export function esMensaje(v: unknown): v is Mensaje {
  if (!objeto(v)) return false;
  switch (v.type) {
    case 'bn:start': case 'bn:update': return esBanners(v.cfg);
    case 'bn:next': case 'bn:prev': case 'bn:pause': case 'bn:stop': return true;
    case 'lt:show': return rotulo(v.item) && numero(v.auto, 0, 3600);
    case 'bug': return mosca(v.bug);
    case 'style': return esEstilo(v.style);
    case 'tk:start': case 'tk:update': return creditos(v.cfg);
    case 'status': return objeto(v.lt) && typeof v.lt.phase === 'string' && ['oculto', 'entrando', 'visible', 'saliendo'].includes(v.lt.phase)
      && (v.lt.phase === 'oculto' ? v.lt.item === null : rotulo(v.lt.item)) && typeof v.tk === 'boolean' && mosca(v.bug) && (v.bn === undefined || estadoBanner(v.bn));
    case 'lt:hide': case 'tk:stop': case 'hideAll': case 'ping': case 'pong': case 'hello': return true;
    default: return false;
  }
}

export function focoEditable(target: EventTarget | null): boolean {
  return target instanceof Element && !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]');
}
