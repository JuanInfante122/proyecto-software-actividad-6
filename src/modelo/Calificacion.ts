import { ErrorDeDominio } from './ErrorDeDominio.js';
import { Fecha } from './Fecha.js';

export interface CalificacionDatos {
  paraderoId: string; correo: string; puntaje: number; comentario: string; fecha: string;
}

/** Calificación de 1 a 5 de la seguridad de un paradero (HU-11, HU-12). */
export class Calificacion {
  static readonly LONGITUD_COMENTARIO = 120;

  constructor(
    public readonly paraderoId: string,
    public readonly correo: string,
    public readonly puntaje: number,
    public readonly comentario: string,
    public readonly fecha: string,
  ) {
    if (!Calificacion.puntajeValido(puntaje)) throw new ErrorDeDominio('El puntaje debe ser un entero de 1 a 5.');
    if (comentario.length > Calificacion.LONGITUD_COMENTARIO) throw new ErrorDeDominio('El comentario supera los 120 caracteres.');
    if (!Fecha.esISO(fecha)) throw new ErrorDeDominio('Fecha de calificación inválida.');
  }

  static puntajeValido(p: unknown): p is number {
    return Number.isInteger(p) && (p as number) >= 1 && (p as number) <= 5;
  }

  static desdeDatos(d: CalificacionDatos): Calificacion {
    return new Calificacion(d.paraderoId, d.correo, d.puntaje, d.comentario ?? '', d.fecha);
  }

  /** Promedio con un decimal, o null si no hay calificaciones. */
  static promedio(lista: readonly Calificacion[]): number | null {
    if (lista.length === 0) return null;
    const suma = lista.reduce((s, c) => s + c.puntaje, 0);
    return Math.round((suma / lista.length) * 10) / 10;
  }

  /** Regla R8: una calificación por paradero, por usuario y por semana. */
  static puedeCalificar(lista: readonly Calificacion[], paraderoId: string, correo: string, fechaISO: string): boolean {
    const semana = Fecha.semanaISO(fechaISO);
    return !lista.some((c) => c.paraderoId === paraderoId && c.correo === correo && Fecha.semanaISO(c.fecha) === semana);
  }

  aDatos(): CalificacionDatos {
    return { paraderoId: this.paraderoId, correo: this.correo, puntaje: this.puntaje, comentario: this.comentario, fecha: this.fecha };
  }
}
