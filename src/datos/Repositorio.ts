import { Aviso } from '../modelo/Aviso.js';
import { Calificacion } from '../modelo/Calificacion.js';
import { Curso, Paradero, Salon } from '../modelo/Campus.js';
import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { GrupoSalida } from '../modelo/GrupoSalida.js';
import { Ruta } from '../modelo/Ruta.js';
import { Usuario } from '../modelo/Usuario.js';
import type { Almacenamiento } from './Almacenamiento.js';
import { COLECCIONES, VERSION_ESQUEMA, type EsquemaDatos } from './Esquema.js';
import { Semilla } from './Semilla.js';

/** Colecciones de objetos del dominio, ya validados. */
interface Colecciones {
  usuarios: Usuario[];
  cursos: Curso[];
  salones: Salon[];
  rutas: Ruta[];
  paraderos: Paradero[];
  puntosEncuentro: string[];
  avisos: Aviso[];
  grupos: GrupoSalida[];
  calificaciones: Calificacion[];
}

/**
 * Repositorio único de la aplicación (patrón Repository).
 * Convierte el JSON guardado en objetos del dominio y viceversa. Como cada
 * objeto valida sus propios datos al construirse, un archivo importado que viole
 * una regla del negocio se rechaza completo y no altera los datos actuales.
 */
export class Repositorio {
  static readonly CLAVE_DATOS = 'ultimaruta.datos.v6';
  static readonly CLAVE_SESION = 'ultimaruta.sesion';

  private c: Colecciones;

  constructor(private readonly almacen: Almacenamiento, private readonly crearSemilla: () => EsquemaDatos = Semilla.crear) {
    this.c = this.cargarInicial();
  }

  // ---------- consultas ----------
  get usuarios(): readonly Usuario[] { return this.c.usuarios; }
  get cursos(): readonly Curso[] { return this.c.cursos; }
  get salones(): readonly Salon[] { return this.c.salones; }
  get rutas(): readonly Ruta[] { return this.c.rutas; }
  get paraderos(): readonly Paradero[] { return this.c.paraderos; }
  get puntosEncuentro(): readonly string[] { return this.c.puntosEncuentro; }
  get avisos(): readonly Aviso[] { return this.c.avisos; }
  get grupos(): readonly GrupoSalida[] { return this.c.grupos; }
  get calificaciones(): readonly Calificacion[] { return this.c.calificaciones; }

  usuario(correo: string): Usuario | undefined { return this.c.usuarios.find((u) => u.correo === correo); }
  curso(id: string): Curso | undefined { return this.c.cursos.find((x) => x.id === id); }
  salon(id: string): Salon | undefined { return this.c.salones.find((x) => x.id === id); }
  paradero(id: string): Paradero | undefined { return this.c.paraderos.find((x) => x.id === id); }
  ruta(id: string): Ruta | undefined { return this.c.rutas.find((x) => x.id === id); }
  grupo(id: string): GrupoSalida | undefined { return this.c.grupos.find((x) => x.id === id); }

  // ---------- comandos ----------
  agregarRuta(r: Ruta): void { this.c.rutas.push(r); this.guardar(); }
  agregarGrupo(g: GrupoSalida): void { this.c.grupos.push(g); this.guardar(); }
  agregarCalificacion(cal: Calificacion): void { this.c.calificaciones.push(cal); this.guardar(); }

  /** Publica un aviso; reemplaza el que ya exista para el mismo curso y fecha. */
  publicarAviso(a: Aviso): void {
    this.c.avisos = this.c.avisos.filter((x) => !(x.cursoId === a.cursoId && x.fecha === a.fecha));
    this.c.avisos.push(a);
    this.guardar();
  }

  retirarAviso(id: string): void {
    this.c.avisos = this.c.avisos.filter((x) => x.id !== id);
    this.guardar();
  }

  /** Persiste el estado actual de todas las colecciones. */
  guardar(): void {
    this.almacen.escribir(Repositorio.CLAVE_DATOS, JSON.stringify(this.aEsquema()));
  }

