/** Error que se lanza cuando una operación viola una regla del negocio. */
export class ErrorDeDominio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorDeDominio';
  }
}
