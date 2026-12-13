import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Docente, Estudiante, FuncionarioBienestar, Usuario } from '../modelo/Usuario.js';
import type { Repositorio } from '../datos/Repositorio.js';
import { Contexto, type Anfitrion, type TipoMensaje } from './Contexto.js';
import { Html } from './Html.js';
import type { Vista } from './Vista.js';
import { VistaAcerca } from './vistas/VistaAcerca.js';
import { VistaAdminParaderos, VistaAdminRutas, VistaDatos } from './vistas/VistasBienestar.js';
import { VistaMisCursos, VistaNovedades } from './vistas/VistasDocente.js';
import { VistaAvisos, VistaGrupos, VistaInicio, VistaParaderos, VistaRutas } from './vistas/VistasEstudiante.js';

type FabricaVista = (ctx: Contexto, u: Usuario) => Vista | null;

/**
 * Controlador principal: enruta por el hash de la URL, arma el marco común
 * (barra de demostración, cabecera y navegación) y monta la vista del rol.
 */
export class Aplicacion implements Anfitrion {
  private static readonly CUENTAS_DEMO: ReadonlyArray<[string, string]> = [
    ['estudiante.demo@ibero.edu.co', 'Estudiante'],
    ['docente.demo@ibero.edu.co', 'Docente'],
    ['bienestar.demo@ibero.edu.co', 'Bienestar'],
  ];

  /** Registro de vistas: cada una solo se crea para el tipo de usuario correcto. */
  private static readonly VISTAS: Record<string, FabricaVista> = {
    inicio: (c, u) => (u instanceof Estudiante ? new VistaInicio(c, u) : null),
    avisos: (c, u) => (u instanceof Estudiante ? new VistaAvisos(c, u) : null),
    rutas: (c, u) => (u instanceof Estudiante ? new VistaRutas(c, u) : null),
    grupos: (c, u) => (u instanceof Estudiante ? new VistaGrupos(c, u) : null),
    paraderos: (c, u) => (u instanceof Estudiante ? new VistaParaderos(c, u) : null),
    novedades: (c, u) => (u instanceof Docente ? new VistaNovedades(c, u) : null),
    'mis-cursos': (c, u) => (u instanceof Docente ? new VistaMisCursos(c, u) : null),
    'admin-rutas': (c, u) => (u instanceof FuncionarioBienestar ? new VistaAdminRutas(c, u) : null),
    'admin-paraderos': (c, u) => (u instanceof FuncionarioBienestar ? new VistaAdminParaderos(c, u) : null),
    datos: (c, u) => (u instanceof FuncionarioBienestar ? new VistaDatos(c, u) : null),
    acerca: (c, u) => new VistaAcerca(c, u),
  };

  private readonly ctx: Contexto;

  constructor(private readonly raiz: HTMLElement, repo: Repositorio) {
    this.ctx = new Contexto(repo, this);
  }

  iniciar(): void {
    window.addEventListener('hashchange', () => this.refrescar());
    this.refrescar();
  }

  // ---------- Anfitrion ----------
  ir(vista: string): void { location.hash = '#/' + vista; }

