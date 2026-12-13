import { ErrorDeDominio } from '../modelo/ErrorDeDominio.js';
import { Fecha } from '../modelo/Fecha.js';
import type { Usuario } from '../modelo/Usuario.js';
import type { Contexto } from './Contexto.js';

/**
 * Clase base de todas las pantallas (patrón Template Method).
 * Cada subclase define su HTML y, si lo necesita, cómo enlazar sus eventos.
 */
export abstract class Vista<U extends Usuario = Usuario> {
  /** Si es true, la pantalla usa el ancho amplio (tablas de administración). */
  readonly amplia: boolean = false;
  protected raiz!: HTMLElement;

  constructor(protected readonly ctx: Contexto, protected readonly usuario: U) {}

  /** HTML del contenido principal de la pantalla. */
  abstract html(): string;

  /** Conecta los eventos después de insertar el HTML. Por defecto no hace nada. */
  protected enlazar(): void { /* opcional en las subclases */ }

  montar(raiz: HTMLElement): void {
    this.raiz = raiz;
    this.enlazar();
  }

  protected hoy(): string { return Fecha.hoyISO(); }

  protected $<T extends Element = HTMLElement>(selector: string): T {
    const el = this.raiz.querySelector<T>(selector);
    if (!el) throw new Error('No se encontró ' + selector);
    return el;
  }

  protected $$<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(this.raiz.querySelectorAll<T>(selector));
  }

  /**
   * Ejecuta una acción del usuario. Si viola una regla del negocio, muestra el
   * motivo; si no, guarda el cambio, vuelve a dibujar y confirma.
   */
  protected ejecutar(accion: () => void, exito?: string): void {
    try {
      accion();
      this.ctx.app.refrescar();
      if (exito) this.ctx.app.notificar(exito);
    } catch (e) {
      if (e instanceof ErrorDeDominio) this.ctx.app.notificar(e.message, 'mal');
      else throw e;
    }
  }

  /** Botón de doble clic para acciones destructivas: el primero pide confirmar. */
  protected confirmado(boton: HTMLElement, textoConfirmar: string): boolean {
    if (boton.dataset.confirmar === '1') return true;
    boton.dataset.confirmar = '1';
    boton.textContent = textoConfirmar;
    return false;
  }
}
