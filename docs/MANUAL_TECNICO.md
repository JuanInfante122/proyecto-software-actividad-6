# Manual técnico de ÚltimaRuta 2.0

**Autor:** Juan Manuel Infante Quiroga
**Curso:** Proyecto de Software, Corporación Universitaria Iberoamericana
**Versión del software:** 2.0 (TypeScript orientado a objetos)
**Fecha:** diciembre de 2026

## 1. Propósito y alcance

Este manual describe cómo está construido el prototipo funcional de ÚltimaRuta en su versión 2.0, cómo se compila, se prueba y se publica, y cómo se extiende. Está dirigido a quien mantenga o continúe el desarrollo. El manual de uso para estudiantes, docentes y Bienestar está en el documento de la Actividad 4 y en la pantalla "Acerca" de la aplicación.

## 2. Requisitos del entorno

| Herramienta | Versión mínima | Uso |
|---|---|---|
| Node.js | 22 | Compilar y ejecutar pruebas |
| npm | 10 | Instalar TypeScript y los tipos de Node |
| TypeScript | 5.9 (se instala con `npm install`) | Compilador |
| Navegador | Chrome, Edge, Firefox o Safari actualizados | Ejecutar la aplicación |
| Python 3 (opcional) | 3.8 | Servidor HTTP local |

No hay dependencias de ejecución: el sitio publicado solo contiene HTML, CSS, fuentes y el JavaScript que genera el compilador.

## 3. Instalación, compilación y ejecución

```bash
git clone https://github.com/JuanInfante122/proyecto-software-actividad-6.git
cd proyecto-software-actividad-6
npm install          # instala typescript y @types/node
npm run build        # compila src/ -> dist/
python3 -m http.server 8080
```

La aplicación queda en http://localhost:8080. Como el navegador carga `dist/main.js` con `<script type="module">`, la página debe servirse por HTTP.

Configuración del compilador (`tsconfig.json`), con las opciones que más influyen en la calidad:

| Opción | Valor | Efecto |
|---|---|---|
| `strict` | `true` | Activa todas las verificaciones estrictas, entre ellas `strictNullChecks` |
| `noImplicitOverride` | `true` | Obliga a marcar con `override` los métodos que se redefinen |
| `noUnusedLocals`, `noUnusedParameters` | `true` | Impide dejar variables o parámetros sin uso |
| `target`, `module` | `ES2020` | JavaScript moderno que los navegadores actuales ejecutan sin transformación adicional |
| `moduleResolution` | `Bundler` | Permite importar con la extensión `.js`, que es la que el navegador necesita |

## 4. Arquitectura

### 4.1 Capas

| Capa | Carpeta | Responsabilidad | Depende de |
|---|---|---|---|
| Modelo | `src/modelo` | Entidades, objetos de valor y reglas del negocio | Nada |
| Datos | `src/datos` | Guardar y cargar el estado; convertir JSON en objetos | Modelo |
| Servicios | `src/servicios` | Casos de uso que combinan varias entidades | Modelo y datos |
| Interfaz | `src/ui` | Pantallas, navegación y eventos del navegador | Las tres anteriores |

Las capas de modelo, datos y servicios no usan el DOM. Por eso las pruebas corren en Node sin navegador, y la persistencia puede cambiarse por un servidor sin tocar las reglas.

### 4.2 Diagramas de clases

- Modelo de dominio completo: `docs/diagramas/clases-dominio.png` (fuente Mermaid en `clases-dominio.mmd`). El mismo modelo dividido en dos vistas legibles: `clases-dominio-usuarios-avisos.png` y `clases-dominio-movilidad.png`.
- Arquitectura (datos, servicios e interfaz): `docs/diagramas/clases-arquitectura.png` (fuente en `clases-arquitectura.mmd`).

GitHub dibuja los archivos `.mmd` incluidos en bloques `mermaid`; las imágenes PNG y SVG se generaron con la librería Mermaid 11.

### 4.3 Correspondencia con el prototipo de la Actividad 4