  notificar(mensaje: string, tipo: TipoMensaje = ''): void {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const t = document.createElement('div');
    t.className = 'toast ' + tipo;
    t.setAttribute('role', 'status');
    t.textContent = mensaje;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('visible'));
    setTimeout(() => { t.classList.remove('visible'); setTimeout(() => t.remove(), 250); }, 3000);
  }

  refrescar(): void {
    const u = this.ctx.sesion.usuarioActual();
    if (!u) { this.pantallaIngreso(); return; }
    const pedida = location.hash.replace(/^#\/?/, '').split('?')[0];
    const destino = u.puedeVer(pedida) ? pedida : u.menu()[0].vista;
    const vista = Aplicacion.VISTAS[destino]?.(this.ctx, u);
    if (!vista) { this.ir(u.menu()[0].vista); return; }

    this.raiz.innerHTML = this.marco(u, destino, vista);
    const main = this.raiz.querySelector<HTMLElement>('main')!;
    vista.montar(main);
    this.enlazarMarco();
    window.scrollTo(0, 0);
    const h1 = main.querySelector('h1');
    if (h1) document.title = h1.textContent + ' | ÚltimaRuta';
  }

  // ---------- marco común ----------
  private marco(u: Usuario, activa: string, vista: Vista): string {
    const menu = u.menu();
    const amplio = vista.amplia;
    return '<div class="demo" role="region" aria-label="Modo demostración">' +
        '<span><b>Modo demostración.</b> Los datos son simulados y solo existen en este navegador.</span>' +
        '<span>Ver como <span class="segmentado">' +
          Aplicacion.CUENTAS_DEMO.map(([c, n]) => '<button type="button" data-cambiar="' + c + '" aria-pressed="' + (u.correo === c) + '">' + n + '</button>').join('') +
        '</span></span>' +
      '</div>' +
      '<header class="cabecera' + (amplio ? ' amplio' : '') + '">' +
        '<a class="marca" href="#/' + menu[0].vista + '">' + Html.LOGO + 'ÚltimaRuta</a>' +
        '<div class="usuario"><span>' + Html.esc(u.nombre) + '</span><a href="#/acerca">Acerca</a><button type="button" id="salir">Salir</button></div>' +
      '</header>' +
      '<main id="contenido"' + (amplio ? ' class="amplio"' : '') + '>' + vista.html() + '</main>' +
      '<nav class="navegacion" aria-label="Secciones">' +
        menu.map((m) => '<a href="#/' + m.vista + '"' + (m.vista === activa ? ' aria-current="page"' : '') + '>' + Html.icono(m.icono) + m.texto + '</a>').join('') +
      '</nav>';
  }

  private enlazarMarco(): void {
    const salir = this.raiz.querySelector<HTMLButtonElement>('#salir');
    if (salir) salir.onclick = () => { this.ctx.sesion.salir(); this.irAlInicio(); };
    this.raiz.querySelectorAll<HTMLButtonElement>('[data-cambiar]').forEach((b) => {
      b.onclick = () => {
        this.ctx.repo.iniciarSesion(b.dataset.cambiar!);
        this.irAlInicio();
        this.notificar('Ahora ves la aplicación como ' + this.ctx.nombreDe(b.dataset.cambiar!) + '.');
      };
    });
  }

  private irAlInicio(): void {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    this.refrescar();
  }

  // ---------- ingreso (HU-07) ----------
  private pantallaIngreso(): void {
    const dominio = Usuario.DOMINIO_INSTITUCIONAL;
    this.raiz.innerHTML =
      '<main class="ingreso">' +
        '<span class="marca">' + Html.LOGO + 'ÚltimaRuta</span>' +
        '<p class="sub">Avisos de clase, hora límite para alcanzar tu bus y paraderos calificados por otros estudiantes de la jornada nocturna.</p>' +
        '<form id="form-ingreso" novalidate>' +
          '<label class="campo"><span>Correo institucional</span>' +
          '<input id="correo" type="email" autocomplete="username" placeholder="nombre@' + dominio + '" required aria-describedby="error-ingreso"></label>' +
          '<p class="error" id="error-ingreso" role="alert"></p>' +
          '<button class="boton principal ancho" type="submit">Ingresar</button>' +
        '</form>' +
        '<section class="demo-cuentas" aria-labelledby="t-demo"><h2 id="t-demo">Cuentas de demostración</h2>' +
          this.ctx.repo.usuarios.map((u) => '<button type="button" data-demo="' + Html.esc(u.correo) + '">' + Html.esc(u.nombre) + '<span>' + u.etiquetaRol + '</span></button>').join('') +
        '</section>' +
        '<p class="ayuda">Prototipo académico. El ingreso solo comprueba que el correo sea @' + dominio + ' y esté en el directorio de prueba. No usa contraseñas.</p>' +
      '</main>';
    const input = this.raiz.querySelector<HTMLInputElement>('#correo')!;
    this.raiz.querySelector<HTMLFormElement>('#form-ingreso')!.onsubmit = (e) => {
      e.preventDefault();
      try {
        this.ctx.sesion.ingresar(input.value);
        this.irAlInicio();
      } catch (err) {
        if (!(err instanceof ErrorDeDominio)) throw err;
        this.raiz.querySelector('#error-ingreso')!.textContent = err.message;
        input.focus();
      }
    };
    this.raiz.querySelectorAll<HTMLButtonElement>('[data-demo]').forEach((b) => {
      b.onclick = () => { this.ctx.sesion.ingresar(b.dataset.demo!); this.irAlInicio(); };
    });
  }
}
