import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Fecha } from '../modelo/Fecha.js';
import { Ruta, type CambiosRuta } from '../modelo/Ruta.js';
import { Repositorio } from '../datos/Repositorio.js';

/** Administración de rutas por parte de Bienestar Universitario (HU-08). */
export class ServicioRutas {
  constructor(private readonly repo: Repositorio) {}

  crear(cambios: CambiosRuta, hoy: string = Fecha.hoyISO()): Ruta {
    this.verificarParadero(cambios.paraderoId);
    const r = new Ruta({
      ...ServicioRutas.normalizar(cambios),
      id: Repositorio.nuevoId('r'),
      zona: Ruta.claveZona(cambios.nombreZona),
      color: Ruta.COLORES[this.repo.rutas.length % Ruta.COLORES.length],
      fechaActualizacion: hoy,
      validacion: 'pendiente',
      activa: true,
    });
    this.repo.agregarRuta(r);
    return r;
  }

  editar(id: string, cambios: CambiosRuta, hoy: string = Fecha.hoyISO()): Ruta {
    this.verificarParadero(cambios.paraderoId);
    const r = this.buscar(id);
    r.actualizar(ServicioRutas.normalizar(cambios), hoy);
    this.repo.guardar();
    return r;
  }

  validar(id: string, hoy: string = Fecha.hoyISO()): Ruta {
    const r = this.buscar(id);
    r.validarHorario(hoy);
    this.repo.guardar();
    return r;
  }

  alternarActiva(id: string): Ruta {
    const r = this.buscar(id);
    r.alternarActiva();
    this.repo.guardar();
    return r;
  }

  private static normalizar(c: CambiosRuta): CambiosRuta {
    return {
      nombreZona: c.nombreZona.trim(), codigo: c.codigo.trim().toUpperCase(), servicio: c.servicio.trim(),
      paraderoId: c.paraderoId, ultimoServicio: c.ultimoServicio, caminataMin: c.caminataMin, fuente: c.fuente.trim(),
    };
  }

  private verificarParadero(id: string): void {
    if (!this.repo.paradero(id)) throw new ErrorDeDominio('El paradero no existe.');
  }

  private buscar(id: string): Ruta {
    const r = this.repo.ruta(id);
    if (!r) throw new ErrorDeDominio('La ruta no existe.');
    return r;
  }
}
