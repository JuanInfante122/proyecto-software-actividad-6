import type { Repositorio } from '../datos/Repositorio.js';
import { ServicioAvisos } from '../servicios/ServicioAvisos.js';
import { ServicioGrupos } from '../servicios/ServicioGrupos.js';
import { ServicioMovilidad } from '../servicios/ServicioMovilidad.js';
import { ServicioParaderos } from '../servicios/ServicioParaderos.js';
import { ServicioRutas } from '../servicios/ServicioRutas.js';
import { ServicioSesion } from '../servicios/ServicioSesion.js';

export type TipoMensaje = '' | 'mal';

/** Lo que una vista necesita de la aplicación para volver a dibujarse o avisar. */
export interface Anfitrion {
  refrescar(): void;
  notificar(mensaje: string, tipo?: TipoMensaje): void;
  ir(vista: string): void;
}

/**
 * Agrupa el repositorio y los servicios (inyección de dependencias manual).
 * Cada vista recibe este contexto en lugar de crear sus propias dependencias.
 */
export class Contexto {
  readonly sesion: ServicioSesion;
  readonly movilidad: ServicioMovilidad;
  readonly avisos: ServicioAvisos;
  readonly grupos: ServicioGrupos;
  readonly paraderos: ServicioParaderos;
  readonly rutas: ServicioRutas;

  constructor(readonly repo: Repositorio, readonly app: Anfitrion) {
    this.sesion = new ServicioSesion(repo);
    this.movilidad = new ServicioMovilidad(repo);
    this.avisos = new ServicioAvisos(repo);
    this.grupos = new ServicioGrupos(repo);
    this.paraderos = new ServicioParaderos(repo);
    this.rutas = new ServicioRutas(repo);
  }

  nombreDe(correo: string): string {
    return this.repo.usuario(correo)?.nombre ?? correo.split('@')[0];
  }
}
