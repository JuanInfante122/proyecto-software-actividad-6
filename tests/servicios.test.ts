/*
 * Pruebas de integración del repositorio y de los servicios.
 * Usan un almacenamiento en memoria, así que no necesitan navegador.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AlmacenamientoEnMemoria } from '../src/datos/Almacenamiento.js';
import { Repositorio } from '../src/datos/Repositorio.js';
import { Semilla } from '../src/datos/Semilla.js';
import { Fecha } from '../src/modelo/Fecha.js';
import { Docente, Estudiante, FuncionarioBienestar } from '../src/modelo/Usuario.js';
import { ErrorDeDominio } from '../src/modelo/ErrorDeDominio.js';
import { ServicioAvisos } from '../src/servicios/ServicioAvisos.js';
import { ServicioGrupos } from '../src/servicios/ServicioGrupos.js';
import { ServicioMovilidad } from '../src/servicios/ServicioMovilidad.js';
import { ServicioParaderos } from '../src/servicios/ServicioParaderos.js';
import { ServicioRutas } from '../src/servicios/ServicioRutas.js';
import { ServicioSesion } from '../src/servicios/ServicioSesion.js';
import { Hora } from '../src/modelo/Hora.js';

function entorno() {
  const almacen = new AlmacenamientoEnMemoria();
  const repo = new Repositorio(almacen);
  const laura = repo.usuario('estudiante.demo@ibero.edu.co') as Estudiante;
  const andres = repo.usuario('estudiante2.demo@ibero.edu.co') as Estudiante;
  const docente = repo.usuario('docente.demo@ibero.edu.co') as Docente;
  return { almacen, repo, laura, andres, docente, hoy: Fecha.hoyISO() };
}

test('Repositorio: carga la semilla y la conserva entre instancias', () => {
  const { almacen, repo } = entorno();
  assert.equal(repo.rutas.length, 5);
  assert.ok(repo.usuario('bienestar.demo@ibero.edu.co') instanceof FuncionarioBienestar);
  const otra = new Repositorio(almacen);
  assert.equal(otra.rutas.length, 5);
});

test('Repositorio: exportar e importar conserva los datos', () => {
  const { repo, almacen } = entorno();
  const texto = repo.exportar();
  const nuevo = new Repositorio(new AlmacenamientoEnMemoria());
  nuevo.importar(texto);
  assert.equal(nuevo.exportar().length > 0, true);
  assert.deepEqual(JSON.parse(nuevo.exportar()).rutas, JSON.parse(texto).rutas);
  assert.ok(almacen.leer(Repositorio.CLAVE_DATOS));
});

test('Repositorio: un archivo importado inválido se rechaza sin alterar los datos', () => {
  const { repo } = entorno();
  const antes = repo.exportar();
  const malo = Semilla.crear();
  malo.rutas[0].color = 'red;background-image:url(https://ejemplo.invalid)';
  assert.throws(() => repo.importar(JSON.stringify(malo)), ErrorDeDominio);
  const sinGrupos = Semilla.crear() as unknown as Record<string, unknown>;
  delete sinGrupos.grupos;
  assert.throws(() => repo.importar(JSON.stringify(sinGrupos)), /grupos/);
  assert.throws(() => repo.importar('no es json'), ErrorDeDominio);
  const huerfana = Semilla.crear();
  huerfana.rutas[0].paraderoId = 'p99';
  assert.throws(() => repo.importar(JSON.stringify(huerfana)), /paradero/);
  assert.deepEqual(JSON.parse(repo.exportar()).rutas, JSON.parse(antes).rutas);
});

test('Repositorio: datos guardados dañados se reemplazan por la semilla', () => {
  const almacen = new AlmacenamientoEnMemoria();
  almacen.escribir(Repositorio.CLAVE_DATOS, '{dañado');
  const repo = new Repositorio(almacen);
  assert.equal(repo.rutas.length, 5);
});

test('ServicioSesion: ingreso con correo institucional del directorio (HU-07)', () => {
  const { repo } = entorno();
  const s = new ServicioSesion(repo);
  assert.throws(() => s.ingresar('laura@gmail.com'), /institucional/);
  assert.throws(() => s.ingresar('nadie@ibero.edu.co'), /directorio/);
  const u = s.ingresar('  ESTUDIANTE.DEMO@IBERO.EDU.CO ');
  assert.equal(s.usuarioActual()?.correo, u.correo);
  s.salir();
  assert.equal(s.usuarioActual(), null);
});

test('ServicioMovilidad: semáforo según la holgura', () => {
  assert.equal(ServicioMovilidad.semaforo(null).estado, 'siga');
  assert.equal(ServicioMovilidad.semaforo(20).estado, 'siga');
  assert.equal(ServicioMovilidad.semaforo(7).estado, 'justo');
  assert.equal(ServicioMovilidad.semaforo(0).estado, 'justo');
  assert.equal(ServicioMovilidad.semaforo(-21).estado, 'pare');
  assert.equal(ServicioMovilidad.holgura(Hora.desdeTexto('22:07'), Hora.desdeTexto('22:00')), 7);
});

test('ServicioMovilidad: una clase cancelada no cuenta como última clase (HU-09)', () => {
  const { repo, laura, docente, hoy } = entorno();
  const mov = new ServicioMovilidad(repo);
  assert.equal(mov.ultimaClase(laura, hoy)?.id, 'BD-N2');
  new ServicioAvisos(repo).publicar(docente, { cursoId: 'BD-N2', tipo: 'cancelacion', fecha: hoy, mensaje: '' });
  assert.equal(mov.ultimaClase(laura, hoy)?.id, 'PS-N1');
  // Suba: 22:20 - 8 - 5 = 22:07; PS-N1 termina 21:30 -> 37 min de margen
  assert.equal(mov.semaforoDe(laura, hoy)?.holgura, 37);
});

test('ServicioAvisos: CA1 y reglas de publicación (HU-10)', () => {
  const { repo, laura, docente, hoy } = entorno();
  const s = new ServicioAvisos(repo);
  assert.throws(() => s.publicar(docente, { cursoId: 'PS-N1', tipo: 'cambio', fecha: hoy, salonNuevo: 'B-302', mensaje: '' }), /habitual/);
  assert.throws(() => s.publicar(docente, { cursoId: 'XX', tipo: 'cancelacion', fecha: hoy, mensaje: '' }), /tus cursos/);
  s.publicar(docente, { cursoId: 'PS-N1', tipo: 'cambio', fecha: hoy, salonNuevo: 'B-401', mensaje: 'Traigan portátil' });
  s.publicar(docente, { cursoId: 'PS-N1', tipo: 'cancelacion', fecha: hoy, mensaje: '' });
  const delCurso = repo.avisos.filter((a) => a.cursoId === 'PS-N1' && a.fecha === hoy);
  assert.equal(delCurso.length, 1, 'el aviso nuevo reemplaza al anterior del mismo día');
  assert.equal(s.deEstudiante(laura.cursos).length, 2);
  assert.equal(s.deEstudiante(['OTRO']).length, 0);
});

test('ServicioGrupos: crear, unirse, salir y cancelar (HU-04 a HU-06)', () => {
  const { repo, laura, andres, hoy } = entorno();
  const s = new ServicioGrupos(repo);
  const g = s.crear(laura, { zona: 'suba', horaSalida: '21:40', puntoEncuentro: 'Portería principal', cupo: 2 }, hoy);
  assert.equal(g.paraderoId, 'p1');
  s.unirse(andres, g.id);
  assert.equal(g.estaLleno, true);
  s.salir(andres, g.id);
  assert.equal(g.integrantes.length, 1);
  assert.throws(() => s.cancelar(andres, g.id), ErrorDeDominio);
  assert.throws(() => s.crear(laura, { zona: 'suba', horaSalida: '21:40', puntoEncuentro: 'Mi casa', cupo: 4 }, hoy), /campus/);
  s.cancelar(laura, g.id);
  assert.equal(s.activosDelDia(hoy).some((x) => x.id === g.id), false);
});

test('ServicioParaderos: calificar y ranking para Bienestar (HU-11, HU-12)', () => {
  const { repo, laura, hoy } = entorno();
  const s = new ServicioParaderos(repo);
  const ranking = s.ranking();
  assert.equal(ranking[0].paradero.id, 'p2');
  assert.equal(ranking[0].requiereAtencion, true);
  s.calificar(laura, 'p3', 5, '  Bien iluminado  ', hoy);
  assert.equal(s.calificacionesDe('p3').slice(-1)[0]?.comentario, 'Bien iluminado');
  assert.throws(() => s.calificar(laura, 'p3', 4, '', hoy), /esta semana/);
  assert.throws(() => s.calificar(laura, 'p1', 0, '', hoy), /estrellas/);
});

test('ServicioRutas: crear, validar y desactivar (HU-08)', () => {
  const { repo, hoy } = entorno();
  const s = new ServicioRutas(repo);
  const r = s.crear({ nombreZona: ' Fontibón ', codigo: 'f09', servicio: 'Ruta F09', paraderoId: 'p3', ultimoServicio: '22:15', caminataMin: 7, fuente: 'Consulta' }, hoy);
  assert.equal(r.zona, 'fontibon');
  assert.equal(r.codigo, 'F09');
  assert.equal(r.validacion, 'pendiente');
  assert.match(r.color, /^#[0-9A-F]{6}$/i);
  s.validar(r.id, hoy);
  assert.equal(r.estadoDato(hoy).nivel, 'validado');
  s.alternarActiva(r.id);
  assert.equal(new ServicioMovilidad(repo).rutaDeZona('fontibon'), undefined);
  assert.throws(() => s.crear({ nombreZona: 'X', codigo: 'X', servicio: 'X', paraderoId: 'p99', ultimoServicio: '22:00', caminataMin: 5, fuente: 'x' }, hoy), /paradero/);
});
