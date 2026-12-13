import type { Aviso } from '../../modelo/Aviso.js';
import { AvisoCambioSalon } from '../../modelo/Aviso.js';
import type { GrupoSalida } from '../../modelo/GrupoSalida.js';
import { Hora } from '../../modelo/Hora.js';
import type { Ruta } from '../../modelo/Ruta.js';
import type { Estudiante } from '../../modelo/Usuario.js';
import type { Contexto } from '../Contexto.js';
import { Html } from '../Html.js';
import { Vista } from '../Vista.js';

const { esc, icono, plural } = Html;

/** Estado del horario de una ruta, traducido a texto y estilo. */
export function estadoHorario(r: Ruta, hoy: string): { cls: string; txt: string; nota: string; icono: string } {
  const e = r.estadoDato(hoy);
  if (e.nivel === 'validado') return { cls: 'ok', txt: 'Validado por Bienestar', nota: 'valida', icono: 'check' };
  if (e.nivel === 'desactualizado') return { cls: 'mal', txt: 'Desactualizado hace ' + e.dias + ' días', nota: 'vencida', icono: 'alerta' };
  return { cls: 'alerta', txt: 'Horario sin validar', nota: '', icono: 'info' };
}

/** Tarjeta de un aviso; la usan estudiantes y docentes. */
export function itemAviso(ctx: Contexto, a: Aviso, conRetirar = false): string {
  const c = ctx.repo.curso(a.cursoId);
  const s = a instanceof AvisoCambioSalon ? ctx.repo.salon(a.salonNuevo) : undefined;
  return '<li><div class="fila"><h3>' + esc(c ? c.nombre : a.cursoId) + '</h3>' +
    '<span class="estado ' + (a.claseSeDicta() ? 'alerta' : 'mal') + '">' + a.etiqueta + '</span></div>' +
    '<p class="meta">' + Html.fechaLarga(a.fecha) + '. Publicado a las ' + Html.horaDe(a.creado) + ' por ' + esc(ctx.nombreDe(a.autor)) + '.</p>' +
    (s ? '<p>Nuevo salón: <b>' + esc(s.id) + '</b>, bloque ' + esc(s.bloque) + ', piso ' + s.piso + '.</p><p class="indicacion">' + icono('pin') + '<span>' + esc(s.referencia) + '</span></p>' : '') +
    (a.mensaje ? '<p class="cita">' + esc(a.mensaje) + '</p>' : '') +
    (conRetirar ? '<div class="botones"><button type="button" class="boton pequeno peligro" data-retirar="' + esc(a.id) + '">Retirar aviso</button></div>' : '') +
    '</li>';
}

