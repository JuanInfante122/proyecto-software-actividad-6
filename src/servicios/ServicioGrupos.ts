import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Fecha } from '../modelo/Fecha.js';
import { GrupoSalida } from '../modelo/GrupoSalida.js';
import { Estudiante } from '../modelo/Usuario.js';
import { Repositorio } from '../datos/Repositorio.js';

export interface SolicitudGrupo { zona: string; horaSalida: string; puntoEncuentro: string; cupo: number }

/** Casos de uso de los grupos de salida (HU-04 a HU-06). */
export class ServicioGrupos {
  constructor(private readonly repo: Repositorio) {}

  activosDelDia(hoy: string = Fecha.hoyISO()): GrupoSalida[] {
    return this.repo.grupos.filter((g) => g.estaActivo && g.fecha === hoy);
  }

  crear(e: Estudiante, s: SolicitudGrupo, hoy: string = Fecha.hoyISO()): GrupoSalida {
    const g = new GrupoSalida({
      id: Repositorio.nuevoId('g'), fecha: hoy, creador: e.correo, integrantes: [e.correo], estado: 'activo',
      zona: s.zona, paraderoId: this.paraderoDeZona(s.zona), horaSalida: s.horaSalida, puntoEncuentro: this.puntoValido(s.puntoEncuentro), cupo: s.cupo,
    });
    this.repo.agregarGrupo(g);
    return g;
  }

  editar(e: Estudiante, grupoId: string, s: SolicitudGrupo): GrupoSalida {
    const g = this.buscar(grupoId);
    g.editar(e.correo, { ...s, paraderoId: this.paraderoDeZona(s.zona), puntoEncuentro: this.puntoValido(s.puntoEncuentro) });
    this.repo.guardar();
    return g;
  }

  unirse(e: Estudiante, grupoId: string): GrupoSalida {
    const g = this.buscar(grupoId);
    g.unir(e.correo);
    this.repo.guardar();
    return g;
  }

  salir(e: Estudiante, grupoId: string): void {
    this.buscar(grupoId).salir(e.correo);
    this.repo.guardar();
  }

  cancelar(e: Estudiante, grupoId: string): void {
    this.buscar(grupoId).cancelar(e.correo);
    this.repo.guardar();
  }

  private buscar(id: string): GrupoSalida {
    const g = this.repo.grupo(id);
    if (!g) throw new ErrorDeDominio('El grupo no existe.');
    return g;
  }

  private paraderoDeZona(zona: string): string {
    const r = this.repo.rutas.find((x) => x.zona === zona && x.activa);
    if (!r) throw new ErrorDeDominio('No hay una ruta activa para esa zona.');
    return r.paraderoId;
  }

  private puntoValido(p: string): string {
    if (!this.repo.puntosEncuentro.includes(p)) throw new ErrorDeDominio('El punto de encuentro debe estar dentro del campus.');
    return p;
  }
}