| Archivo de la versión 1.1 (JavaScript) | Clases de la versión 2.0 (TypeScript) |
|---|---|
| `js/logic.js` (funciones puras) | `Hora`, `Fecha`, `Ruta`, `Usuario`, `Calificacion`, `GrupoSalida`, `ServicioAvisos`, `ServicioMovilidad` |
| `js/data.js` (datos de prueba) | `Semilla`, `EsquemaDatos` |
| `js/store.js` (localStorage) | `Almacenamiento`, `AlmacenamientoNavegador`, `AlmacenamientoEnMemoria`, `Repositorio` |
| `js/app.js` (interfaz, 562 líneas) | `Aplicacion`, `Contexto`, `Html`, `Vista` y 11 subclases de vista |
| `tests/logic.test.js` (12 pruebas) | `tests/modelo.test.ts` y `tests/servicios.test.ts` (27 pruebas) |

## 5. Descripción de las clases

### 5.1 Modelo

| Clase | Tipo | Responsabilidad |
|---|---|---|
| `ErrorDeDominio` | Clase (extiende `Error`) | Señala que una operación viola una regla del negocio; la interfaz muestra su mensaje al usuario |
| `Hora` | Objeto de valor inmutable | Hora del día en minutos; resta, diferencia y formato de 12 horas |
| `Fecha` | Utilidades estáticas | Fecha ISO de hoy, días entre fechas y semana ISO |
| `Usuario` | Abstracta | Correo institucional, nombre, menú permitido; fábrica `desdeDatos` |
| `Estudiante`, `Docente`, `FuncionarioBienestar` | Subclases de `Usuario` | Menú y datos propios de cada rol |
| `Curso`, `Salon`, `Paradero` | Entidades | Datos del campus |
| `Ruta` | Entidad | Hora límite de salida, estado del horario, validación y edición |
| `Aviso` | Abstracta | Novedad de clase; fábrica `desdeDatos` |
| `AvisoCambioSalon`, `AvisoCancelacion` | Subclases de `Aviso` | Cada una sabe si la clase se dicta y cómo se rotula |
| `GrupoSalida` | Entidad | Cupo, integrantes y reglas para unirse, salir, editar y cancelar |
| `Calificacion` | Entidad | Puntaje de 1 a 5, promedio y regla de una calificación semanal |

### 5.2 Datos

| Clase o tipo | Responsabilidad |
|---|---|
| `EsquemaDatos` | Interfaz con la forma del JSON guardado y exportado |
| `Semilla` | Datos de demostración simulados |
| `Almacenamiento` | Interfaz con `leer`, `escribir` y `borrar` |
| `AlmacenamientoNavegador` | Implementación sobre `localStorage`, con respaldo en memoria si el navegador lo bloquea |
| `AlmacenamientoEnMemoria` | Implementación para pruebas |
| `Repositorio` | Hidrata objetos del dominio, los consulta y persiste; exporta, importa y reinicia |

### 5.3 Servicios

| Clase | Historias | Operaciones principales |
|---|---|---|
| `ServicioSesion` | HU-07 | `ingresar`, `usuarioActual`, `salir` |
| `ServicioMovilidad` | HU-01 a HU-03, HU-09 | `rutaDeZona`, `clasesDelDia`, `ultimaClase`, `semaforo`, `semaforoDe` |
| `ServicioAvisos` | HU-09, HU-10 | `paraEstudiante`, `publicar`, `retirar` |
| `ServicioGrupos` | HU-04 a HU-06 | `crear`, `editar`, `unirse`, `salir`, `cancelar` |
| `ServicioParaderos` | HU-11, HU-12 | `calificar`, `resumen`, `ranking` |
| `ServicioRutas` | HU-08 | `crear`, `editar`, `validar`, `alternarActiva` |

### 5.4 Interfaz

| Clase | Responsabilidad |
|---|---|
| `Aplicacion` | Enrutamiento por el hash de la URL, marco común, pantalla de ingreso y avisos emergentes |
| `Contexto` | Contenedor del repositorio y de los servicios, que reciben todas las vistas |
| `Html` | Escape de texto, íconos SVG y formatos de fecha |
| `Vista` | Clase base abstracta de las pantallas |
| `VistaInicio`, `VistaAvisos`, `VistaRutas`, `VistaGrupos`, `VistaParaderos` | Pantallas del estudiante |
| `VistaNovedades`, `VistaMisCursos` | Pantallas del docente |
| `VistaAdminRutas`, `VistaAdminParaderos`, `VistaDatos` | Pantallas de Bienestar |
| `VistaAcerca` | Información del prototipo, visible para todos los roles |

