import { Vista } from '../Vista.js';

export class VistaAcerca extends Vista {
  static readonly VERSION = '2.0';

  html(): string {
    return '<h1>Acerca de ÚltimaRuta</h1>' +
      '<p class="sub">Versión ' + VistaAcerca.VERSION + ' del prototipo funcional, escrita en TypeScript con programación orientada a objetos (Actividad 6 del curso Proyecto de Software, Corporación Universitaria Iberoamericana). Elaborado por Juan Manuel Infante Quiroga.</p>' +
      '<ul class="lista">' +
        '<li><h3>Qué puedes hacer</h3><p>Enterarte de cancelaciones y cambios de salón, saber a qué hora salir para alcanzar el último bus de tu zona, salir en grupo desde un punto del campus y calificar la seguridad de los paraderos.</p></li>' +
        '<li><h3>Qué no hace todavía</h3><p>Los datos son de prueba y no se comparten entre dispositivos. Los horarios de transporte no son oficiales. No hay notificaciones, mapa ni ubicación en tiempo real.</p></li>' +
      '</ul>';
  }
}
