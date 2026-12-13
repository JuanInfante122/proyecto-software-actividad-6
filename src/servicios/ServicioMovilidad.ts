import { Aviso } from '../modelo/Aviso.js';
import { Curso } from '../modelo/Campus.js';
import { Fecha } from '../modelo/Fecha.js';
import { Hora } from '../modelo/Hora.js';
import { Ruta } from '../modelo/Ruta.js';
import { Estudiante } from '../modelo/Usuario.js';
import type { Repositorio } from '../datos/Repositorio.js';

export type EstadoSemaforo = 'siga' | 'justo' | 'pare';

export interface Semaforo { estado: EstadoSemaforo; texto: string; holgura: number | null }
export interface ClaseDelDia { curso: Curso; aviso?: Aviso }

/**
 * Reglas de movilidad de un estudiante en la noche: qué clases tiene, cuál es
 * su ruta y cuánto margen le queda entre el fin de la última clase y la hora
 * límite de salida (HU-01 a HU-03, HU-09).
 */
export class ServicioMovilidad {
  static readonly HOLGURA_COMODA = 15;

  constructor(private readonly repo: Repositorio) {}

  rutaDeZona(zona: string): Ruta | undefined {
    return this.repo.rutas.find((r) => r.zona === zona && r.activa);
  }

  nombreZona(zona: string): string {
    return this.repo.rutas.find((r) => r.zona === zona)?.nombreZona ?? zona;
  }

  rutasActivas(zona = ''): Ruta[] {
    return this.repo.rutas.filter((r) => r.activa && (!zona || r.zona === zona));
  }

  avisoDelDia(cursoId: string, hoy: string): Aviso | undefined {
    return this.repo.avisos.find((a) => a.cursoId === cursoId && a.esDelDia(hoy));
  }

  clasesDelDia(e: Estudiante, hoy: string = Fecha.hoyISO()): ClaseDelDia[] {
    return e.cursos
      .map((id) => this.repo.curso(id))
      .filter((c): c is Curso => c !== undefined)
      .map((curso) => ({ curso, aviso: this.avisoDelDia(curso.id, hoy) }));
  }

  /** Última clase que sí se dicta hoy (descarta las canceladas). */
  ultimaClase(e: Estudiante, hoy: string = Fecha.hoyISO()): Curso | undefined {
    return this.clasesDelDia(e, hoy)
      .filter((x) => !x.aviso || x.aviso.claseSeDicta())
      .map((x) => x.curso)
      .sort((a, b) => b.fin.totalMinutos - a.fin.totalMinutos)[0];
  }

  /** Minutos entre el fin de la clase y la hora límite (negativo: debe salir antes). */
  static holgura(limite: Hora, finClase: Hora): number {
    return limite.diferenciaCon(finClase);
  }

  static semaforo(holgura: number | null): Semaforo {
    const min = (n: number): string => n + (n === 1 ? ' minuto' : ' minutos');
    if (holgura === null) return { estado: 'siga', texto: 'No tienes más clases hoy', holgura };
    if (holgura >= ServicioMovilidad.HOLGURA_COMODA) return { estado: 'siga', texto: 'Tienes ' + min(holgura) + ' de margen', holgura };
    if (holgura >= 0) return { estado: 'justo', texto: 'Vas justo: ' + min(holgura) + ' de margen', holgura };
    return { estado: 'pare', texto: 'Tendrías que salir ' + min(Math.abs(holgura)) + ' antes de que termine la clase', holgura };
  }

  /** Semáforo del estudiante para la noche de hoy, o null si su zona no tiene ruta. */
  semaforoDe(e: Estudiante, hoy: string = Fecha.hoyISO()): Semaforo | null {
    const ruta = this.rutaDeZona(e.zona);
    if (!ruta) return null;
    const ult = this.ultimaClase(e, hoy);
    return ServicioMovilidad.semaforo(ult ? ServicioMovilidad.holgura(ruta.horaLimite(), ult.fin) : null);
  }
}
