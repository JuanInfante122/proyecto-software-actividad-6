import { Ruta } from '../../modelo/Ruta.js';
import type { FuncionarioBienestar } from '../../modelo/Usuario.js';
import { Html } from '../Html.js';
import { Vista } from '../Vista.js';
import { estadoHorario } from './VistasEstudiante.js';

const { esc, icono, plural } = Html;

// ---------- RUTAS Y HORARIOS (HU-08) ----------
export class VistaAdminRutas extends Vista<FuncionarioBienestar> {
  override readonly amplia = true;

  html(): string {
    const hoy = this.hoy();
    return '<h1>Rutas y horarios</h1><p class="sub">Registra el último bus de cada ruta con su fuente. Solo las rutas validadas se muestran como confiables, y las que llevan más de ' + Ruta.DIAS_DATO_VIGENTE + ' días sin revisión se marcan como desactualizadas.</p>' +
      '<button type="button" class="boton principal" id="nueva-ruta">Agregar ruta</button><div id="form-ruta-wrap"></div>' +
      '<div class="tabla-wrap"><table><thead><tr><th>Ruta</th><th>Último bus</th><th>A pie</th><th>Hora límite</th><th>Estado del horario</th><th><span hidden>Acciones</span></th></tr></thead><tbody>' +
      this.ctx.repo.rutas.map((r) => {
        const e = estadoHorario(r, hoy);
        const id = esc(r.id);
        return '<tr class="' + (r.activa ? '' : 'inactiva') + '"><td>' + Html.codigoRuta(r) + ' <b>' + esc(r.nombreZona) + '</b><div class="meta">' + esc(r.servicio) + '</div></td>' +
          '<td class="num">' + r.ultimoServicio.formato12() + '</td><td class="nowrap">' + r.caminataMin + ' min</td><td class="num">' + r.horaLimite().formato12() + '</td>' +
          '<td><span class="estado ' + e.cls + '">' + e.txt + '</span><div class="meta">' + esc(r.fuente) + ', ' + Html.fechaCorta(r.fechaActualizacion) + '</div></td>' +
          '<td><div class="botones" style="margin:0">' + (r.validacion !== 'validado' ? '<button type="button" class="boton pequeno principal" data-validar="' + id + '">Validar</button>' : '') +
          '<button type="button" class="boton pequeno" data-editar-ruta="' + id + '">Editar</button>' +
          '<button type="button" class="boton pequeno" data-activar="' + id + '">' + (r.activa ? 'Desactivar' : 'Activar') + '</button></div></td></tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  private formulario(r?: Ruta): string {
    return '<form class="formulario" id="form-ruta"><h3>' + (r ? 'Editar ruta' : 'Nueva ruta') + '</h3>' +
      '<div class="dos"><label class="campo"><span>Zona</span><input name="nombreZona" required value="' + esc(r?.nombreZona ?? '') + '" placeholder="Por ejemplo: Fontibón"></label>' +
      '<label class="campo"><span>Código de la ruta</span><input name="codigo" required maxlength="5" value="' + esc(r?.codigo ?? '') + '" placeholder="F09"></label></div>' +
      '<label class="campo"><span>Nombre del servicio</span><input name="servicio" required value="' + esc(r?.servicio ?? '') + '"></label>' +
      '<label class="campo"><span>Paradero</span><select name="paradero">' + this.ctx.repo.paraderos.map((p) => '<option value="' + esc(p.id) + '"' + (r && r.paraderoId === p.id ? ' selected' : '') + '>' + esc(p.nombre) + '</option>').join('') + '</select></label>' +
      '<div class="dos"><label class="campo"><span>Último bus</span><input type="time" name="ultimo" required value="' + (r ? r.ultimoServicio.aTexto() : '22:00') + '"></label>' +
      '<label class="campo"><span>Minutos a pie desde la portería</span><input type="number" name="caminata" min="0" max="60" required value="' + (r ? r.caminataMin : 5) + '"></label></div>' +
      '<label class="campo"><span>Fuente del horario</span><input name="fuente" required value="' + esc(r?.fuente ?? '') + '" placeholder="Dónde y cuándo se consultó"></label>' +
      '<p class="ayuda">Al guardar, la ruta queda sin validar con la fecha de hoy hasta que la revises.</p>' +
      '<div class="botones"><button class="boton principal" type="submit">Guardar ruta</button><button class="boton" type="button" id="cerrar-ruta">Cancelar</button></div></form>';
  }

  private abrir(r?: Ruta): void {
    const wrap = this.$('#form-ruta-wrap');
    wrap.innerHTML = this.formulario(r);
    this.$<HTMLInputElement>('#form-ruta input').focus();
    this.$('#cerrar-ruta').onclick = () => { wrap.innerHTML = ''; };
    this.$<HTMLFormElement>('#form-ruta').onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target as HTMLFormElement);
      const cambios = {
        nombreZona: String(f.get('nombreZona')), codigo: String(f.get('codigo')), servicio: String(f.get('servicio')),
        paraderoId: String(f.get('paradero')), ultimoServicio: String(f.get('ultimo')),
        caminataMin: parseInt(String(f.get('caminata')), 10), fuente: String(f.get('fuente')),
      };
      this.ejecutar(() => {
        if (r) this.ctx.rutas.editar(r.id, cambios, this.hoy());
        else this.ctx.rutas.crear(cambios, this.hoy());
      }, 'Ruta guardada. Queda sin validar hasta que la revises.');
    };
  }

