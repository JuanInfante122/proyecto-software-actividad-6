import { AlmacenamientoNavegador } from './datos/Almacenamiento.js';
import { Repositorio } from './datos/Repositorio.js';
import { Aplicacion } from './ui/Aplicacion.js';

/** Punto de entrada: arma las dependencias y arranca la aplicación. */
const raiz = document.getElementById('app');
if (raiz) {
  const repositorio = new Repositorio(new AlmacenamientoNavegador());
  new Aplicacion(raiz, repositorio).iniciar();
}
