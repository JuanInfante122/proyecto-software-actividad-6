import type { AvisoDatos } from '../modelo/Aviso.js';
import type { CalificacionDatos } from '../modelo/Calificacion.js';
import type { CursoDatos, ParaderoDatos, SalonDatos } from '../modelo/Campus.js';
import type { GrupoDatos } from '../modelo/GrupoSalida.js';
import type { RutaDatos } from '../modelo/Ruta.js';
import type { UsuarioDatos } from '../modelo/Usuario.js';

/**
 * Forma serializada (JSON) de todos los datos de la aplicación.
 * Es el contrato entre el repositorio y el almacenamiento, y también el formato
 * de los archivos de exportación e importación.
 */
export interface EsquemaDatos {
  version: number;
  creado: string;
  usuarios: UsuarioDatos[];
  cursos: CursoDatos[];
  salones: SalonDatos[];
  rutas: RutaDatos[];
  paraderos: ParaderoDatos[];
  puntosEncuentro: string[];
  avisos: AvisoDatos[];
  grupos: GrupoDatos[];
  calificaciones: CalificacionDatos[];
}

export const VERSION_ESQUEMA = 6;

export const COLECCIONES: ReadonlyArray<keyof EsquemaDatos> = [
  'usuarios', 'cursos', 'salones', 'rutas', 'paraderos', 'puntosEncuentro', 'avisos', 'grupos', 'calificaciones',
];
