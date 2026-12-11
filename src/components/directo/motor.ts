import type { EstadoRotulo, Rotulo } from './protocolo.ts';

export const ENTRADA_MS = 850;
export const SALIDA_MS = 650;
type Reloj = { poner: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>; quitar: (id: ReturnType<typeof setTimeout>) => void };

/** Secuencia única: termina la salida antes de presentar el último rótulo solicitado. */
export class MotorRotulos {
  estado: EstadoRotulo = { phase: 'oculto', item: null };
  private pendiente: { item: Rotulo; auto: number } | null = null;
  private temporizador?: ReturnType<typeof setTimeout>;
  constructor(private cambiar: (estado: EstadoRotulo) => void, private reloj: Reloj = {
    poner: (fn, ms) => setTimeout(fn, ms), quitar: id => clearTimeout(id),
  }) {}
  private cancelar() { if (this.temporizador !== undefined) this.reloj.quitar(this.temporizador); }
  private publicar(estado: EstadoRotulo) { this.estado = estado; this.cambiar(estado); }
  mostrar(item: Rotulo, auto: number) {
    this.pendiente = { item, auto };
    if (this.estado.phase === 'oculto') this.entrar();
    else if (this.estado.phase !== 'saliendo') this.salir();
  }
  ocultar() { this.pendiente = null; if (this.estado.phase !== 'oculto' && this.estado.phase !== 'saliendo') this.salir(); }
  private entrar() {
    const siguiente = this.pendiente;
    if (!siguiente) return;
    this.pendiente = null;
    this.publicar({ phase: 'entrando', item: siguiente.item });
    this.temporizador = this.reloj.poner(() => {
      this.publicar({ phase: 'visible', item: siguiente.item });
      if (siguiente.auto > 0) this.temporizador = this.reloj.poner(() => this.ocultar(), siguiente.auto * 1000);
    }, ENTRADA_MS);
  }
  private salir() {
    this.cancelar();
    this.publicar({ ...this.estado, phase: 'saliendo' });
    this.temporizador = this.reloj.poner(() => {
      this.publicar({ phase: 'oculto', item: null });
      this.entrar();
    }, SALIDA_MS);
  }
  destruir() { this.cancelar(); this.pendiente = null; }
}