  protected override enlazar(): void {
    this.$('#nueva-ruta').onclick = () => this.abrir();
    this.$$('[data-editar-ruta]').forEach((x) => { x.onclick = () => this.abrir(this.ctx.repo.ruta(x.dataset.editarRuta!)); });
    this.$$('[data-validar]').forEach((x) => {
      x.onclick = () => this.ejecutar(() => {
        const r = this.ctx.rutas.validar(x.dataset.validar!, this.hoy());
        this.ctx.app.notificar('Ruta ' + r.etiqueta + ' validada.');
      });
    });
    this.$$('[data-activar]').forEach((x) => { x.onclick = () => this.ejecutar(() => this.ctx.rutas.alternarActiva(x.dataset.activar!)); });
  }
}

// ---------- PARADEROS POR ATENDER ----------
export class VistaAdminParaderos extends Vista<FuncionarioBienestar> {
  html(): string {
    return '<h1>Paraderos por atender</h1><p class="sub">De menor a mayor calificación, para priorizar acciones con Vigilancia. Los que tienen menos de 3 requieren atención.</p>' +
      '<ul class="lista">' + this.ctx.paraderos.ranking().map((f) => '<li><div class="fila"><div><h3>' + esc(f.paradero.nombre) + '</h3><p class="meta">' + esc(f.paradero.referencia) + '. ' + plural(f.total, 'calificación', 'calificaciones') + '.</p></div>' +
        '<div class="puntaje"><b>' + (f.promedio === null ? '–' : f.promedio.toFixed(1)) + '</b><div class="medidor"><span style="width:' + ((f.promedio ?? 0) * 20) + '%;background:' + Html.colorPuntaje(f.promedio) + '"></span></div></div></div>' +
        (f.requiereAtencion ? '<p class="indicacion mal">' + icono('alerta') + '<span>Requiere atención: promedio menor a 3.</span></p>' : '') +
        f.comentarios.map((c) => '<p class="cita">' + esc(c) + '</p>').join('') + '</li>').join('') + '</ul>';
  }
}

// ---------- DATOS ----------
export class VistaDatos extends Vista<FuncionarioBienestar> {
  html(): string {
    return '<h1>Datos del prototipo</h1>' +
      '<p class="sub">Toda la información de esta demostración se guarda en el almacenamiento de este navegador.</p>' +
      '<ul class="lista">' +
        '<li><h3>Qué significa</h3><p>Lo que registra un docente o Bienestar lo ven los estudiantes <b>solo en este mismo navegador</b>. Para compartir datos entre celulares y computadores hace falta un servidor, previsto para una versión futura.</p></li>' +
        '<li><h3>Llevar los datos a otro equipo</h3><p>Exporta un archivo y luego impórtalo en el otro navegador. Antes de aceptarlo, la aplicación revisa que cada registro cumpla las reglas del negocio.</p><div class="botones"><button type="button" class="boton" id="exportar">Exportar datos</button><label class="boton" for="importar">Importar datos</label><input type="file" id="importar" accept="application/json" hidden></div></li>' +
        '<li><h3>Volver al inicio de la demostración</h3><p>Borra los cambios y carga otra vez los datos de prueba.</p><div class="botones"><button type="button" class="boton peligro" id="reiniciar">Restablecer datos de demostración</button></div></li>' +
      '</ul>';
  }

  protected override enlazar(): void {
    this.$('#exportar').onclick = () => {
      const blob = new Blob([this.ctx.repo.exportar()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ultimaruta-datos-' + this.hoy() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      this.ctx.app.notificar('Datos exportados.');
    };
    this.$<HTMLInputElement>('#importar').onchange = (e) => {
      const archivo = (e.target as HTMLInputElement).files?.[0];
      if (!archivo) return;
      void archivo.text().then((t) => {
        try {
          this.ctx.repo.importar(t);
          this.ctx.app.refrescar();
          this.ctx.app.notificar('Datos importados.');
        } catch (err) {
          this.ctx.app.notificar('No se pudo importar el archivo: ' + (err as Error).message, 'mal');
        }
      });
    };
    this.$('#reiniciar').onclick = (e) => {
      const b = e.currentTarget as HTMLElement;
      if (!this.confirmado(b, 'Confirmar: borrar mis cambios')) return;
      this.ejecutar(() => this.ctx.repo.reiniciar(), 'Datos de demostración restablecidos.');
    };
  }
}
