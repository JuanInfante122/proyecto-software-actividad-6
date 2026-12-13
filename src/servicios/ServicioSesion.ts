import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Usuario } from '../modelo/Usuario.js';
import type { Repositorio } from '../datos/Repositorio.js';

/** Ingreso con correo institucional contra el directorio simulado (HU-07, CA5). */
export class ServicioSesion {
  constructor(private readonly repo: Repositorio) {}

  usuarioActual(): Usuario | null {
    const correo = this.repo.correoEnSesion();
    return correo ? this.repo.usuario(correo) ?? null : null;
  }

  ingresar(correoDigitado: string): Usuario {
    const correo = correoDigitado.trim().toLowerCase();
    if (!Usuario.esCorreoInstitucional(correo)) {
      throw new ErrorDeDominio('Usa tu correo institucional, terminado en @' + Usuario.DOMINIO_INSTITUCIONAL + '.');
    }
    const u = this.repo.usuario(correo);
    if (!u) throw new ErrorDeDominio('Ese correo no está en el directorio de prueba. Elige una de las cuentas de demostración.');
    this.repo.iniciarSesion(u.correo);
    return u;
  }

  salir(): void { this.repo.cerrarSesion(); }
}
