import { ErrorDeDominio } from './ErrorDeDominio.js';
import { Fecha } from './Fecha.js';

export type TipoAviso = 'cambio' | 'cancelacion';

export interface AvisoDatos {
  id: string; cursoId: string; tipo: TipoAviso; fecha: string;
  salonNuevo: string | null; mensaje: string; autor: string; creado: string;
}

/**
 * Novedad de una clase registrada por un docente (HU-09, HU-10).
 * Es abstracta: cada tipo de aviso sabe describirse y saber si la clase se dicta.
 */
export abstract class Aviso {
  static readonly LONGITUD_MENSAJE = 140;

  protected constructor(
    public readonly id: string,
    public readonly cursoId: string,
    public readonly fecha: string,
    public readonly mensaje: string,
    public readonly autor: string,
    public readonly creado: string,
  ) {
    if (!Fecha.esISO(fecha)) throw new ErrorDeDominio('Fecha de aviso inválida.');
    if (mensaje.length > Aviso.LONGITUD_MENSAJE) throw new ErrorDeDominio('El mensaje supera los 140 caracteres.');
  }

  abstract get tipo(): TipoAviso;
  /** ¿La clase se dicta ese día? */
  abstract claseSeDicta(): boolean;
  /** Texto corto para la etiqueta de estado. */
  abstract get etiqueta(): string;

  esDelDia(fechaISO: string): boolean { return this.fecha === fechaISO; }

  aDatos(): AvisoDatos {
    return { id: this.id, cursoId: this.cursoId, tipo: this.tipo, fecha: this.fecha, salonNuevo: null, mensaje: this.mensaje, autor: this.autor, creado: this.creado };
  }

  /** Fábrica: crea el tipo de aviso que corresponde a los datos. */
  static desdeDatos(d: AvisoDatos): Aviso {
    if (d.tipo === 'cambio') {
      if (!d.salonNuevo) throw new ErrorDeDominio('El cambio de salón necesita el salón nuevo.');
      return new AvisoCambioSalon(d.id, d.cursoId, d.fecha, d.salonNuevo, d.mensaje, d.autor, d.creado);
    }
    if (d.tipo === 'cancelacion') return new AvisoCancelacion(d.id, d.cursoId, d.fecha, d.mensaje, d.autor, d.creado);
    throw new ErrorDeDominio('Tipo de aviso desconocido.');
  }
}

/** La clase se dicta en otro salón. */
export class AvisoCambioSalon extends Aviso {
  constructor(id: string, cursoId: string, fecha: string, public readonly salonNuevo: string, mensaje: string, autor: string, creado: string) {
    super(id, cursoId, fecha, mensaje, autor, creado);
  }
  get tipo(): TipoAviso { return 'cambio'; }
  get etiqueta(): string { return 'Cambio de salón'; }
  claseSeDicta(): boolean { return true; }
  override aDatos(): AvisoDatos { return { ...super.aDatos(), salonNuevo: this.salonNuevo }; }
}

/** La clase no se dicta ese día. */
export class AvisoCancelacion extends Aviso {
  constructor(id: string, cursoId: string, fecha: string, mensaje: string, autor: string, creado: string) {
    super(id, cursoId, fecha, mensaje, autor, creado);
  }
  get tipo(): TipoAviso { return 'cancelacion'; }
  get etiqueta(): string { return 'Clase cancelada'; }
  claseSeDicta(): boolean { return false; }
}
