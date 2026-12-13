import { Calificacion } from '../modelo/Calificacion.js';
import type { Paradero } from '../modelo/Campus.js';
import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Fecha } from '../modelo/Fecha.js';
import type { Usuario } from '../modelo/Usuario.js';
import type { Repositorio } from '../datos/Repositorio.js';

export interface ResumenParadero {
  paradero: Paradero;
  promedio: number | null;
  total: number;
  comentarios: string[];
  requiereAtencion: boolean;
}

/** Calificación de la seguridad de paraderos (HU-11, HU-12) y reporte para Bienestar. */
export class ServicioParaderos {
  static readonly UMBRAL_ATENCION = 3;

  constructor(private readonly repo: Repositorio) {}

  calificacionesDe(paraderoId: string): Calificacion[] {
    return this.repo.calificaciones.filter((c) => c.paraderoId === paraderoId);
  }

  resumen(p: Paradero): ResumenParadero {
    const cals = this.calificacionesDe(p.id);
    const promedio = Calificacion.promedio(cals);
    return {
      paradero: p, promedio, total: cals.length,
      comentarios: cals.filter((c) => c.comentario).map((c) => c.comentario),
      requiereAtencion: promedio !== null && promedio < ServicioParaderos.UMBRAL_ATENCION,
    };
  }

  /** Paraderos de menor a mayor promedio; los que no tienen calificaciones van al final. */
  ranking(): ResumenParadero[] {
    const clave = (r: ResumenParadero): number => r.promedio ?? 6;
    return this.repo.paraderos.map((p) => this.resumen(p)).sort((a, b) => clave(a) - clave(b));
  }

  puedeCalificar(u: Usuario, paraderoId: string, hoy: string = Fecha.hoyISO()): boolean {
    return Calificacion.puedeCalificar(this.repo.calificaciones, paraderoId, u.correo, hoy);
  }

  calificar(u: Usuario, paraderoId: string, puntaje: number, comentario: string, hoy: string = Fecha.hoyISO()): Calificacion {
    if (!this.repo.paradero(paraderoId)) throw new ErrorDeDominio('El paradero no existe.');
    if (!Calificacion.puntajeValido(puntaje)) throw new ErrorDeDominio('Elige de 1 a 5 estrellas antes de enviar.');
    if (!this.puedeCalificar(u, paraderoId, hoy)) throw new ErrorDeDominio('Ya calificaste este paradero esta semana.');
    const c = new Calificacion(paraderoId, u.correo, puntaje, comentario.trim().slice(0, Calificacion.LONGITUD_COMENTARIO), hoy);
    this.repo.agregarCalificacion(c);
    return c;
  }
}
