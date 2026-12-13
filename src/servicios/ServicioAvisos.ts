import { Aviso, AvisoCambioSalon, AvisoCancelacion, type TipoAviso } from '../modelo/Aviso.js';
import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Docente } from '../modelo/Usuario.js';
import { Repositorio } from '../datos/Repositorio.js';

export interface SolicitudAviso {
  cursoId: string; tipo: TipoAviso; fecha: string; salonNuevo?: string; mensaje: string;
}

/** Publicación y consulta de novedades de clase (HU-09, HU-10). */
export class ServicioAvisos {
  constructor(private readonly repo: Repositorio) {}

  /** Avisos de los cursos del estudiante, del más reciente al más antiguo (CA1). */
  static paraEstudiante(avisos: readonly Aviso[], cursos: readonly string[]): Aviso[] {
    return avisos.filter((a) => cursos.includes(a.cursoId)).sort((a, b) => (a.creado < b.creado ? 1 : -1));
  }

  deEstudiante(cursos: readonly string[]): Aviso[] {
    return ServicioAvisos.paraEstudiante(this.repo.avisos, cursos);
  }

  publicadosPor(d: Docente): Aviso[] {
    return this.repo.avisos.filter((a) => a.autor === d.correo).sort((a, b) => (a.creado < b.creado ? 1 : -1));
  }

  publicar(d: Docente, s: SolicitudAviso): Aviso {
    if (!d.dicta(s.cursoId)) throw new ErrorDeDominio('Solo puedes publicar avisos de tus cursos.');
    const curso = this.repo.curso(s.cursoId);
    if (!curso) throw new ErrorDeDominio('El curso no existe.');
    const id = Repositorio.nuevoId('a');
    const creado = new Date().toISOString();
    const mensaje = s.mensaje.trim();
    let aviso: Aviso;
    if (s.tipo === 'cambio') {
      if (!s.salonNuevo || !this.repo.salon(s.salonNuevo)) throw new ErrorDeDominio('Elige un salón válido.');
      if (s.salonNuevo === curso.salon) throw new ErrorDeDominio('Ese ya es el salón habitual del curso. Elige otro.');
      aviso = new AvisoCambioSalon(id, s.cursoId, s.fecha, s.salonNuevo, mensaje, d.correo, creado);
    } else {
      aviso = new AvisoCancelacion(id, s.cursoId, s.fecha, mensaje, d.correo, creado);
    }
    this.repo.publicarAviso(aviso);
    return aviso;
  }

  retirar(d: Docente, avisoId: string): void {
    const a = this.repo.avisos.find((x) => x.id === avisoId);
    if (!a) return;
    if (a.autor !== d.correo) throw new ErrorDeDominio('Solo quien publicó el aviso puede retirarlo.');
    this.repo.retirarAviso(avisoId);
  }
}