// ---------- INICIO ----------
export class VistaInicio extends Vista<Estudiante> {
  html(): string {
    const u = this.usuario;
    const hoy = this.hoy();
    const mov = this.ctx.movilidad;
    const ruta = mov.rutaDeZona(u.zona);
    const clases = mov.clasesDelDia(u, hoy);

    let letrero = '<p class="vacio">No hay una ruta activa para tu zona. Revisa la sección Rutas.</p>';
    const eventos: { t: Hora; cls: string; b: string; s: string }[] = clases.map(({ curso: c, aviso }) => {
      const cancelada = aviso !== undefined && !aviso.claseSeDicta();
      const cambio = aviso instanceof AvisoCambioSalon ? aviso : undefined;
      const sal = cambio ? cambio.salonNuevo : c.salon;
      return {
        t: c.inicio, cls: cancelada ? 'cancelada' : '', b: esc(c.nombre),
        s: cancelada ? 'Cancelada hoy' : (cambio ? 'Hoy en ' + esc(sal) + ', no en ' + esc(c.salon) : 'Salón ' + esc(sal)) + ', hasta las ' + c.fin.formato12(),
      };
    });

    if (ruta) {
      const limite = ruta.horaLimite();
      const s = mov.semaforoDe(u, hoy)!;
      const d = estadoHorario(ruta, hoy);
      const p = this.ctx.repo.paradero(ruta.paraderoId)!;
      letrero =
        '<section class="letrero" aria-labelledby="t-limite">' +
          '<div class="semaforo"><span class="luces" data-estado="' + s.estado + '" aria-hidden="true"><i></i><i></i><i></i></span>' + s.texto + '</div>' +
          '<p class="pre" id="t-limite">Sal del campus antes de las</p>' +
          '<p class="hora">' + Html.horaGrande(limite) + '</p>' +
          '<p class="ruta-linea">' + Html.codigoRuta(ruta) + 'Hacia ' + esc(ruta.nombreZona) + '</p>' +
          '<p class="detalle">El último bus pasa a las <b>' + ruta.ultimoServicio.formato12() + '</b> por ' + esc(p.nombre) + '. Son ' + ruta.caminataMin + ' minutos a pie, más 5 de margen.</p>' +
          '<p class="nota-dato ' + d.nota + '">' + icono(d.icono) +
            (d.nota === 'valida' ? '<span>Bienestar validó este horario el ' + Html.fechaCorta(ruta.fechaActualizacion) + '.</span>'
              : '<span>' + d.txt + '. Es un horario de prueba: confírmalo en la app oficial del transporte antes de salir.</span>') + '</p>' +
          '<div class="acciones"><a class="boton principal" href="#/grupos">Buscar grupo de salida</a><a class="boton secundario" href="#/rutas">Ver todas las rutas</a></div>' +
        '</section>';
      eventos.push({ t: limite, cls: 'clave', b: 'Hora límite de salida', s: 'Desde la portería principal' });
      eventos.push({ t: ruta.ultimoServicio, cls: 'bus', b: 'Último bus ' + esc(ruta.codigo), s: esc(p.nombre) });
    }
    eventos.sort((a, b) => a.t.totalMinutos - b.t.totalMinutos);

    return '<h1>Buenas noches, ' + esc(u.primerNombre) + '</h1>' +
      '<p class="sub">' + Html.fechaLarga(hoy) + '</p>' +
      clases.filter((x) => x.aviso).map(({ curso: c, aviso }) => '<div class="aviso-hoy ' + aviso!.tipo + '">' + icono('avisos') + '<p>' +
        (aviso instanceof AvisoCambioSalon
          ? '<b>' + esc(c.nombre) + '</b> cambia hoy al salón <b>' + esc(aviso.salonNuevo) + '</b>.'
          : '<b>' + esc(c.nombre) + '</b> se canceló hoy.') +
        ' <a href="#/avisos">Ver detalle</a></p></div>').join('') +
      letrero +
      '<h2>Tu noche</h2>' +
      '<ol class="noche">' + eventos.map((e) => '<li class="' + e.cls + '"><span class="t">' + e.t.formato12().replace(' ', '&nbsp;') + '</span><span class="punto"></span><span class="que"><b>' + e.b + '</b><span>' + e.s + '</span></span></li>').join('') + '</ol>';
  }
}

// ---------- AVISOS ----------
export class VistaAvisos extends Vista<Estudiante> {
  html(): string {
    const todos = this.ctx.avisos.deEstudiante(this.usuario.cursos);
    return '<h1>Avisos de clase</h1><p class="sub">Cancelaciones y cambios de salón que registran tus docentes.</p>' +
      (todos.length ? '<ul class="lista">' + todos.map((a) => itemAviso(this.ctx, a)).join('') + '</ul>'
        : '<p class="vacio">Tus clases no tienen avisos. Si un docente registra un cambio, aparecerá aquí y en Inicio.</p>');
  }
}

