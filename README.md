# ÚltimaRuta

Prototipo funcional de una plataforma web de movilidad dentro y fuera del campus para estudiantes de jornada nocturna, implementado en **TypeScript** con **programación orientada a objetos**.

Proyecto académico de la Actividad 6 (Entrega final del proyecto) del curso Proyecto de Software, Programa de Ingeniería de Software, Corporación Universitaria Iberoamericana. Esta versión transcribe a un lenguaje orientado a objetos el prototipo funcional de la Actividad 4 ([repositorio anterior](https://github.com/JuanInfante122/proyecto-software-actividad-4)).

- **Autor:** Juan Manuel Infante Quiroga
- **Versión:** 2.0
- **Demo en línea:** https://juaninfante122.github.io/proyecto-software-actividad-6/
- **Manual técnico:** [docs/MANUAL_TECNICO.md](docs/MANUAL_TECNICO.md)
- **Documento final (PDF, APA 7):** [docs/Act6_ProyectoSoftware_InfanteQuirogaJuanManuel.pdf](docs/Act6_ProyectoSoftware_InfanteQuirogaJuanManuel.pdf)

> **Aviso:** este es un prototipo académico. Los horarios, rutas, salones y calificaciones son datos simulados. La hora límite de salida se muestra como referencia para demostrar el cálculo y no debe usarse para tomar decisiones reales de movilidad.

## Contenido

- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Requisitos](#requisitos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Cuentas de demostración](#cuentas-de-demostración)
- [Arquitectura](#arquitectura)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Pruebas](#pruebas)
- [Integración y publicación continua](#integración-y-publicación-continua)
- [Cambios frente a la versión 1.1](#cambios-frente-a-la-versión-11)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Licencia](#licencia)

## Funcionalidades

| Módulo | Funcionalidad | Historias de usuario |
|---|---|---|
| Ingreso | Validación del dominio `@ibero.edu.co` contra un directorio simulado | HU-07 |
| Movilidad interna | Avisos de clase cancelada o de cambio de salón, con bloque, piso y referencia para llegar | HU-09, HU-10 |
| Movilidad externa | Rutas por zona, hora límite de salida (último servicio − caminata − 5 min) y comparación con la última clase del día | HU-01, HU-02, HU-03 |
| Movilidad externa | Grupos de salida: crear, unirse, salir, editar, cancelar y consultar los grupos propios | HU-04, HU-05, HU-06 |
| Movilidad segura | Calificación de paraderos de 1 a 5, una vez por semana, y consulta del promedio | HU-11, HU-12 |
| Bienestar Universitario | Gestión y validación de rutas, paraderos peor calificados, y exportación e importación de datos | HU-08 |

## Tecnologías

| Elemento | Uso |
|---|---|
| TypeScript 5.9 | Lenguaje orientado a objetos con tipado estático (modo `strict`) |
| Módulos ES2020 | Organización del código; el navegador los carga sin empaquetador |
| HTML5 y CSS3 | Interfaz de una sola página, adaptable a celular y computador |
| `node:test` | Pruebas unitarias y de integración, sin dependencias externas |
| GitHub Actions y GitHub Pages | Verificación de tipos, pruebas y publicación automáticas |

## Requisitos

- Node.js 22 o superior (incluye npm).
- Un navegador actualizado: Google Chrome, Microsoft Edge, Mozilla Firefox o Safari.
- Opcional: Python 3 para el servidor local del comando `npm start`.

## Instalación y ejecución

### Opción 1: versión en línea

Abrir https://juaninfante122.github.io/proyecto-software-actividad-6/ desde el celular o el computador.

### Opción 2: ejecución local

```bash
git clone https://github.com/JuanInfante122/proyecto-software-actividad-6.git
cd proyecto-software-actividad-6
npm install
npm run build
python3 -m http.server 8080
```

Luego abrir http://localhost:8080. El comando `npm start` hace la compilación y levanta el servidor en un solo paso.

La aplicación usa módulos ES, por lo que debe servirse por HTTP; abrir `index.html` con doble clic no funciona en la mayoría de navegadores.

### Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm run build` | Compila `src/` a JavaScript en `dist/` |
| `npm run watch` | Compila de nuevo cada vez que cambia un archivo |
| `npm run typecheck` | Verifica tipos del código y de las pruebas sin generar archivos |
| `npm test` | Compila y ejecuta las 27 pruebas |
| `npm start` | Compila y sirve la aplicación en el puerto 8080 |

## Cuentas de demostración

No se usan contraseñas. En la pantalla de ingreso se puede elegir una cuenta, y desde la barra superior "Ver como" se cambia de rol en cualquier momento.

| Rol | Correo |
|---|---|
| Estudiante | `estudiante.demo@ibero.edu.co` |
| Estudiante | `estudiante2.demo@ibero.edu.co` |
| Docente | `docente.demo@ibero.edu.co` |
| Bienestar Universitario | `bienestar.demo@ibero.edu.co` |

## Arquitectura

El código se organiza en cuatro capas. Cada capa solo depende de las que están debajo de ella.

```
ui/          Aplicacion, Contexto, Vista y sus subclases (una por pantalla)
servicios/   Casos de uso: Sesion, Movilidad, Avisos, Grupos, Paraderos, Rutas
datos/       Repositorio, Almacenamiento (interfaz), Semilla, Esquema
modelo/      Entidades y objetos de valor: Usuario, Ruta, Hora, Aviso, GrupoSalida...
```

Conceptos de orientación a objetos aplicados:

| Concepto | Dónde se aplica |
|---|---|
| Encapsulamiento | `Ruta`, `GrupoSalida` y `Hora` guardan su estado en campos privados y solo lo cambian mediante métodos que validan las reglas |
| Herencia | `Estudiante`, `Docente` y `FuncionarioBienestar` heredan de `Usuario`; `AvisoCambioSalon` y `AvisoCancelacion` heredan de `Aviso`; cada pantalla hereda de `Vista` |
| Polimorfismo | `usuario.menu()` devuelve un menú distinto según la subclase; `aviso.claseSeDicta()` responde distinto en cada tipo de aviso |
| Abstracción | Clases abstractas `Usuario`, `Aviso` y `Vista`; interfaz `Almacenamiento` |
| Objeto de valor | `Hora` es inmutable: `menos()` devuelve una hora nueva |
| Patrones | Repository (`Repositorio`), Factory Method (`Usuario.desdeDatos`, `Aviso.desdeDatos`), Template Method (`Vista`), inyección de dependencias (`Contexto`) |

Los diagramas de clases están en [docs/diagramas](docs/diagramas) y el detalle de cada clase en el [manual técnico](docs/MANUAL_TECNICO.md).

## Estructura del repositorio

```
.
├── index.html                 Página única; carga dist/main.js como módulo
├── css/styles.css             Estilos (mismos de la versión 1.1, con un ajuste)
├── fonts/                     Fuentes Barlow (SIL Open Font License 1.1)
├── src/
│   ├── main.ts                Punto de entrada
│   ├── modelo/                Dominio
│   ├── datos/                 Persistencia
│   ├── servicios/             Casos de uso
│   └── ui/                    Interfaz
├── tests/                     Pruebas en TypeScript (node:test)
├── docs/
│   ├── MANUAL_TECNICO.md      Manual técnico
│   ├── diagramas/             Diagramas de clases (Mermaid, SVG y PNG)
│   └── Act6_ProyectoSoftware_*  Documento final de la entrega (PDF y Word)
├── .github/workflows/         Integración y publicación continua
├── tsconfig.json              Configuración de compilación
└── tsconfig.test.json         Configuración de las pruebas
```

## Pruebas

```bash
npm test
```

Se ejecutan 27 pruebas: 16 sobre las clases del dominio (`tests/modelo.test.ts`) y 11 de integración sobre el repositorio y los servicios (`tests/servicios.test.ts`). Las de integración usan `AlmacenamientoEnMemoria`, por lo que no necesitan navegador.

Cubren, entre otros, los criterios de aceptación CA1 a CA5, la regla R8 (una calificación por paradero por semana), las invariantes de los grupos, el rechazo de colores no hexadecimales y el rechazo de archivos de importación que no cumplan las reglas del negocio.

## Integración y publicación continua

El flujo `.github/workflows/pages.yml` se ejecuta en cada cambio de la rama `main`: instala dependencias, verifica tipos, corre las pruebas, compila y, si todo pasa, publica el sitio en GitHub Pages. Si una prueba falla, el sitio publicado no cambia.

## Cambios frente a la versión 1.1

| Cambio | Motivo |
|---|---|
| Transcripción de JavaScript a TypeScript orientado a objetos | Requisito de la Actividad 6 |
| El color de cada ruta se valida con la expresión `^#[0-9a-fA-F]{6}$` | Corrige un riesgo de inyección de estilos (XSS) identificado en la auditoría de seguridad |
| La importación valida cada registro con las reglas del dominio y la integridad de referencias | Antes solo se comprobaba que existieran siete listas |
| Política de seguridad de contenido (CSP) en `index.html` | Restringe el origen de scripts, estilos, fuentes e imágenes |
| Regla `[hidden] { display: none !important; }` en la hoja de estilos | En la versión 1.1 el campo "Nuevo salón" seguía visible al elegir "Se cancela" |
| Pruebas ampliadas de 12 a 27 | Cubren servicios, repositorio y casos de error |

## Limitaciones conocidas

- Los datos se guardan en el almacenamiento local del navegador y no se comparten entre dispositivos.
- Los horarios de transporte son simulados y no provienen de una fuente oficial.
- El ingreso no usa contraseña ni el directorio real de la universidad.
- No hay notificaciones, mapa ni ubicación en tiempo real.
- La prueba de usabilidad con estudiantes (escala SUS) está pendiente; sus resultados no forman parte de esta versión.

## Licencia

Código bajo licencia MIT (ver [LICENSE](LICENSE)). Las fuentes Barlow se distribuyen bajo la SIL Open Font License 1.1 (ver `fonts/LICENCIA-FUENTES.txt`).