## 6. Código fuente comentado

### 6.1 Regla principal: hora límite de salida (CA2)

`src/modelo/Ruta.ts`

```ts
export class Ruta {
  static readonly MARGEN_MINUTOS = 5;
  static readonly DIAS_DATO_VIGENTE = 30;
  private static readonly COLOR_VALIDO = /^#[0-9a-fA-F]{6}$/;
  private d: RutaDatos;

  constructor(datos: RutaDatos) {
    Ruta.validar(datos);          // la ruta nunca existe en un estado inválido
    this.d = { ...datos };
  }

  /** Hora límite de salida = último servicio - caminata - margen. */
  horaLimite(margen = Ruta.MARGEN_MINUTOS): Hora {
    return this.ultimoServicio.menos(this.d.caminataMin + margen);
  }
}
```

`src/modelo/Hora.ts`

```ts
export class Hora {
  private static readonly MINUTOS_DIA = 1440;
  private readonly minutos: number;

  private constructor(minutos: number) {
    const m = minutos % Hora.MINUTOS_DIA;
    this.minutos = (m + Hora.MINUTOS_DIA) % Hora.MINUTOS_DIA; // cruza la medianoche
  }

  menos(minutos: number): Hora { return new Hora(this.minutos - minutos); }
}
```

El constructor de `Hora` es privado: solo se crean horas con `Hora.desdeTexto("22:20")` o `Hora.desdeMinutos(n)`, que validan la entrada. Como el resultado de `menos` es una hora nueva, ninguna parte del programa puede alterar el último servicio de una ruta por accidente.

### 6.2 Herencia y polimorfismo: usuarios

`src/modelo/Usuario.ts`

```ts
export abstract class Usuario {
  static readonly DOMINIO_INSTITUCIONAL = 'ibero.edu.co';

  protected constructor(public readonly correo: string, public readonly nombre: string) {
    if (!Usuario.esCorreoInstitucional(correo)) {
      throw new ErrorDeDominio('El correo ' + correo + ' no es institucional.');
    }
  }

  abstract menu(): OpcionMenu[];

  puedeVer(vista: string): boolean {
    return vista === 'acerca' || this.menu().some((m) => m.vista === vista);
  }

  static desdeDatos(d: UsuarioDatos): Usuario {
    switch (d.rol) {
      case 'estudiante': return new Estudiante(d.correo, d.nombre, d.zona ?? '', d.cursos ?? []);
      case 'docente': return new Docente(d.correo, d.nombre, d.cursos ?? []);
      case 'bienestar': return new FuncionarioBienestar(d.correo, d.nombre);
    }
  }
}
```

`puedeVer` está escrito una sola vez en la clase base, pero su resultado depende del `menu()` de cada subclase. Así la aplicación protege las pantallas de administración: si un estudiante escribe `#/admin-rutas` en la barra de direcciones, `puedeVer` devuelve `false` y se le lleva a su inicio.

### 6.3 Encapsulamiento e invariantes: grupos de salida (CA3)

`src/modelo/GrupoSalida.ts`

```ts
puedeUnirse(correo: string): Resultado {
  if (!this.estaActivo) return { ok: false, motivo: 'El grupo ya no está activo.' };
  if (this.incluyeA(correo)) return { ok: false, motivo: 'Ya haces parte de este grupo.' };
  if (this.estaLleno) return { ok: false, motivo: 'El grupo está lleno.' };
  return { ok: true };
}

unir(correo: string): void {
  const r = this.puedeUnirse(correo);
  if (!r.ok) throw new ErrorDeDominio(r.motivo ?? 'No es posible unirse.');
  this.d.integrantes.push(correo);
}
```

La lista de integrantes es privada y se expone como `readonly string[]`. La única forma de agregar a alguien es `unir`, que revisa las reglas.

### 6.4 Repositorio: importación segura

`src/datos/Repositorio.ts`