// ---------- RUTAS ----------
export class VistaRutas extends Vista<Estudiante> {
  html(): string {
    const zonas = [...new Map(this.ctx.movilidad.rutasActivas().map((r) => [r.zona, r.nombreZona])).entries()];
    return '<h1>Rutas de regreso</h1>' +
      '<p class="sub">La hora límite es el último bus menos la caminata hasta el paradero y 5 minutos de margen. En este prototipo los horarios son de prueba.</p>' +
      '<label class="campo"><span>Zona</span><select id="filtro-zona"><option value="">Todas las zonas</option>' +
      zonas.map(([z, n]) => '<option value="' + esc(z) + '"' + (z === this.usuario.zona ? ' selected' : '') + '>' + esc(n) + '</option>').join('') +
      '</select></label><ul class="lista tablero" id="lista-rutas" aria-live="polite"></ul>';
  }

  private filas(zona: string): string {
    const rutas = this.ctx.movilidad.rutasActivas(zona);
    if (!rutas.length) return '<li class="vacio">No hay rutas activas para esa zona.</li>';
    const hoy = this.hoy();
    return rutas.map((r) => {
      const p = this.ctx.repo.paradero(r.paraderoId)!;
      const d = estadoHorario(r, hoy);
      const prom = this.ctx.paraderos.resumen(p).promedio;
      return '<li><div class="salida">' + Html.codigoRuta(r) +
        '<div><div class="zona">' + esc(r.nombreZona) + '</div><span class="estado ' + d.cls + '">' + d.txt + '</span></div>' +
        '<div class="limite">' + r.horaLimite().formato12() + '<span>sal antes de</span></div></div>' +
        '<dl><dt>Último bus</dt><dd>' + r.ultimoServicio.formato12() + '</dd>' +
        '<dt>Paradero</dt><dd>' + esc(p.nombre) + ', ' + esc(Html.minuscula(p.referencia)) + '</dd>' +
        '<dt>A pie</dt><dd>' + r.caminataMin + ' minutos desde la portería</dd>' +
        '<dt>Seguridad</dt><dd>' + (prom === null ? 'Sin calificaciones' : prom.toFixed(1) + ' de 5, según estudiantes') + (p.iluminado ? '' : '. Poca iluminación') + '</dd>' +
        '<dt>Fuente</dt><dd>' + esc(r.fuente) + ', actualizado el ' + Html.fechaCorta(r.fechaActualizacion) + '</dd></dl></li>';
    }).join('');
  }

  protected override enlazar(): void {
    const sel = this.$<HTMLSelectElement>('#filtro-zona');
    const pintar = (): void => { this.$('#lista-rutas').innerHTML = this.filas(sel.value); };
    sel.onchange = pintar;
    pintar();
  }
}

// ---------- GRUPOS ----------
export class VistaGrupos extends Vista<Estudiante> {
  html(): string {
    const u = this.usuario;
    const activos = this.ctx.grupos.activosDelDia(this.hoy());
    const mios = activos.filter((g) => g.incluyeA(u.correo));
    const otros = activos.filter((g) => !g.incluyeA(u.correo));
    return '<h1>Grupos de salida</h1>' +
      '<p class="sub">Sal con otros estudiantes hacia el mismo paradero. El encuentro es dentro del campus y nadie comparte su ubicación.</p>' +
      '<button type="button" class="boton principal" id="nuevo-grupo">Crear grupo</button><div id="form-grupo-wrap"></div>' +
      '<h2>Mis grupos de hoy</h2>' +
      (mios.length ? '<ul class="lista">' + mios.map((g) => this.item(g)).join('') + '</ul>' : '<p class="vacio">Todavía no estás en ningún grupo. Únete a uno de la lista o crea el tuyo.</p>') +
      '<h2>Otros grupos de hoy</h2>' +
      (otros.length ? '<ul class="lista">' + otros.map((g) => this.item(g)).join('') + '</ul>' : '<p class="vacio">No hay más grupos por ahora.</p>');
  }

