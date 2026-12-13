import { Fecha } from '../modelo/Fecha.js';
import { VERSION_ESQUEMA, type EsquemaDatos } from './Esquema.js';

/**
 * Datos de demostración (SIMULADOS).
 * Ningún horario, ruta, salón ni calificación de este archivo es un dato oficial.
 * Sirven solo para mostrar el funcionamiento del prototipo.
 */
export class Semilla {
  private constructor() { /* clase de utilidades estáticas */ }

  static crear(): EsquemaDatos {
    const hoy = Fecha.hoyISO(0);
    const dia = (n: number): string => Fecha.hoyISO(n);
    const fuente = 'Dato simulado para el prototipo';
    return {
      version: VERSION_ESQUEMA,
      creado: new Date().toISOString(),

      // Directorio simulado: en una versión real vendría del directorio de la universidad.
      usuarios: [
        { correo: 'estudiante.demo@ibero.edu.co', nombre: 'Laura Gómez', rol: 'estudiante', zona: 'suba', cursos: ['PS-N1', 'BD-N2'] },
        { correo: 'estudiante2.demo@ibero.edu.co', nombre: 'Andrés Rojas', rol: 'estudiante', zona: 'kennedy', cursos: ['PS-N1'] },
        { correo: 'docente.demo@ibero.edu.co', nombre: 'Prof. Carolina Méndez', rol: 'docente', cursos: ['PS-N1', 'BD-N2'] },
        { correo: 'bienestar.demo@ibero.edu.co', nombre: 'Bienestar Universitario', rol: 'bienestar' },
      ],

      cursos: [
        { id: 'PS-N1', nombre: 'Proyecto de Software', bloque: 'B', piso: 3, salon: 'B-302', inicio: '18:30', fin: '21:30', referencia: 'Subiendo por la escalera principal del bloque B, segunda puerta a la derecha.' },
        { id: 'BD-N2', nombre: 'Bases de Datos', bloque: 'A', piso: 2, salon: 'A-204', inicio: '19:00', fin: '22:00', referencia: 'Bloque A, al lado de la sala de sistemas 2.' },
      ],

      salones: [
        { id: 'A-105', bloque: 'A', piso: 1, referencia: 'Entrada principal del bloque A, frente a la cafetería.' },
        { id: 'A-204', bloque: 'A', piso: 2, referencia: 'Bloque A, al lado de la sala de sistemas 2.' },
        { id: 'B-302', bloque: 'B', piso: 3, referencia: 'Escalera principal del bloque B, segunda puerta a la derecha.' },
        { id: 'B-401', bloque: 'B', piso: 4, referencia: 'Último piso del bloque B, salida del ascensor a la izquierda.' },
        { id: 'C-110', bloque: 'C', piso: 1, referencia: 'Bloque C, pasillo de laboratorios, al fondo.' },
      ],

      rutas: [
        { id: 'r1', zona: 'suba', nombreZona: 'Suba', codigo: 'S01', color: '#E8833A', servicio: 'Ruta zonal S01 (simulada)', paraderoId: 'p1', caminataMin: 8, ultimoServicio: '22:20', fuente, fechaActualizacion: dia(-5), validacion: 'simulado', activa: true },
        { id: 'r2', zona: 'kennedy', nombreZona: 'Kennedy', codigo: 'K14', color: '#3DA35D', servicio: 'Ruta zonal K14 (simulada)', paraderoId: 'p2', caminataMin: 6, ultimoServicio: '22:05', fuente, fechaActualizacion: dia(-5), validacion: 'simulado', activa: true },
        { id: 'r3', zona: 'bosa', nombreZona: 'Bosa', codigo: 'B22', color: '#D6455D', servicio: 'Ruta zonal B22 (simulada)', paraderoId: 'p2', caminataMin: 6, ultimoServicio: '21:50', fuente, fechaActualizacion: dia(-40), validacion: 'simulado', activa: true },
        { id: 'r4', zona: 'engativa', nombreZona: 'Engativá', codigo: 'E07', color: '#8E6BD8', servicio: 'Ruta zonal E07 (simulada)', paraderoId: 'p3', caminataMin: 10, ultimoServicio: '22:40', fuente, fechaActualizacion: dia(-2), validacion: 'validado', activa: true },
        { id: 'r5', zona: 'usme', nombreZona: 'Usme', codigo: 'U03', color: '#2BA3C4', servicio: 'Alimentador U03 (simulado)', paraderoId: 'p1', caminataMin: 8, ultimoServicio: '21:45', fuente, fechaActualizacion: dia(-10), validacion: 'pendiente', activa: true },
      ],

      paraderos: [
        { id: 'p1', nombre: 'Paradero Norte (simulado)', referencia: 'A 2 cuadras de la portería principal', iluminado: true },
        { id: 'p2', nombre: 'Paradero Avenida (simulado)', referencia: 'Sobre la avenida, frente al parque', iluminado: false },
        { id: 'p3', nombre: 'Paradero Occidente (simulado)', referencia: 'Saliendo por la portería del bloque C', iluminado: true },
      ],

      puntosEncuentro: ['Portería principal', 'Portería bloque C', 'Plazoleta central'],

      avisos: [
        { id: 'a1', cursoId: 'BD-N2', tipo: 'cambio', fecha: hoy, salonNuevo: 'C-110', mensaje: 'Hoy la clase será en el laboratorio C-110.', autor: 'docente.demo@ibero.edu.co', creado: new Date(Date.now() - 3600e3).toISOString() },
      ],

      grupos: [
        { id: 'g1', zona: 'kennedy', paraderoId: 'p2', fecha: hoy, horaSalida: '21:35', puntoEncuentro: 'Portería principal', cupo: 6, creador: 'estudiante2.demo@ibero.edu.co', integrantes: ['estudiante2.demo@ibero.edu.co'], estado: 'activo' },
        { id: 'g2', zona: 'suba', paraderoId: 'p1', fecha: hoy, horaSalida: '21:40', puntoEncuentro: 'Plazoleta central', cupo: 5, creador: 'estudiante2.demo@ibero.edu.co', integrantes: ['estudiante2.demo@ibero.edu.co'], estado: 'activo' },
      ],

      calificaciones: [
        { paraderoId: 'p1', correo: 'otro1@ibero.edu.co', puntaje: 4, comentario: 'Buena iluminación', fecha: dia(-8) },
        { paraderoId: 'p1', correo: 'otro2@ibero.edu.co', puntaje: 5, comentario: '', fecha: dia(-3) },
        { paraderoId: 'p2', correo: 'otro1@ibero.edu.co', puntaje: 2, comentario: 'Muy oscuro después de las 9', fecha: dia(-6) },
        { paraderoId: 'p2', correo: 'otro3@ibero.edu.co', puntaje: 2, comentario: '', fecha: dia(-2) },
        { paraderoId: 'p3', correo: 'otro2@ibero.edu.co', puntaje: 3, comentario: '', fecha: dia(-4) },
      ],
    };
  }
}
