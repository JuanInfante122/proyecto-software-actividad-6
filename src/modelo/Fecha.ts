/** Utilidades de fecha en formato ISO local ("AAAA-MM-DD"). */
export class Fecha {
  private constructor() { /* clase de utilidades estáticas */ }

  /** Fecha de hoy desplazada un número de días, en formato "AAAA-MM-DD". */
  static hoyISO(desplazamientoDias = 0): string {
    const d = new Date();
    d.setDate(d.getDate() + desplazamientoDias);
    return Fecha.aISO(d);
  }

  static aISO(d: Date): string {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  static esISO(texto: unknown): texto is string {
    return typeof texto === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(new Date(texto).getTime());
  }

  /** Días completos transcurridos entre dos fechas ISO. */
  static diasEntre(desdeISO: string, hastaISO: string): number {
    return Math.floor((new Date(hastaISO).getTime() - new Date(desdeISO).getTime()) / 86400000);
  }

  /** Semana ISO "AAAA-Wnn"; sirve para la regla de una calificación por semana. */
  static semanaISO(fechaISO: string): string {
    const d = new Date(fechaISO);
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dia = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dia);
    const inicio = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    const semana = Math.ceil(((t.getTime() - inicio.getTime()) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + '-W' + String(semana).padStart(2, '0');
  }
}