  private item(g: GrupoSalida): string {
    const u = this.usuario;
    const r = this.ctx.movilidad.rutaDeZona(g.zona) ?? this.ctx.repo.rutas.find((x) => x.zona === g.zona);
    const creador = g.esCreador(u.correo);
    const estoy = g.incluyeA(u.correo);
    const id = esc(g.id);
    return '<li><div class="fila"><h3>' + (r ? Html.codigoRuta(r) + ' ' : '') + 'Hacia ' + esc(this.ctx.movilidad.nombreZona(g.zona)) + '</h3>' +
      '<span class="estado ' + (g.estaLleno ? 'mal' : 'ok') + '">' + (g.estaLleno ? 'Grupo lleno' : plural(g.cuposLibres, 'cupo libre', 'cupos libres')) + '</span></div>' +
      '<p>Salen a las <b>' + g.horaSalida.formato12() + '</b> desde la ' + esc(Html.minuscula(g.puntoEncuentro)) + '.</p>' +
      '<p class="meta">' + g.integrantes.map((c) => esc(this.ctx.nombreDe(c))).join(', ') + '. Van a ' + esc(this.ctx.repo.paradero(g.paraderoId)?.nombre ?? '') + '.</p>' +
      '<div class="botones">' +
        (!estoy ? '<button type="button" class="boton pequeno principal" data-unirse="' + id + '"' + (g.estaLleno ? ' disabled' : '') + '>Unirme</button>' : '') +
        (estoy && !creador ? '<button type="button" class="boton pequeno" data-salir="' + id + '">Salir del grupo</button>' : '') +
        (creador ? '<button type="button" class="boton pequeno" data-editar="' + id + '">Editar</button><button type="button" class="boton pequeno peligro" data-cancelar="' + id + '">Cancelar grupo</button>' : '') +
      '</div></li>';
  }

  private formulario(g?: GrupoSalida): string {
    const zonas = [...new Map(this.ctx.movilidad.rutasActivas().map((r) => [r.zona, r])).values()];
    return '<form class="formulario" id="form-grupo"><h3>' + (g ? 'Editar grupo' : 'Nuevo grupo de salida') + '</h3>' +
      '<label class="campo"><span>Zona de destino</span><select name="zona">' + zonas.map((r) => '<option value="' + esc(r.zona) + '"' + (g && g.zona === r.zona ? ' selected' : '') + '>' + esc(r.nombreZona) + '</option>').join('') + '</select></label>' +
      '<div class="dos"><label class="campo"><span>Hora de salida</span><input type="time" name="hora" required value="' + (g ? g.horaSalida.aTexto() : '21:35') + '" min="18:00" max="23:30"></label>' +
      '<label class="campo"><span>Cupo máximo</span><input type="number" name="cupo" min="2" max="10" value="' + (g ? g.cupo : 5) + '" required></label></div>' +
      '<label class="campo"><span>Punto de encuentro</span><select name="punto">' + this.ctx.repo.puntosEncuentro.map((p) => '<option' + (g && g.puntoEncuentro === p ? ' selected' : '') + '>' + esc(p) + '</option>').join('') + '</select></label>' +
      '<p class="error" id="error-grupo" role="alert"></p>' +
      '<div class="botones"><button class="boton principal" type="submit">' + (g ? 'Guardar cambios' : 'Crear grupo') + '</button><button class="boton" type="button" id="cerrar-grupo">Cancelar</button></div></form>';
  }

