import { Hora } from '../modelo/Hora.js';
import type { Ruta } from '../modelo/Ruta.js';

/** Utilidades de presentación: escape de HTML, íconos y formatos de fecha. */
export class Html {
  private constructor() { /* clase de utilidades estáticas */ }

  /** Escapa texto para insertarlo en HTML sin riesgo de inyección (XSS). */
  static esc(t: unknown): string {
    return String(t ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  private static readonly ICONOS: Record<string, string> = {
    inicio: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    avisos: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    rutas: '<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 11h14"/><path d="M8 20.5l1-3M16 20.5l-1-3"/><circle cx="8.5" cy="14.3" r=".6"/><circle cx="15.5" cy="14.3" r=".6"/>',
    grupos: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.4c2.4 0 4.2 1.6 4.7 4.1"/>',
    paraderos: '<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    novedades: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="m10 14 4 3M14 14l-4 3"/>',
    cursos: '<path d="M4 5.5h6a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H4z"/><path d="M20 5.5h-6a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2h6z"/>',
    datos: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.3 12.3 2.5 2.5 5-5"/>',
    alerta: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17v.1"/>',
    estrella: '<path d="m12 3.8 2.5 5.3 5.7.6-4.3 3.9 1.2 5.7L12 16.4l-5.1 2.9 1.2-5.7-4.3-3.9 5.7-.6z" fill="currentColor"/>',
  };

  static readonly LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="13.5" y="17" width="5" height="13" rx="1" fill="#8a99b0"/><rect x="3" y="2" width="26" height="18" rx="5" fill="#f5f7fa"/><circle cx="10" cy="11" r="3" fill="#e5574c"/><circle cx="16" cy="11" r="3" fill="#f5b83d"/><circle cx="22" cy="11" r="3" fill="#3dbe7a"/></svg>';

  static icono(nombre: string, clase = ''): string {
    return '<svg class="icono ' + clase + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (Html.ICONOS[nombre] ?? '') + '</svg>';
  }

  /** Distintivo de color de una ruta. El color ya fue validado por la clase Ruta. */
  static codigoRuta(r: Ruta): string {
    return '<span class="ruta" style="background:' + Html.esc(r.color) + '">' + Html.esc(r.etiqueta) + '</span>';
  }

  static plural(n: number, uno: string, varios: string): string { return n + ' ' + (n === 1 ? uno : varios); }

  static minuscula(t: string): string { return t.charAt(0).toLowerCase() + t.slice(1); }

  private static fecha(iso: string): Date {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  static fechaLarga(iso: string): string {
    const t = Html.fecha(iso).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  static fechaCorta(iso: string): string {
    return Html.fecha(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  static horaDe(isoFechaHora: string): string {
    return new Date(isoFechaHora).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  }

  /** Hora grande del letrero, con el sufijo "p. m." en tamaño menor. */
  static horaGrande(h: Hora): string {
    const t = h.formato12();
    const i = t.indexOf(' ');
    return t.slice(0, i) + '<small>' + t.slice(i + 1) + '</small>';
  }

  static colorPuntaje(p: number | null): string {
    if (p === null) return 'var(--noche-3)';
    return p < 3 ? 'var(--pare)' : p < 4 ? 'var(--justo)' : 'var(--siga)';
  }
}