```ts
importar(texto: string): void {
  let datos: unknown;
  try { datos = JSON.parse(texto); } catch { throw new ErrorDeDominio('El archivo no es un JSON válido.'); }
  this.c = Repositorio.hidratar(Repositorio.verificarEstructura(datos));
  this.guardar();
}

private static hidratar(d: EsquemaDatos): Colecciones {
  const c: Colecciones = {
    usuarios: d.usuarios.map((x) => Usuario.desdeDatos(x)),
    rutas: d.rutas.map((x) => new Ruta(x)),
    avisos: d.avisos.map((x) => Aviso.desdeDatos(x)),
    grupos: d.grupos.map((x) => new GrupoSalida(x)),
    // ...
  };
  // integridad referencial: toda ruta apunta a un paradero existente
  return c;
}
```

`hidratar` construye todos los objetos antes de reemplazar `this.c`. Si un solo registro es inválido (por ejemplo, un color `red;background:url(...)`), el constructor lanza `ErrorDeDominio`, la asignación no ocurre y los datos actuales quedan intactos.

### 6.5 Inversión de dependencias: almacenamiento

`src/datos/Almacenamiento.ts`

```ts
export interface Almacenamiento {
  leer(clave: string): string | null;
  escribir(clave: string, valor: string): void;
  borrar(clave: string): void;
}
```

`src/main.ts`

```ts
const repositorio = new Repositorio(new AlmacenamientoNavegador());
new Aplicacion(raiz, repositorio).iniciar();
```

En las pruebas se pasa `new AlmacenamientoEnMemoria()`. Para conectar un servidor en una versión futura basta con escribir otra clase que implemente la interfaz.

### 6.6 Template Method: vistas

`src/ui/Vista.ts`

```ts
export abstract class Vista<U extends Usuario = Usuario> {
  constructor(protected readonly ctx: Contexto, protected readonly usuario: U) {}

  abstract html(): string;                 // cada pantalla define su contenido
  protected enlazar(): void {}             // y, si lo necesita, sus eventos

  montar(raiz: HTMLElement): void { this.raiz = raiz; this.enlazar(); }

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
}
```

Todas las acciones de usuario pasan por `ejecutar`. Así, una regla violada en cualquier capa llega a la pantalla como un mensaje comprensible, y un error de programación no se oculta.

Ejemplo de subclase (`src/ui/vistas/VistasEstudiante.ts`):

```ts
export class VistaParaderos extends Vista<Estudiante> {
  html(): string { /* lista de paraderos con promedio y formulario */ }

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
```

El parámetro de tipo `Vista<Estudiante>` garantiza en compilación que `this.usuario` tiene `zona` y `cursos`. La fábrica del enrutador solo crea esta vista si `usuario instanceof Estudiante`.

### 6.7 Enrutamiento

`src/ui/Aplicacion.ts`

```ts
private static readonly VISTAS: Record<string, FabricaVista> = {
  inicio: (c, u) => (u instanceof Estudiante ? new VistaInicio(c, u) : null),
  novedades: (c, u) => (u instanceof Docente ? new VistaNovedades(c, u) : null),
  'admin-rutas': (c, u) => (u instanceof FuncionarioBienestar ? new VistaAdminRutas(c, u) : null),
  // ...
};

refrescar(): void {
  const u = this.ctx.sesion.usuarioActual();
  if (!u) { this.pantallaIngreso(); return; }
  const pedida = location.hash.replace(/^#\/?/, '').split('?')[0];
  const destino = u.puedeVer(pedida) ? pedida : u.menu()[0].vista;
  const vista = Aplicacion.VISTAS[destino]?.(this.ctx, u);
  // ...
}
```

Para agregar una pantalla se crea una subclase de `Vista`, se registra en `VISTAS` y se añade la opción al `menu()` del rol correspondiente.

## 7. Seguridad

| Control | Implementación |
|---|---|
| Escape de salida | Todo texto que viene de los datos pasa por `Html.esc` antes de insertarse en el HTML |
| Validación de colores | `Ruta` solo acepta `#RRGGBB`; corrige el hallazgo de inyección de estilos de la versión 1.1 |
| Validación de importación | Cada registro se construye con su clase; un archivo inválido se rechaza completo |
| Autorización por rol | `Usuario.puedeVer` y la fábrica de vistas por `instanceof` |
| Autorización en servicios | Un docente solo publica en sus cursos y solo retira sus avisos; solo el creador edita o cancela un grupo |
| Política de seguridad de contenido | `index.html` restringe scripts, estilos, fuentes e imágenes al propio origen y bloquea objetos incrustados |

