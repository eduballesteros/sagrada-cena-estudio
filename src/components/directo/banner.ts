import type { Banners, EstadoBanner, MensajeBanner } from './protocolo';

/** Reloj monotónico inyectado desde requestAnimationFrame; sin temporizadores pendientes. */
export class MotorBanners {
  cfg: Banners = { messages: [], loop: true, position: 'inferior' };
  estado: EstadoBanner = { active: false, paused: false, index: 0, item: null };
  private transcurrido = 0;
  private ultimo: number | null = null;
  constructor(private emitir: (estado: EstadoBanner) => void) {}
  private publicar() { this.emitir({ ...this.estado }); }
  private duracion(item: MensajeBanner) { return (item.duration ?? 4 + .06 * ((item.title?.length ?? 0) + item.text.length)) * 1000; }
  iniciar(cfg: Banners) {
    this.cfg = cfg; this.transcurrido = 0; this.ultimo = null;
    this.estado = { active: !!cfg.messages.length, paused: false, index: 0, item: cfg.messages[0] ?? null }; this.publicar();
  }
  actualizar(cfg: Banners) {
    this.cfg = cfg;
    if (!cfg.messages.length) { this.parar(); return; }
    if (!this.estado.active) return;
    this.estado.index = Math.min(this.estado.index, cfg.messages.length - 1);
    this.estado.item = cfg.messages[this.estado.index];
    this.transcurrido = Math.min(this.transcurrido, this.duracion(this.estado.item)); this.publicar();
  }
  mover(paso: number) {
    if (!this.estado.active) return;
    const indice = this.estado.index + paso;
    if (indice >= this.cfg.messages.length && !this.cfg.loop) { this.parar(); return; }
    this.estado.index = this.cfg.loop ? (indice + this.cfg.messages.length) % this.cfg.messages.length : Math.max(0, indice);
    this.estado.item = this.cfg.messages[this.estado.index]; this.transcurrido = 0; this.ultimo = null; this.publicar();
  }
  pausar() { if (this.estado.active) { this.estado.paused = !this.estado.paused; this.ultimo = null; this.publicar(); } }
  parar() { this.estado = { active: false, paused: false, index: 0, item: null }; this.transcurrido = 0; this.ultimo = null; this.publicar(); }
  avanzar(ahora: number): number {
    if (!this.estado.active || this.estado.paused || !this.estado.item) return this.restante;
    this.transcurrido += this.ultimo === null ? 0 : Math.max(0, ahora - this.ultimo); this.ultimo = ahora;
    // Conserva el tiempo sobrante incluso al volver de una pestaña suspendida.
    const ciclo = this.cfg.messages.reduce((total, item) => total + this.duracion(item), 0);
    if (this.cfg.loop && this.transcurrido >= ciclo) this.transcurrido %= ciclo;
    while (this.estado.item && this.transcurrido >= this.duracion(this.estado.item)) {
      const exceso = this.transcurrido - this.duracion(this.estado.item);
      this.mover(1); this.transcurrido = this.estado.active ? exceso : 0; this.ultimo = ahora;
    }
    return this.restante;
  }
  get restante() { return this.estado.item ? Math.max(0, 1 - this.transcurrido / this.duracion(this.estado.item)) : 0; }
}
