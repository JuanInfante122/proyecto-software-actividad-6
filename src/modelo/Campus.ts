import { Hora } from './Hora.js';

export interface CursoDatos {
  id: string; nombre: string; bloque: string; piso: number; salon: string;
  inicio: string; fin: string; referencia: string;
}

/** Curso nocturno con su horario y salón habitual. */
export class Curso {
  readonly inicio: Hora;
  readonly fin: Hora;

  constructor(private readonly d: CursoDatos) {
    this.inicio = Hora.desdeTexto(d.inicio);
    this.fin = Hora.desdeTexto(d.fin);
  }

  get id(): string { return this.d.id; }
  get nombre(): string { return this.d.nombre; }
  get salon(): string { return this.d.salon; }
  aDatos(): CursoDatos { return { ...this.d }; }
}

export interface SalonDatos { id: string; bloque: string; piso: number; referencia: string }

/** Salón del campus con la referencia para llegar a él. */
export class Salon {
  constructor(
    public readonly id: string,
    public readonly bloque: string,
    public readonly piso: number,
    public readonly referencia: string,
  ) {}
  static desdeDatos(d: SalonDatos): Salon { return new Salon(d.id, d.bloque, d.piso, d.referencia); }
  descripcion(): string { return this.id + ', bloque ' + this.bloque + ', piso ' + this.piso; }
  aDatos(): SalonDatos { return { id: this.id, bloque: this.bloque, piso: this.piso, referencia: this.referencia }; }
}

export interface ParaderoDatos { id: string; nombre: string; referencia: string; iluminado: boolean }

/** Paradero de transporte público cercano al campus. */
export class Paradero {
  constructor(
    public readonly id: string,
    public readonly nombre: string,
    public readonly referencia: string,
    public readonly iluminado: boolean,
  ) {}
  static desdeDatos(d: ParaderoDatos): Paradero { return new Paradero(d.id, d.nombre, d.referencia, d.iluminado); }
  aDatos(): ParaderoDatos { return { id: this.id, nombre: this.nombre, referencia: this.referencia, iluminado: this.iluminado }; }
}
