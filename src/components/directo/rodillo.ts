import type { Creditos } from './protocolo';

/** Posición en píxeles de escena; actualizar la configuración conserva el recorrido. */
export class MotorRodillo {
  activo = false;
  x = 0;
  cfg: Creditos = { lines: [], sep: '·', speed: 80, loop: true };
  private anterior: number | null = null;
  constructor(private estado: (activo: boolean) => void) {}
  iniciar(cfg: Creditos, ancho: number) {
    this.cfg = cfg;
    this.x = ancho;
    this.anterior = null;
    this.activo = cfg.lines.some(linea => linea.trim());
    this.estado(this.activo);
  }
  actualizar(cfg: Creditos) {
    this.cfg = cfg;
    if (!cfg.lines.some(linea => linea.trim())) this.parar();
  }
  parar() {
    this.activo = false;
    this.anterior = null;
    this.estado(false);
  }
  avanzar(ahora: number, ancho: number, largo: number) {
    if (!this.activo) return this.x;
    if (this.anterior !== null) this.x -= Math.max(0, ahora - this.anterior) * this.cfg.speed / 1000;
    this.anterior = ahora;
    if (this.x <= -largo) {
      if (this.cfg.loop) this.x = ancho - ((-this.x - largo) % (ancho + largo));
      else this.parar();
    }
    return this.x;
  }
}
