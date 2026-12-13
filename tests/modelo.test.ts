/*
 * Pruebas unitarias de las clases del dominio de ÚltimaRuta.
 * Ejecutar con: npm test  (compila con tsc y corre node:test, Node 18 o superior)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Hora } from '../src/modelo/Hora.js';
import { Fecha } from '../src/modelo/Fecha.js';
import { Ruta, type RutaDatos } from '../src/modelo/Ruta.js';
import { Usuario, Estudiante, Docente, FuncionarioBienestar } from '../src/modelo/Usuario.js';
import { Aviso, AvisoCambioSalon, AvisoCancelacion } from '../src/modelo/Aviso.js';
import { GrupoSalida, type GrupoDatos } from '../src/modelo/GrupoSalida.js';
import { Calificacion } from '../src/modelo/Calificacion.js';
import { ErrorDeDominio } from '../src/modelo/ErrorDeDominio.js';
import { Semilla } from '../src/datos/Semilla.js';

const ruta = (cambios: Partial<RutaDatos> = {}): Ruta => new Ruta({
  id: 'r', zona: 'suba', nombreZona: 'Suba', codigo: 'S01', color: '#E8833A', servicio: 'S01', paraderoId: 'p1',
  caminataMin: 8, ultimoServicio: '22:20', fuente: 'prueba', fechaActualizacion: '2026-11-01', validacion: 'simulado', activa: true,
  ...cambios,
});

const grupo = (cambios: Partial<GrupoDatos> = {}): GrupoSalida => new GrupoSalida({
  id: 'g', zona: 'suba', paraderoId: 'p1', fecha: '2026-11-07', horaSalida: '21:35', puntoEncuentro: 'Portería principal',
  cupo: 2, creador: 'a@ibero.edu.co', integrantes: ['a@ibero.edu.co'], estado: 'activo', ...cambios,
});

test('CA2: hora límite = último servicio - caminata - 5 min', () => {
  assert.equal(ruta({ ultimoServicio: '22:20', caminataMin: 8 }).horaLimite().aTexto(), '22:07');
  assert.equal(ruta({ ultimoServicio: '22:05', caminataMin: 6 }).horaLimite().aTexto(), '21:54');
  assert.equal(ruta({ ultimoServicio: '21:50', caminataMin: 6 }).horaLimite().aTexto(), '21:39');
  assert.equal(ruta({ ultimoServicio: '22:00', caminataMin: 0 }).horaLimite().aTexto(), '21:55');
});

test('CA2: se cumple en todas las rutas de los datos de prueba', () => {
  for (const d of Semilla.crear().rutas) {
    const r = new Ruta(d);
    const esperado = Hora.desdeTexto(d.ultimoServicio).totalMinutos - d.caminataMin - Ruta.MARGEN_MINUTOS;
    assert.equal(r.horaLimite().totalMinutos, esperado, d.id);
  }
});

test('hora límite que cruza la medianoche', () => {
  assert.equal(ruta({ ultimoServicio: '00:10', caminataMin: 10 }).horaLimite().aTexto(), '23:55');
});

test('Hora: entradas inválidas lanzan ErrorDeDominio', () => {
  assert.throws(() => Hora.desdeTexto('25:00'), ErrorDeDominio);
  assert.throws(() => Hora.desdeTexto('22h'), ErrorDeDominio);
  assert.throws(() => ruta({ caminataMin: -3 }), ErrorDeDominio);
  assert.throws(() => ruta({ caminataMin: 2.5 }), ErrorDeDominio);
});

test('Hora: formato de 12 horas y diferencia en minutos', () => {
  assert.equal(Hora.desdeTexto('21:35').formato12(), '9:35 p. m.');
  assert.equal(Hora.desdeTexto('00:05').formato12(), '12:05 a. m.');
  assert.equal(Hora.desdeTexto('12:00').formato12(), '12:00 p. m.');
  assert.equal(Hora.desdeTexto('22:07').diferenciaCon(Hora.desdeTexto('22:00')), 7);
  assert.equal(Hora.desdeTexto('21:39').diferenciaCon(Hora.desdeTexto('22:00')), -21);
});

test('Hora es inmutable', () => {
  const h = Hora.desdeTexto('22:00');
  const otra = h.menos(30);
  assert.equal(h.aTexto(), '22:00');
  assert.equal(otra.aTexto(), '21:30');
});

test('CA5: solo correos institucionales', () => {
  assert.equal(Usuario.esCorreoInstitucional('laura@ibero.edu.co'), true);
  assert.equal(Usuario.esCorreoInstitucional('  LAURA@IBERO.EDU.CO '), true);
  assert.equal(Usuario.esCorreoInstitucional('laura@gmail.com'), false);
  assert.equal(Usuario.esCorreoInstitucional('laura@ibero.edu.co.fake.com'), false);
  assert.equal(Usuario.esCorreoInstitucional('laura@fakeibero.edu.co'), false);
  assert.equal(Usuario.esCorreoInstitucional(''), false);
  assert.throws(() => new Estudiante('laura@gmail.com', 'Laura', 'suba', []), ErrorDeDominio);
});

test('Usuario: la fábrica crea la subclase según el rol (polimorfismo)', () => {
  const usuarios = Semilla.crear().usuarios.map((d) => Usuario.desdeDatos(d));
  assert.ok(usuarios[0] instanceof Estudiante);
  assert.ok(usuarios[2] instanceof Docente);
  assert.ok(usuarios[3] instanceof FuncionarioBienestar);
  assert.deepEqual(usuarios[0].menu().map((m) => m.vista), ['inicio', 'avisos', 'rutas', 'grupos', 'paraderos']);
  assert.deepEqual(usuarios[2].menu().map((m) => m.vista), ['novedades', 'mis-cursos']);
  assert.equal(usuarios[3].puedeVer('admin-rutas'), true);
  assert.equal(usuarios[0].puedeVer('admin-rutas'), false);
  assert.equal(usuarios[0].puedeVer('acerca'), true);
});

test('Ruta: estado del dato validado, referencial y desactualizado', () => {
  const hoy = '2026-11-07';
  assert.equal(ruta({ validacion: 'validado', fechaActualizacion: '2026-11-01' }).estadoDato(hoy).nivel, 'validado');
  assert.equal(ruta({ validacion: 'simulado', fechaActualizacion: '2026-11-01' }).estadoDato(hoy).nivel, 'referencial');
  assert.equal(ruta({ validacion: 'validado', fechaActualizacion: '2026-09-01' }).estadoDato(hoy).nivel, 'desactualizado');
});

test('Ruta: rechaza colores que no sean hexadecimales (corrige riesgo de XSS)', () => {
  assert.throws(() => ruta({ color: 'red;background:url(x)' }), ErrorDeDominio);
  assert.throws(() => ruta({ color: '"><script>' }), ErrorDeDominio);
  assert.doesNotThrow(() => ruta({ color: '#2BA3C4' }));
});

test('Ruta: editar deja la ruta pendiente de validación', () => {
  const r = ruta({ validacion: 'validado' });
  r.actualizar({ nombreZona: 'Fontibón', codigo: 'F09', servicio: 'F09', paraderoId: 'p1', ultimoServicio: '22:10', caminataMin: 4, fuente: 'x' }, '2026-11-07');
  assert.equal(r.validacion, 'pendiente');
  assert.equal(r.zona, 'fontibon');
  assert.equal(r.horaLimite().aTexto(), '22:01');
});

test('CA4: promedio y puntaje de 1 a 5', () => {
  const c = (p: number): Calificacion => new Calificacion('p1', 'a@ibero.edu.co', p, '', '2026-11-07');
  assert.equal(Calificacion.promedio([c(4), c(5)]), 4.5);
  assert.equal(Calificacion.promedio([c(2), c(2), c(3)]), 2.3);
  assert.equal(Calificacion.promedio([]), null);
  assert.equal(Calificacion.puntajeValido(0), false);
  assert.equal(Calificacion.puntajeValido(5), true);
  assert.equal(Calificacion.puntajeValido(3.5), false);
  assert.throws(() => c(6), ErrorDeDominio);
});

test('R8: una calificación por paradero por semana', () => {
  const cals = [new Calificacion('p1', 'a@ibero.edu.co', 4, '', '2026-11-03')];
  assert.equal(Calificacion.puedeCalificar(cals, 'p1', 'a@ibero.edu.co', '2026-11-07'), false);
  assert.equal(Calificacion.puedeCalificar(cals, 'p1', 'a@ibero.edu.co', '2026-11-10'), true);
  assert.equal(Calificacion.puedeCalificar(cals, 'p2', 'a@ibero.edu.co', '2026-11-07'), true);
  assert.equal(Fecha.semanaISO('2026-11-03'), Fecha.semanaISO('2026-11-07'));
});

test('CA3: reglas para unirse a un grupo', () => {
  const g = grupo();
  assert.equal(g.puedeUnirse('b@ibero.edu.co').ok, true);
  assert.equal(g.puedeUnirse('a@ibero.edu.co').ok, false);
  g.unir('b@ibero.edu.co');
  assert.equal(g.estaLleno, true);
  assert.equal(g.puedeUnirse('c@ibero.edu.co').ok, false);
  assert.throws(() => g.unir('c@ibero.edu.co'), ErrorDeDominio);
  assert.equal(grupo({ estado: 'cancelado' }).puedeUnirse('b@ibero.edu.co').ok, false);
});

test('GrupoSalida protege sus invariantes', () => {
  assert.throws(() => grupo({ cupo: 1 }), ErrorDeDominio);
  assert.throws(() => grupo({ cupo: 11 }), ErrorDeDominio);
  assert.throws(() => grupo({ integrantes: ['a@ibero.edu.co', 'a@ibero.edu.co'] }), ErrorDeDominio);
  const g = grupo({ cupo: 3, integrantes: ['a@ibero.edu.co', 'b@ibero.edu.co'] });
  assert.throws(() => g.editar('a@ibero.edu.co', { zona: 'suba', paraderoId: 'p1', horaSalida: '21:40', puntoEncuentro: 'x', cupo: 1 }), ErrorDeDominio);
  assert.throws(() => g.cancelar('b@ibero.edu.co'), ErrorDeDominio);
  assert.throws(() => g.salir('a@ibero.edu.co'), ErrorDeDominio);
  g.cancelar('a@ibero.edu.co');
  assert.equal(g.estaActivo, false);
});

test('Aviso: la fábrica crea el tipo correcto y cada uno responde distinto', () => {
  const base = { id: 'x', cursoId: 'PS-N1', fecha: '2026-11-07', mensaje: '', autor: 'docente.demo@ibero.edu.co', creado: '2026-11-07T20:00:00Z' };
  const cambio = Aviso.desdeDatos({ ...base, tipo: 'cambio', salonNuevo: 'C-110' });
  const cancelacion = Aviso.desdeDatos({ ...base, tipo: 'cancelacion', salonNuevo: null });
  assert.ok(cambio instanceof AvisoCambioSalon);
  assert.ok(cancelacion instanceof AvisoCancelacion);
  assert.equal(cambio.claseSeDicta(), true);
  assert.equal(cancelacion.claseSeDicta(), false);
  assert.throws(() => Aviso.desdeDatos({ ...base, tipo: 'cambio', salonNuevo: null }), ErrorDeDominio);
  assert.throws(() => Aviso.desdeDatos({ ...base, tipo: 'cancelacion', salonNuevo: null, mensaje: 'x'.repeat(141) }), ErrorDeDominio);
});
