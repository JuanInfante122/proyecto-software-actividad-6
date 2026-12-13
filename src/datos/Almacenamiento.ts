/**
 * Abstracción del lugar donde se guardan los datos (principio de inversión de
 * dependencias). El repositorio depende de esta interfaz y no del navegador, lo
 * que permite probarlo en Node y, en una versión futura, cambiarlo por una API.
 */
export interface Almacenamiento {
  leer(clave: string): string | null;
  escribir(clave: string, valor: string): void;
  borrar(clave: string): void;
}

/** Almacenamiento en memoria: se usa en las pruebas y como respaldo. */
export class AlmacenamientoEnMemoria implements Almacenamiento {
  private readonly datos = new Map<string, string>();
  leer(clave: string): string | null { return this.datos.get(clave) ?? null; }
  escribir(clave: string, valor: string): void { this.datos.set(clave, valor); }
  borrar(clave: string): void { this.datos.delete(clave); }
}

/**
 * Almacenamiento en el localStorage del navegador. Si el navegador lo bloquea
 * (modo privado o políticas), sigue funcionando en memoria durante la sesión.
 */
export class AlmacenamientoNavegador implements Almacenamiento {
  private readonly respaldo = new AlmacenamientoEnMemoria();

  constructor(private readonly storage: Storage | null = AlmacenamientoNavegador.detectar()) {}

  private static detectar(): Storage | null {
    try { return globalThis.localStorage ?? null; } catch { return null; }
  }

  leer(clave: string): string | null {
    try { return this.storage?.getItem(clave) ?? this.respaldo.leer(clave); } catch { return this.respaldo.leer(clave); }
  }
  escribir(clave: string, valor: string): void {
    this.respaldo.escribir(clave, valor);
    try { this.storage?.setItem(clave, valor); } catch { /* se conserva el respaldo en memoria */ }
  }
  borrar(clave: string): void {
    this.respaldo.borrar(clave);
    try { this.storage?.removeItem(clave); } catch { /* sin acción */ }
  }
}
