import { ErrorDeDominio } from './ErrorDeDominio.js';

export type Rol = 'estudiante' | 'docente' | 'bienestar';

/** Opción del menú de navegación: identificador de la vista, texto e ícono. */
export interface OpcionMenu {
  readonly vista: string;
  readonly texto: string;
  readonly icono: string;
}

/** Forma en que un usuario se guarda en el almacenamiento. */
export interface UsuarioDatos {
  correo: string;
  nombre: string;
  rol: Rol;
  zona?: string;
  cursos?: string[];
}

/**
 * Clase base abstracta de los usuarios de la plataforma.
 * Cada subclase define su rol y el menú que puede ver (polimorfismo).
 */
export abstract class Usuario {
  static readonly DOMINIO_INSTITUCIONAL = 'ibero.edu.co';

  protected constructor(
    public readonly correo: string,
    public readonly nombre: string,
  ) {
    if (!Usuario.esCorreoInstitucional(correo)) {
      throw new ErrorDeDominio('El correo ' + correo + ' no es institucional.');
    }
  }

  abstract get rol(): Rol;
  abstract get etiquetaRol(): string;
  /** Opciones de navegación permitidas para este tipo de usuario. */
  abstract menu(): OpcionMenu[];
  abstract aDatos(): UsuarioDatos;

  get primerNombre(): string { return this.nombre.split(' ')[0]; }

  /** Indica si el usuario puede abrir una vista; "acerca" es pública para todos. */
  puedeVer(vista: string): boolean {
    return vista === 'acerca' || this.menu().some((m) => m.vista === vista);
  }

  /** Valida que el correo pertenezca al dominio institucional (CA5 / HU-07). */
  static esCorreoInstitucional(correo: unknown, dominio = Usuario.DOMINIO_INSTITUCIONAL): boolean {
    if (typeof correo !== 'string') return false;
    const m = correo.trim().toLowerCase().match(/^[a-z0-9._%+-]+@([a-z0-9.-]+)$/);
    return !!m && m[1] === dominio.toLowerCase();
  }

  /** Fábrica: crea la subclase correcta según el rol guardado. */
  static desdeDatos(d: UsuarioDatos): Usuario {
    switch (d.rol) {
      case 'estudiante': return new Estudiante(d.correo, d.nombre, d.zona ?? '', d.cursos ?? []);
      case 'docente': return new Docente(d.correo, d.nombre, d.cursos ?? []);
      case 'bienestar': return new FuncionarioBienestar(d.correo, d.nombre);
      default: throw new ErrorDeDominio('Rol desconocido: ' + String((d as UsuarioDatos).rol));
    }
  }
}

/** Estudiante de jornada nocturna: tiene zona de residencia y cursos inscritos. */
export class Estudiante extends Usuario {
  constructor(correo: string, nombre: string, public readonly zona: string, public readonly cursos: string[]) {
    super(correo, nombre);
  }
  get rol(): Rol { return 'estudiante'; }
  get etiquetaRol(): string { return 'Estudiante'; }
  menu(): OpcionMenu[] {
    return [
      { vista: 'inicio', texto: 'Inicio', icono: 'inicio' },
      { vista: 'avisos', texto: 'Avisos', icono: 'avisos' },
      { vista: 'rutas', texto: 'Rutas', icono: 'rutas' },
      { vista: 'grupos', texto: 'Grupos', icono: 'grupos' },
      { vista: 'paraderos', texto: 'Paraderos', icono: 'paraderos' },
    ];
  }
  estaInscritoEn(cursoId: string): boolean { return this.cursos.includes(cursoId); }
  aDatos(): UsuarioDatos { return { correo: this.correo, nombre: this.nombre, rol: this.rol, zona: this.zona, cursos: [...this.cursos] }; }
}

/** Docente de jornada nocturna: registra novedades de sus cursos. */
export class Docente extends Usuario {
  constructor(correo: string, nombre: string, public readonly cursos: string[]) {
    super(correo, nombre);
  }
  get rol(): Rol { return 'docente'; }
  get etiquetaRol(): string { return 'Docente'; }
  menu(): OpcionMenu[] {
    return [
      { vista: 'novedades', texto: 'Novedades', icono: 'novedades' },
      { vista: 'mis-cursos', texto: 'Mis cursos', icono: 'cursos' },
    ];
  }
  dicta(cursoId: string): boolean { return this.cursos.includes(cursoId); }
  aDatos(): UsuarioDatos { return { correo: this.correo, nombre: this.nombre, rol: this.rol, cursos: [...this.cursos] }; }
}

/** Funcionario de Bienestar Universitario: administra rutas y revisa paraderos. */
export class FuncionarioBienestar extends Usuario {
  constructor(correo: string, nombre: string) {
    super(correo, nombre);
  }
  get rol(): Rol { return 'bienestar'; }
  get etiquetaRol(): string { return 'Bienestar'; }
  menu(): OpcionMenu[] {
    return [
      { vista: 'admin-rutas', texto: 'Rutas', icono: 'rutas' },
      { vista: 'admin-paraderos', texto: 'Paraderos', icono: 'paraderos' },
      { vista: 'datos', texto: 'Datos', icono: 'datos' },
    ];
  }
  aDatos(): UsuarioDatos { return { correo: this.correo, nombre: this.nombre, rol: this.rol }; }
}
