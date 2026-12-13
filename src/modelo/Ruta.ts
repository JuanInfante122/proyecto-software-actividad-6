import { ErrorDeDominio } from './ErrorDeDominio.js';
import { Fecha } from './Fecha.js';
import { Hora } from './Hora.js';

export type Validacion = 'simulado' | 'pendiente' | 'validado';
export type NivelDato = 'validado' | 'referencial' | 'desactualizado';

export interface RutaDatos {
  id: string; zona: string; nombreZona: string; codigo: string; color: string;
  servicio: string; paraderoId: string; caminataMin: number; ultimoServicio: string;
  fuente: string; fechaActualizacion: string; validacion: Validacion; activa: boolean;
}

/** Datos que Bienestar puede editar en una ruta. */
export type CambiosRuta = Pick<RutaDatos, 'nombreZona' | 'codigo' | 'servicio' | 'paraderoId' | 'ultimoServicio' | 'caminataMin' | 'fuente'>;

export interface EstadoDato { nivel: NivelDato; dias: number; vencido: boolean }

/**
 * Ruta de regreso de una zona de la ciudad. Encapsula la regla principal del
 * producto: la hora límite de salida (CA2 / HU-02).
 */
export class Ruta {
  static readonly MARGEN_MINUTOS = 5;
  static readonly DIAS_DATO_VIGENTE = 30;
  static readonly COLORES = ['#E8833A', '#3DA35D', '#D6455D', '#8E6BD8', '#2BA3C4', '#C9A227', '#D46FB0'];
  private static readonly COLOR_VALIDO = /^#[0-9a-fA-F]{6}$/;

  private d: RutaDatos;

  constructor(datos: RutaDatos) {
    Ruta.validar(datos);
    this.d = { ...datos };
  }

  get id(): string { return this.d.id; }
  get zona(): string { return this.d.zona; }
  get nombreZona(): string { return this.d.nombreZona; }
  get codigo(): string { return this.d.codigo; }
  get servicio(): string { return this.d.servicio; }
  get paraderoId(): string { return this.d.paraderoId; }
  get caminataMin(): number { return this.d.caminataMin; }
  get ultimoServicio(): Hora { return Hora.desdeTexto(this.d.ultimoServicio); }
  get fuente(): string { return this.d.fuente; }
  get fechaActualizacion(): string { return this.d.fechaActualizacion; }
  get validacion(): Validacion { return this.d.validacion; }
  get activa(): boolean { return this.d.activa; }
  /** Color del distintivo de la ruta; solo se aceptan colores hexadecimales. */
  get color(): string { return this.d.color; }
  get etiqueta(): string { return this.d.codigo || this.d.nombreZona.slice(0, 3).toUpperCase(); }

  /** Hora límite de salida = último servicio - caminata - margen. */
  horaLimite(margen = Ruta.MARGEN_MINUTOS): Hora {
    return this.ultimoServicio.menos(this.d.caminataMin + margen);
  }

  /** Estado del horario según su validación y la fecha de la última revisión. */
  estadoDato(hoyISO: string = Fecha.hoyISO()): EstadoDato {
    const dias = Fecha.diasEntre(this.d.fechaActualizacion, hoyISO);
    const vencido = dias > Ruta.DIAS_DATO_VIGENTE;
    let nivel: NivelDato;
    if (this.d.validacion === 'validado' && !vencido) nivel = 'validado';
    else if (vencido) nivel = 'desactualizado';
    else nivel = 'referencial';
    return { nivel, dias, vencido };
  }

  /** Bienestar confirma el horario con la fecha de hoy. */
  validarHorario(hoyISO: string): void {
    this.d.validacion = 'validado';
    this.d.fechaActualizacion = hoyISO;
  }

  alternarActiva(): void { this.d.activa = !this.d.activa; }

  /** Actualiza la ruta; queda pendiente de validación con la fecha de hoy. */
  actualizar(cambios: CambiosRuta, hoyISO: string): void {
    const nueva = { ...this.d, ...cambios, zona: Ruta.claveZona(cambios.nombreZona), fechaActualizacion: hoyISO, validacion: 'pendiente' as Validacion };
    Ruta.validar(nueva);
    this.d = nueva;
  }

  aDatos(): RutaDatos { return { ...this.d }; }

  /** Convierte el nombre de una zona en una clave sin tildes ni espacios. */
  static claveZona(nombre: string): string {
    return nombre.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');
  }

  private static validar(d: RutaDatos): void {
    if (!d.nombreZona || !d.nombreZona.trim()) throw new ErrorDeDominio('La ruta necesita el nombre de la zona.');
    if (!Ruta.COLOR_VALIDO.test(d.color)) throw new ErrorDeDominio('Color de ruta inválido: ' + d.color);
    if (!Number.isInteger(d.caminataMin) || d.caminataMin < 0 || d.caminataMin > 60) {
      throw new ErrorDeDominio('La caminata debe ser un número entero de minutos entre 0 y 60.');
    }
    if (!Hora.esValida(d.ultimoServicio)) throw new ErrorDeDominio('Hora del último servicio inválida.');
    if (!Fecha.esISO(d.fechaActualizacion)) throw new ErrorDeDominio('Fecha de actualización inválida.');
    if (!['simulado', 'pendiente', 'validado'].includes(d.validacion)) throw new ErrorDeDominio('Estado de validación inválido.');
  }
}