Limitación: el ingreso no verifica identidad (no hay contraseña). Es una decisión de alcance del prototipo y debe resolverse con el directorio institucional antes de un uso real.

## 8. Pruebas

```bash
npm test
```

`tsconfig.test.json` compila `src/modelo`, `src/datos`, `src/servicios` y `tests` a la carpeta `.prueba/`, y `node --test` ejecuta los archivos `*.test.js` resultantes.

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `tests/modelo.test.ts` | 16 | CA2 (hora límite y medianoche), entradas inválidas, inmutabilidad de `Hora`, CA5, polimorfismo de usuarios, estado del horario, validación de color, edición de ruta, CA4, R8, CA3, invariantes del grupo, tipos de aviso |
| `tests/servicios.test.ts` | 11 | Persistencia, exportación e importación, rechazo de archivos inválidos y dañados, ingreso, semáforo, clase cancelada, publicación de avisos (CA1), grupos, paraderos y rutas |

Resultado de la última ejecución: 27 pruebas, 27 aprobadas, 0 fallidas.

Además se hizo una prueba de extremo a extremo en Chromium sin interfaz (Playwright) que recorre los tres roles: ingreso con correo no institucional, inicio, rutas con filtro, unirse y crear grupo, calificar con y sin estrellas, publicar una cancelación, intento de abrir una pantalla de otro rol, validar y crear una ruta, importar un archivo inválido y cerrar sesión. No se registraron errores en la consola del navegador.

## 9. Integración y publicación continua

`.github/workflows/pages.yml`:

1. `npm ci` instala las versiones exactas de `package-lock.json`.
2. `npm run typecheck` verifica tipos del código y de las pruebas.
3. `npm test` ejecuta las 27 pruebas.
4. `npm run build` compila a `dist/`.
5. Se copia `index.html`, `css/`, `fonts/` y `dist/` a una carpeta `sitio/`, que se publica en GitHub Pages.

Si cualquiera de los pasos 2 a 4 falla, el paso 5 no se ejecuta y el sitio en línea conserva la versión anterior.

## 10. Datos y almacenamiento

| Clave de `localStorage` | Contenido |
|---|---|
| `ultimaruta.datos.v6` | JSON con el `EsquemaDatos` completo |
| `ultimaruta.sesion` | Correo del usuario que inició sesión |

La versión 2.0 usa una clave distinta de la 1.1 (`ultimaruta.datos.v4`), así que un navegador que haya usado la versión anterior arranca con los datos de demostración. Un archivo exportado desde la versión 1.1 puede importarse si sus registros cumplen las reglas, porque los nombres de los campos no cambiaron.

## 11. Cómo extender el prototipo

**Agregar una regla del negocio.** Escribirla en la clase del modelo que es dueña del dato (por ejemplo, una hora mínima de salida en `GrupoSalida.validar`) y lanzar `ErrorDeDominio` con un mensaje para el usuario. Agregar la prueba en `tests/modelo.test.ts`.

**Agregar un caso de uso.** Crear el método en el servicio correspondiente o un servicio nuevo, registrarlo en `Contexto` y llamarlo desde la vista con `this.ejecutar(...)`.

**Conectar un servidor.** Implementar `Almacenamiento` con llamadas a la API o, si se necesitan operaciones asíncronas, reemplazar `Repositorio` por una versión que devuelva promesas. Las clases del modelo no cambian.

## 12. Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| Página en blanco al abrir `index.html` con doble clic | Los navegadores bloquean módulos ES desde `file://` | Servir con `python3 -m http.server` o `npm start` |
| Página en blanco después de clonar | Falta compilar | `npm install` y `npm run build` |
| `node --test` no encuentra archivos | Node anterior a la versión 22 no acepta patrones | Actualizar Node.js a la versión 22 |
| Los cambios de un docente no se ven en otro equipo | Los datos viven en cada navegador | Usar Exportar e Importar en la pantalla Datos de Bienestar |
| Datos de prueba desordenados | Pruebas manuales previas | Bienestar, Datos, Restablecer datos de demostración |
