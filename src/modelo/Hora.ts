import { ErrorDeDominio } from './ErrorDeDominio.js';

/**
 * Objeto de valor que representa una hora del día con precisión de minutos.
 * Es inmutable: cada operación devuelve una nueva instancia.
 */
export class Hora {
  private static readonly MINUTOS_DIA = 1440;
  private readonly minutos: number;

  private constructor(minutos: number) {
    const m = minutos % Hora.MINUTOS_DIA;
    this.minutos = (m + Hora.MINUTOS_DIA) % Hora.MINUTOS_DIA;
  }

  /** Crea una hora a partir de un texto "HH:MM" en formato de 24 horas. */
  static desdeTexto(hhmm: string): Hora {
    if (typeof hhmm !== 'string' || !/^\d{1,2}:\d{2}$/.test(hhmm)) {
      throw new ErrorDeDominio('Hora inválida: ' + hhmm);
    }
    const [h, m] = hhmm.split(':').map(Number);
    if (h > 23 || m > 59) throw new ErrorDeDominio('Hora inválida: ' + hhmm);
    return new Hora(h * 60 + m);
  }

  /** Crea una hora a partir de los minutos transcurridos desde la medianoche. */
  static desdeMinutos(minutos: number): Hora {
    return new Hora(minutos);
  }

  static esValida(hhmm: string): boolean {
    try { Hora.desdeTexto(hhmm); return true; } catch { return false; }
  }

  get totalMinutos(): number { return this.minutos; }

  /** Devuelve una nueva hora restando minutos (cruza la medianoche si hace falta). */
  menos(minutos: number): Hora { return new Hora(this.minutos - minutos); }

  /** Diferencia en minutos entre esta hora y otra (this - otra). */
  diferenciaCon(otra: Hora): number { return this.minutos - otra.minutos; }

  /** Formato de 24 horas: "21:35". */
  aTexto(): string {
    const h = Math.floor(this.minutos / 60);
    const m = this.minutos % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  /** Formato de 12 horas para mostrar al usuario: "9:35 p. m." */
  formato12(): string {
    const h24 = Math.floor(this.minutos / 60);
    const m = this.minutos % 60;
    const sufijo = h24 >= 12 ? 'p. m.' : 'a. m.';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return h12 + ':' + String(m).padStart(2, '0') + ' ' + sufijo;
  }

  toString(): string { return this.aTexto(); }
}