  reiniciar(): void {
    this.c = Repositorio.hidratar(this.crearSemilla());
    this.guardar();
  }

  exportar(): string { return JSON.stringify(this.aEsquema(), null, 2); }

  /** Importa un archivo JSON. Si algo no es válido, no cambia nada y lanza el error. */
  importar(texto: string): void {
    let datos: unknown;
    try { datos = JSON.parse(texto); } catch { throw new ErrorDeDominio('El archivo no es un JSON válido.'); }
    this.c = Repositorio.hidratar(Repositorio.verificarEstructura(datos));
    this.guardar();
  }

  // ---------- sesión ----------
  correoEnSesion(): string | null { return this.almacen.leer(Repositorio.CLAVE_SESION); }
  iniciarSesion(correo: string): void { this.almacen.escribir(Repositorio.CLAVE_SESION, correo); }
  cerrarSesion(): void { this.almacen.borrar(Repositorio.CLAVE_SESION); }

  static nuevoId(prefijo: string): string {
    return prefijo + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // ---------- conversión ----------
  private cargarInicial(): Colecciones {
    const raw = this.almacen.leer(Repositorio.CLAVE_DATOS);
    if (raw) {
      try { return Repositorio.hidratar(Repositorio.verificarEstructura(JSON.parse(raw))); } catch { /* datos dañados: se reinician */ }
    }
    const c = Repositorio.hidratar(this.crearSemilla());
    this.c = c;
    this.guardar();
    return c;
  }

  private aEsquema(): EsquemaDatos {
    return {
      version: VERSION_ESQUEMA,
      creado: new Date().toISOString(),
      usuarios: this.c.usuarios.map((x) => x.aDatos()),
      cursos: this.c.cursos.map((x) => x.aDatos()),
      salones: this.c.salones.map((x) => x.aDatos()),
      rutas: this.c.rutas.map((x) => x.aDatos()),
      paraderos: this.c.paraderos.map((x) => x.aDatos()),
      puntosEncuentro: [...this.c.puntosEncuentro],
      avisos: this.c.avisos.map((x) => x.aDatos()),
      grupos: this.c.grupos.map((x) => x.aDatos()),
      calificaciones: this.c.calificaciones.map((x) => x.aDatos()),
    };
  }

  private static verificarEstructura(datos: unknown): EsquemaDatos {
    if (typeof datos !== 'object' || datos === null) throw new ErrorDeDominio('El archivo no contiene un objeto de datos.');
    const d = datos as Record<string, unknown>;
    const faltan = COLECCIONES.filter((k) => !Array.isArray(d[k]));
    if (faltan.length) throw new ErrorDeDominio('El archivo no tiene: ' + faltan.join(', '));
    return datos as EsquemaDatos;
  }

  /** Construye los objetos del dominio; cada constructor valida sus reglas. */
  private static hidratar(d: EsquemaDatos): Colecciones {
    const c: Colecciones = {
      usuarios: d.usuarios.map((x) => Usuario.desdeDatos(x)),
      cursos: d.cursos.map((x) => new Curso(x)),
      salones: d.salones.map((x) => Salon.desdeDatos(x)),
      rutas: d.rutas.map((x) => new Ruta(x)),
      paraderos: d.paraderos.map((x) => Paradero.desdeDatos(x)),
      puntosEncuentro: d.puntosEncuentro.map(String),
      avisos: d.avisos.map((x) => Aviso.desdeDatos(x)),
      grupos: d.grupos.map((x) => new GrupoSalida(x)),
      calificaciones: d.calificaciones.map((x) => Calificacion.desdeDatos(x)),
    };
    const paraderos = new Set(c.paraderos.map((p) => p.id));
    const malas = c.rutas.filter((r) => !paraderos.has(r.paraderoId)).map((r) => r.id);
    if (malas.length) throw new ErrorDeDominio('Rutas con un paradero que no existe: ' + malas.join(', '));
    return c;
  }
}
