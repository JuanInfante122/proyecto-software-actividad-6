import type { TipoAviso } from '../../modelo/Aviso.js';
import type { Curso } from '../../modelo/Campus.js';
import { Estudiante, type Docente } from '../../modelo/Usuario.js';
import { Html } from '../Html.js';
import { Vista } from '../Vista.js';
import { itemAviso } from './VistasEstudiante.js';

const { esc, plural } = Html;

// ---------- NOVEDADES (HU-10) ----------
export class VistaNovedades extends Vista<Docente> {
  private cursos(): Curso[] {
    return this.usuario.cursos.map((id) => this.ctx.repo.curso(id)).filter((c): c is Curso => c !== undefined);
  }

  html(): string {
    const hoy = this.hoy();
    const mis = this.ctx.avisos.publicadosPor(this.usuario);
    return '<h1>Avisar a tus estudiantes</h1><p class="sub">El aviso aparece de inmediato en la aplicación de los estudiantes del curso. En este prototipo se ve cambiando a "Estudiante" en la barra de demostración.</p>' +
      '<form class="formulario" id="form-aviso">' +
        '<label class="campo"><span>Curso</span><select name="curso">' + this.cursos().map((c) => '<option value="' + esc(c.id) + '">' + esc(c.nombre) + ', ' + c.inicio.formato12() + '</option>').join('') + '</select></label>' +
        '<div class="campo"><span>Qué pasa con la clase</span><div class="opciones">' +
          '<label><input type="radio" name="tipo" value="cambio" checked> Cambia de salón</label>' +
          '<label><input type="radio" name="tipo" value="cancelacion"> Se cancela</label></div></div>' +
        '<label class="campo" id="campo-salon"><span>Nuevo salón</span><select name="salon">' + this.ctx.repo.salones.map((s) => '<option value="' + esc(s.id) + '">' + esc(s.descripcion()) + '</option>').join('') + '</select></label>' +
        '<label class="campo"><span>Fecha</span><input type="date" name="fecha" value="' + hoy + '" min="' + hoy + '" required></label>' +
        '<label class="campo"><span>Mensaje para el grupo (opcional)</span><input name="mensaje" maxlength="140" placeholder="Por ejemplo: traigan el portátil"></label>' +
        '<div class="botones"><button class="boton principal ancho" type="submit">Publicar aviso</button></div>' +
      '</form>' +
      '<h2>Avisos publicados</h2>' +
      (mis.length ? '<ul class="lista">' + mis.map((a) => itemAviso(this.ctx, a, true)).join('') + '</ul>' : '<p class="vacio">Aún no has publicado avisos.</p>');
  }

  protected override enlazar(): void {
    const f = this.$<HTMLFormElement>('#form-aviso');
    const tipoActual = (): string => (f.querySelector<HTMLInputElement>('input[name=tipo]:checked')?.value ?? 'cambio');
    const sync = (): void => { this.$('#campo-salon').hidden = tipoActual() !== 'cambio'; };
    this.$$<HTMLInputElement>('input[name=tipo]').forEach((r) => { r.onchange = sync; });
    sync();
    f.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const tipo = String(fd.get('tipo')) as TipoAviso;
      this.ejecutar(() => this.ctx.avisos.publicar(this.usuario, {
        cursoId: String(fd.get('curso')), tipo, fecha: String(fd.get('fecha')),
        salonNuevo: tipo === 'cambio' ? String(fd.get('salon')) : undefined,
        mensaje: String(fd.get('mensaje') ?? ''),
      }), 'Aviso publicado.');
    };
    this.$$('[data-retirar]').forEach((b) => {
      b.onclick = () => this.ejecutar(() => this.ctx.avisos.retirar(this.usuario, b.dataset.retirar!), 'Aviso retirado.');
    });
  }
}

// ---------- MIS CURSOS ----------
export class VistaMisCursos extends Vista<Docente> {
  html(): string {
    const cursos = this.usuario.cursos.map((id) => this.ctx.repo.curso(id)).filter((c): c is Curso => c !== undefined);
    return '<h1>Mis cursos nocturnos</h1><ul class="lista">' + cursos.map((c) => {
      const n = this.ctx.repo.usuarios.filter((x) => x instanceof Estudiante && x.estaInscritoEn(c.id)).length;
      return '<li><div class="fila"><h3>' + esc(c.nombre) + '</h3><span class="sec">' + esc(c.id) + '</span></div>' +
        '<p>' + c.inicio.formato12() + ' a ' + c.fin.formato12() + ' en el salón ' + esc(c.salon) + '.</p><p class="meta">' + plural(n, 'estudiante inscrito', 'estudiantes inscritos') + ' en la demostración.</p></li>';
    }).join('') + '</ul>';
  }
}
