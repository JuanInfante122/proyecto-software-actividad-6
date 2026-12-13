import { ErrorDeDominio } from './ErrorDeDominio.js';
import { Hora } from './Hora.js';

export type EstadoGrupo = 'activo' | 'cancelado';

export interface GrupoDatos {
  id: string; zona: string; paraderoId: string; fecha: string; horaSalida: string;
  puntoEncuentro: string; cupo: number; creador: string; integrantes: string[]; estado: EstadoGrupo;
}

export type CambiosGrupo = Pick<GrupoDatos, 'zona' | 'paraderoId' | 'horaSalida' | 'puntoEncuentro' | 'cupo'>;

/** Resultado de intentar una acción: permitido o rechazado con un motivo. */
export interface Resultado { ok: boolean; motivo?: string }

/**
 * Grupo de estudiantes que salen juntos hacia el mismo paradero (HU-04 a HU-06).
 * Protege sus invariantes: cupo entre 2 y 10, sin integrantes repetidos y sin
 * superar el cupo.
 */
export class GrupoSalida {
  static readonly CUPO_MINIMO = 2;
  static readonly CUPO_MAXIMO = 10;
  private d: GrupoDatos;

  constructor(datos: GrupoDatos) {
    GrupoSalida.validar(datos);
    this.d = { ...datos, integrantes: [...datos.integrantes] };
  }

  get id(): string { return this.d.id; }
  get zona(): string { return this.d.zona; }
  get paraderoId(): string { return this.d.paraderoId; }
  get fecha(): string { return this.d.fecha; }
  get horaSalida(): Hora { return Hora.desdeTexto(this.d.horaSalida); }
  get puntoEncuentro(): string { return this.d.puntoEncuentro; }
  get cupo(): number { return this.d.cupo; }
  get creador(): string { return this.d.creador; }
  get integrantes(): readonly string[] { return this.d.integrantes; }
  get estado(): EstadoGrupo { return this.d.estado; }
  get cuposLibres(): number { return this.d.cupo - this.d.integrantes.length; }
  get estaLleno(): boolean { return this.cuposLibres <= 0; }
  get estaActivo(): boolean { return this.d.estado === 'activo'; }

  incluyeA(correo: string): boolean { return this.d.integrantes.includes(correo); }
  esCreador(correo: string): boolean { return this.d.creador === correo; }

  /** Reglas para unirse (CA3 / HU-05). */
  puedeUnirse(correo: string): Resultado {
    if (!this.estaActivo) return { ok: false, motivo: 'El grupo ya no está activo.' };
    if (this.incluyeA(correo)) return { ok: false, motivo: 'Ya haces parte de este grupo.' };
    if (this.estaLleno) return { ok: false, motivo: 'El grupo está lleno.' };
    return { ok: true };
  }

  unir(correo: string): void {
    const r = this.puedeUnirse(correo);
    if (!r.ok) throw new ErrorDeDominio(r.motivo ?? 'No es posible unirse.');
    this.d.integrantes.push(correo);
  }

  salir(correo: string): void {
    if (this.esCreador(correo)) throw new ErrorDeDominio('Quien crea el grupo no puede salir; puede cancelarlo.');
    this.d.integrantes = this.d.integrantes.filter((c) => c !== correo);
  }

  cancelar(correo: string): void {
    if (!this.esCreador(correo)) throw new ErrorDeDominio('Solo quien creó el grupo puede cancelarlo.');
    this.d.estado = 'cancelado';
  }

  editar(correo: string, cambios: CambiosGrupo): void {
    if (!this.esCreador(correo)) throw new ErrorDeDominio('Solo quien creó el grupo puede editarlo.');
    if (cambios.cupo < this.d.integrantes.length) {
      throw new ErrorDeDominio('El cupo no puede ser menor que las ' + this.d.integrantes.length + ' personas que ya están en el grupo.');
    }
    const nuevo = { ...this.d, ...cambios };
    GrupoSalida.validar(nuevo);
    this.d = nuevo;
  }

  aDatos(): GrupoDatos { return { ...this.d, integrantes: [...this.d.integrantes] }; }

  private static validar(d: GrupoDatos): void {
    if (!Number.isInteger(d.cupo) || d.cupo < GrupoSalida.CUPO_MINIMO || d.cupo > GrupoSalida.CUPO_MAXIMO) {
      throw new ErrorDeDominio('El cupo debe estar entre 2 y 10 personas.');
    }
    if (!Hora.esValida(d.horaSalida)) throw new ErrorDeDominio('Hora de salida inválida.');
    if (new Set(d.integrantes).size !== d.integrantes.length) throw new ErrorDeDominio('Hay integrantes repetidos.');
    if (d.integrantes.length > d.cupo) throw new ErrorDeDominio('El grupo supera su cupo.');
  }
}