  private abrir(g?: GrupoSalida): void {
    const wrap = this.$('#form-grupo-wrap');
    wrap.innerHTML = this.formulario(g);
    this.$<HTMLSelectElement>('#form-grupo select').focus();
    this.$('#cerrar-grupo').onclick = () => { wrap.innerHTML = ''; };
    this.$<HTMLFormElement>('#form-grupo').onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target as HTMLFormElement);
      const s = { zona: String(f.get('zona')), horaSalida: String(f.get('hora')), puntoEncuentro: String(f.get('punto')), cupo: parseInt(String(f.get('cupo')), 10) };
      this.ejecutar(() => {
        if (g) this.ctx.grupos.editar(this.usuario, g.id, s);
        else this.ctx.grupos.crear(this.usuario, s, this.hoy());
      }, g ? 'Cambios guardados.' : 'Grupo creado. Ya apareces como integrante.');
    };
  }

  protected override enlazar(): void {
    const u = this.usuario;
    this.$('#nuevo-grupo').onclick = () => this.abrir();
    this.$$('[data-unirse]').forEach((b) => {
      b.onclick = () => this.ejecutar(() => {
        const g = this.ctx.grupos.unirse(u, b.dataset.unirse!);
        this.ctx.app.notificar('Te uniste al grupo de las ' + g.horaSalida.formato12());
      });
    });
    this.$$('[data-salir]').forEach((b) => { b.onclick = () => this.ejecutar(() => this.ctx.grupos.salir(u, b.dataset.salir!), 'Saliste del grupo.'); });
    this.$$('[data-editar]').forEach((b) => { b.onclick = () => this.abrir(this.ctx.repo.grupo(b.dataset.editar!)); });
    this.$$('[data-cancelar]').forEach((b) => {
      b.onclick = () => {
        if (!this.confirmado(b, 'Confirmar cancelación')) return;
        this.ejecutar(() => this.ctx.grupos.cancelar(u, b.dataset.cancelar!), 'Grupo cancelado.');
      };
    });
  }
}

// ---------- PARADEROS ----------
export class VistaParaderos extends Vista<Estudiante> {
  html(): string {
    const hoy = this.hoy();
    return '<h1>Seguridad de paraderos</h1><p class="sub">Califica qué tan seguro te sentiste esperando el bus, de 1 (muy inseguro) a 5 (muy seguro). Puedes calificar cada paradero una vez por semana.</p>' +
      '<ul class="lista">' + this.ctx.repo.paraderos.map((p) => {
        const r = this.ctx.paraderos.resumen(p);
        const puede = this.ctx.paraderos.puedeCalificar(this.usuario, p.id, hoy);
        const id = esc(p.id);
        return '<li><div class="fila"><div><h3>' + esc(p.nombre) + '</h3><p class="meta">' + esc(p.referencia) + (p.iluminado ? '. Bien iluminado.' : '. Poca iluminación.') + '</p></div>' +
          '<div class="puntaje"><b>' + (r.promedio === null ? '–' : r.promedio.toFixed(1)) + '</b><div><div class="medidor"><span style="width:' + ((r.promedio ?? 0) * 20) + '%;background:' + Html.colorPuntaje(r.promedio) + '"></span></div><span class="sec">' + plural(r.total, 'calificación', 'calificaciones') + '</span></div></div></div>' +
          r.comentarios.slice(-2).map((c) => '<p class="cita">' + esc(c) + '</p>').join('') +
          (puede
            ? '<form class="calificar" data-paradero="' + id + '"><fieldset class="estrellas"><legend>Tu calificación para ' + esc(p.nombre) + '</legend>' +
                [5, 4, 3, 2, 1].map((n) => '<input type="radio" id="e-' + id + '-' + n + '" name="puntaje" value="' + n + '" aria-label="' + n + ' de 5"><label for="e-' + id + '-' + n + '" title="' + n + ' de 5">' + icono('estrella') + '</label>').join('') +
              '</fieldset><input name="comentario" maxlength="120" placeholder="¿Qué notaste? (opcional)" aria-label="Comentario opcional"><div><button class="boton pequeno principal" type="submit">Enviar calificación</button></div></form>'
            : '<p class="indicacion ok">' + icono('check') + '<span>Ya calificaste este paradero esta semana.</span></p>') +
          '</li>';
      }).join('') + '</ul>';
  }

  protected override enlazar(): void {
    this.$$<HTMLFormElement>('form.calificar').forEach((f) => {
      f.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(f);
        const puntaje = parseInt(String(fd.get('puntaje') ?? ''), 10);
        this.ejecutar(
          () => this.ctx.paraderos.calificar(this.usuario, f.dataset.paradero!, puntaje, String(fd.get('comentario') ?? ''), this.hoy()),
          'Calificación enviada. Gracias por avisar a los demás.',
        );
      };
    });
  }
}
