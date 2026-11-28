# Conceptia

Aplicación web educativa, interactiva y gamificada que enseña conceptos complejos o abstractos mediante interacción visual.

> **Conceptia** es el nombre del producto. **AprendizajeRBR** es el nombre del repositorio.

> **Estado:** núcleo funcional implementado (interfaz de lecciones y los dos motores interactivos). Quedan **pendientes** el contenido definitivo, el progreso guardado, el diseño final y el despliegue. Consulta [Estado actual del proyecto](#estado-actual-del-proyecto).

## Contenido

- [Descripción](#descripción)
- [Problemática](#problemática)
- [Objetivo general](#objetivo-general)
- [Alcance del MVP](#alcance-del-mvp)
- [Funcionalidades previstas](#funcionalidades-previstas)
- [Tecnologías](#tecnologías)
- [Arquitectura y contratos](#arquitectura-y-contratos)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Estrategia de Git Flow](#estrategia-de-git-flow)
- [Reglas de colaboración](#reglas-de-colaboración)
- [Convenciones de ramas](#convenciones-de-ramas)
- [Convenciones de commits](#convenciones-de-commits)
- [Flujo de trabajo con Trello](#flujo-de-trabajo-con-trello)
- [Flujo de trabajo para desarrolladores](#flujo-de-trabajo-para-desarrolladores)
- [Orden de integración](#orden-de-integración)
- [Trabajo en paralelo](#trabajo-en-paralelo)
- [Criterios de tarea terminada](#criterios-de-tarea-terminada)
- [Criterios para integrar develop a main](#criterios-para-integrar-develop-a-main)
- [Protección de ramas en GitHub](#protección-de-ramas-en-github)
- [Estado actual del proyecto](#estado-actual-del-proyecto)
- [Pendientes](#pendientes)
- [Licencia](#licencia)

## Descripción

Conceptia presenta cada lección como una escena centrada en un solo concepto y una aplicación cotidiana. El aprendizaje se apoya en recursos visuales e interacciones como *drag and drop* y *click and point*, en lugar de depender principalmente de la lectura.

- **Materias iniciales:** matemáticas e inglés.
- **Público objetivo:** estudiantes de secundaria y preparatoria, y personas adultas que quieren reforzar conocimientos.
- **Idioma:** interfaz y contenido en español; las lecciones de inglés incluyen frases en inglés.

El contexto detallado del producto está en [AprendizajeRBR/CLAUDE.md](AprendizajeRBR/CLAUDE.md).

## Problemática

Algunos conceptos son difíciles de comprender cuando se presentan solo como texto o como reglas abstractas, por ejemplo la equivalencia entre fracciones o la estructura de una oración condicional en inglés. Sin una representación visual y manipulable, a quien aprende le cuesta relacionar la regla con su significado y con su uso cotidiano.

## Objetivo general

Desarrollar un MVP de una aplicación web educativa que facilite la comprensión de conceptos de inglés y matemáticas mediante recursos visuales, interacciones directas y retroalimentación inmediata y explicativa.

## Alcance del MVP

### Incluido (planificado)

| Materia | Lección | Motor interactivo |
|---|---|---|
| Matemáticas | Fracciones equivalentes | `fraction-bars` |
| Inglés | First Conditional | `sentence-builder` |

- Pantallas de inicio y de lección; el resumen es el último paso de la lección.
- Contenido de las lecciones definido en archivos JSON.
- Seguimiento del progreso en el navegador mediante `localStorage`.
- Diseño responsive para escritorio y móvil.
- Despliegue con una URL pública.

### Fuera del alcance

- Gráficos 3D.
- Backend, base de datos o API propia.
- Registro, inicio de sesión o cuentas de usuario.
- Chat con IA, modo multijugador o editor para docentes.
- Materias o lecciones adicionales a las dos indicadas.

## Funcionalidades previstas

| Funcionalidad | Descripción | Rama | Estado |
|---|---|---|---|
| Preparación del proyecto | Estrategia de ramas, documentación y base técnica | `feature/setup-proyecto` | Implementada |
| Interfaz reutilizable de lecciones | Pasos Gancho, Explorar, Retos y Resumen, con barra de progreso y retroalimentación | `feature/lesson-shell` | Implementada |
| Motor de barras de fracciones | Arrastre de piezas y validación de equivalencias sin decimales flotantes | `feature/engine-fraction-bars` | Implementada |
| Lecciones de fracciones | Contenido JSON de fracciones equivalentes | `content/lesson-fractions` | Planificada |
| Motor de construcción de oraciones | Ordenamiento de cláusulas en ranuras, con piezas distractoras | `feature/engine-sentence-builder` | Implementada |
| Lecciones de First Conditional | Contenido JSON de First Conditional | `content/lesson-first-conditional` | Planificada |
| Inicio, resumen y progreso | Pantalla principal, persistencia del avance y su conexión con el resumen | `feature/home-summary-progress` | Planificada |
| Diseño responsive | Ajustes visuales para móvil y escritorio, y accesibilidad | `style/polish-responsive` | Planificada |
| Despliegue | Publicación del MVP | `chore/deploy` | Planificada |

## Tecnologías

Fuente: [package.json](AprendizajeRBR/package.json). Las versiones corresponden a las fijadas en [package-lock.json](AprendizajeRBR/package-lock.json).

| Tecnología | Versión | Uso |
|---|---|---|
| React y React DOM | 19.3.1 | Interfaz de usuario |
| TypeScript | 6.0.3 | Tipado estático en modo estricto |
| Vite | 8.4.0 | Servidor de desarrollo y compilación |
| @vitejs/plugin-react | 6.3.0 | Integración de React con Vite |
| CSS Modules y CSS global | Incluidos en Vite | Estilos, sin frameworks ni librerías adicionales |
| @dnd-kit/core | 6.3.1 | *Drag and drop* en los motores |
| Vitest | 5.1.2 | Pruebas de lógica pura, sin jsdom |
| ESLint | 10.16.0 | Análisis estático |
| typescript-eslint | 8.74.0 | Reglas de ESLint para TypeScript |
| npm | No fijada | Gestor de paquetes |

### Decisiones aprobadas

- Navegación mediante estado en `App.tsx`, sin React Router.
- Estilos con CSS Modules, CSS global y variables CSS. Esta decisión sustituye a la anterior de usar Tailwind CSS.
- Contenido educativo en JSON y progreso en `localStorage`, sin reanudar lecciones a medias.
- El Resumen es el cuarto paso de la interfaz de lecciones, sin página independiente.
- Tres retos por lección definitiva; se pueden reducir a dos si falta tiempo.
- Sin backend, base de datos ni autenticación.

### Pendiente de definir

| Tema | Situación |
|---|---|
| Proveedor de despliegue | Vercel o Netlify |
| Integración y entrega continuas | Pospuestas |

## Arquitectura y contratos

```text
App (navegación por estado)
├── pages/Home    → lista de lecciones
└── pages/Lesson  → components/LessonShell → engines/EngineView → motor según lesson.engine
                                                                  ├── engines/fractions
                                                                  └── engines/sentences
```

- Los motores muestran la interacción y validan; el flujo de la lección corresponde a `LessonShell`.
- Cada motor informa su estado con `onChange({ ready, correct })`.
- Las lecciones se cargan automáticamente: cada `*.json` de `src/lessons/` se detecta con `import.meta.glob`.
- Solo `useProgress` (planificado) accede a `localStorage`.
- Los contratos están en [types/lesson.ts](AprendizajeRBR/src/types/lesson.ts) y [types/progress.ts](AprendizajeRBR/src/types/progress.ts).
- Las reglas de cada contrato, los imports con `@/`, los *barrels* y las convenciones de estilos se explican en [CLAUDE.md](AprendizajeRBR/CLAUDE.md).

### Estilos

| Archivo | Contenido |
|---|---|
| `src/index.css` | Variables CSS, base y clases compartidas `.page` y `.button` |
| `Nombre.module.css` | Estilos de un componente o página, junto a su `.tsx` |

El diseño es *mobile-first*: se amplía con `@media (min-width: 48rem)`.

## Estructura del repositorio

La aplicación se encuentra en la subcarpeta `AprendizajeRBR/`. **Los comandos de npm deben ejecutarse dentro de ella.**

```text
.                        # Raíz del repositorio
├── .gitignore           # Excluye archivos de entorno privados
├── README.md            # Este documento
├── LICENSE              # CC0 1.0 Universal
└── AprendizajeRBR/      # Aplicación web
    ├── CLAUDE.md        # Contexto del producto y convenciones para asistentes de IA
    ├── README.md        # Documentación original de la plantilla de Vite
    ├── package.json
    ├── index.html
    ├── public/
    └── src/
        ├── components/  # LessonShell, ProgressBar, Feedback, LessonSummary y la lógica del flujo
        ├── engines/     # EngineView y los motores en fractions/ y sentences/
        ├── hooks/       # Hooks (todavía sin hooks)
        ├── lessons/     # JSON semilla, cargador de lecciones y pruebas
        ├── pages/       # Home y Lesson mínimas, con sus *.module.css
        ├── types/       # Contratos compartidos
        ├── App.tsx
        ├── index.css
        └── main.tsx
```

## Instalación y ejecución

### Requisitos

- Git.
- Node.js `^22.13.0`, `^24.0.0` o `>=26.0.0` (intersección de los requisitos de las dependencias fijadas; Node 20, 23 y 25 quedan fuera).
- npm.

### Instalación

```bash
git clone https://github.com/Teshpop/AprendizajeRBR.git
cd AprendizajeRBR/AprendizajeRBR
npm ci
```

`npm ci` instala exactamente las versiones registradas en `package-lock.json`.

### Comandos

| Comando | Acción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo; la terminal muestra la URL local |
| `npm run lint` | Ejecuta ESLint |
| `npm test` | Ejecuta las pruebas una vez |
| `npm run build` | Comprueba los tipos y genera la compilación de producción |
| `npm run preview` | Sirve localmente la compilación generada (requiere `npm run build`) |

Estos comandos se verificaron en Windows con Node 22.14.0 y npm 11.7.0.

> **Windows:** si `npm test` falla con `Cannot read properties of undefined (reading 'config')`, la terminal está en una ruta con la unidad en minúscula (`c:\...`). Cambia a la mayúscula (`cd /d C:\...` en CMD) y repite el comando.

## Estrategia de Git Flow

Se utiliza una versión simplificada de Git Flow, con dos ramas permanentes y ramas de trabajo de corta duración.

```text
main
 └── develop
      ├── feature/setup-proyecto
      ├── feature/lesson-shell
      ├── feature/engine-fraction-bars
      ├── feature/engine-sentence-builder
      ├── feature/home-summary-progress
      ├── content/lesson-fractions
      ├── content/lesson-first-conditional
      ├── style/polish-responsive
      └── chore/deploy
```

| Rama | Tipo | Propósito | Recibe cambios desde |
|---|---|---|---|
| `main` | Permanente | Versión estable y destinada al despliegue | Pull Requests desde `develop` |
| `develop` | Permanente | Integración y pruebas antes de publicar | Pull Requests desde ramas de trabajo |
| `feature/`, `content/`, `fix/`, `style/`, `chore/` | Temporal | Una tarea concreta | Commits de la tarea y sincronización con `develop` |

```text
rama de trabajo ── Pull Request ──► develop ── Pull Request de release ──► main
```

Las nueve ramas de trabajo iniciales se crearon desde `develop` antes de integrar documentación o funcionalidades. Cada una debe sincronizarse con `develop` antes de comenzar su tarea.

**Método de integración recomendado:** *Create a merge commit*. Permite comprobar con Git que una rama fue integrada y evita divergencias entre `develop` y `main` en las releases.

## Reglas de colaboración

1. Nadie realiza commits directos a `main` ni a `develop`.
2. Cada tarjeta de Trello corresponde a una rama de trabajo y a un Pull Request hacia `develop`.
3. Cada Pull Request debe tener un alcance concreto y relacionado con su tarjeta.
4. No se mezclan funcionalidades independientes dentro de una misma rama.
5. `develop` se integra a `main` únicamente mediante Pull Request, cuando el MVP esté probado y estable.
6. Las ramas de trabajo se eliminan después de integrar correctamente su Pull Request.
7. Las ramas permanentes `main` y `develop` nunca se eliminan.
8. Antes de comenzar una tarea, la rama correspondiente se sincroniza con la versión más reciente de `develop`.
9. Antes de solicitar un merge se realizan las pruebas correspondientes.
10. Nunca se utiliza *force push* sobre `main` ni `develop`.
11. No se suben credenciales, secretos, archivos `.env` privados ni información sensible.

**Revisión (propuesta):** cada Pull Request requiere la aprobación de la otra persona del equipo antes del merge.

> **Importante:** estas reglas son acuerdos de equipo. GitHub todavía no las impone; consulta [Protección de ramas en GitHub](#protección-de-ramas-en-github).

> **Archivos de entorno:** `.gitignore` (en la raíz y en la aplicación) excluye `.env` y `.env.*`. Solo se versiona `.env.example`, que no debe contener credenciales. Revisa `git status` y `git diff --staged` antes de cada commit.

## Convenciones de ramas

| Prefijo | Uso |
|---|---|
| `feature/` | Desarrollo de funcionalidades nuevas |
| `content/` | Lecciones y contenido educativo en JSON |
| `fix/` | Corrección de errores |
| `style/` | Cambios visuales y de diseño |
| `chore/` | Configuración, mantenimiento y despliegue |

Los nombres usan minúsculas, separan las palabras con guiones y describen claramente la tarea. Ejemplo: `fix/reinicio-piezas`.

## Convenciones de commits

Se utiliza [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

```text
tipo: descripción breve
```

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de errores |
| `content` | Incorporación o modificación de contenido educativo |
| `docs` | Documentación |
| `style` | Cambios visuales del proyecto |
| `refactor` | Reestructuración de código |
| `test` | Incorporación o modificación de pruebas |
| `chore` | Configuración y mantenimiento |
| `build` | Cambios relacionados con la compilación |
| `ci` | Integración y entrega continuas |

El tipo `content` y el uso visual de `style` son convenciones particulares de este proyecto.

```text
feat: agrega validación de fracciones equivalentes
content: añade lección first conditional
fix: corrige reinicio de piezas al cambiar de reto
docs: documenta flujo de trabajo colaborativo
style: mejora distribución responsive
chore: configura entorno de despliegue
```

Los mensajes deben ser claros, breves y descriptivos. Los commits de merge pueden conservar el mensaje que genera Git o GitHub.

## Flujo de trabajo con Trello

1. Elegir una tarjeta y asignar una persona responsable.
2. Confirmar su alcance y sus dependencias.
3. Usar la rama correspondiente, o crear una desde `develop` si la tarea es nueva.
4. Sincronizar la rama con `develop`.
5. Desarrollar y probar únicamente lo que indica la tarjeta.
6. Abrir un Pull Request hacia `develop` y enlazarlo en la tarjeta.
7. Atender la revisión.
8. Integrar el Pull Request, eliminar la rama de trabajo y marcar la tarjeta como terminada.

La URL del tablero y los nombres de sus columnas están **pendientes de definir**.

## Flujo de trabajo para desarrolladores

Los ejemplos usan `feature/engine-fraction-bars`. Los comandos de Git funcionan en PowerShell y Bash. Antes de cambiar de rama, comprueba con `git status` que no haya cambios sin guardar en un commit.

### 1. Actualizar las referencias remotas

```bash
git fetch origin --prune
```

### 2. Cambiar a la rama de trabajo

```bash
git switch feature/engine-fraction-bars
git pull --ff-only
```

En un clon nuevo, `git switch` crea la rama local con seguimiento de `origin`. Si `git pull --ff-only` falla, la rama local y la remota divergieron: revisa los commits con el equipo antes de continuar.

### 3. Sincronizar con `origin/develop`

```bash
git merge origin/develop
```

Si aparecen conflictos, resuélvelos, prepara los archivos con `git add <archivo>` y finaliza con `git commit`. Para cancelar el merge en curso, usa `git merge --abort`.

### 4. Realizar los cambios

Edita solo lo relacionado con la tarjeta y prueba desde la carpeta de la aplicación:

```bash
cd AprendizajeRBR
npm run lint
npm test
npm run build
cd ..
```

### 5. Preparar archivos específicos

La ruta siguiente es un ejemplo.

```bash
git status
git diff
git add AprendizajeRBR/src/engines/FractionBarsEngine.tsx
git diff --staged
```

Evita `git add .`, porque puede incluir archivos ajenos a la tarea.

### 6. Crear el commit

```bash
git commit -m "feat: agrega validación de fracciones equivalentes"
```

### 7. Publicar los cambios

```bash
git push
```

Para publicar por primera vez una rama nueva:

```bash
git switch -c fix/nombre-de-la-tarea --no-track origin/develop
git push -u origin fix/nombre-de-la-tarea
```

### 8. Crear el Pull Request hacia `develop`

Abre la comparación en GitHub:

`https://github.com/Teshpop/AprendizajeRBR/compare/develop...feature/engine-fraction-bars`

> Comprueba que la rama base sea **`develop`**. La rama predeterminada del repositorio es `main`, y GitHub puede proponerla como base.

Si tienes instalado y autenticado [GitHub CLI](https://cli.github.com/) (opcional):

```bash
gh pr create --base develop --head feature/engine-fraction-bars --title "feat: motor de barras de fracciones" --body "Describe los cambios, las pruebas y el enlace a la tarjeta de Trello."
```

### 9. Eliminar la rama después de comprobar la integración

Confirma en GitHub que el Pull Request aparece como **Merged**. Después:

```bash
git fetch origin --prune
git switch develop
git pull --ff-only
git branch --merged origin/develop
```

Solo si `feature/engine-fraction-bars` aparece en esa lista:

```bash
git branch -d feature/engine-fraction-bars
```

La lista es la comprobación necesaria: `git branch -d` por sí solo puede aceptar una rama que únicamente está publicada en su rama remota. Si la rama no aparece, consérvala y revisa el Pull Request. La rama remota se elimina con el botón **Delete branch** del Pull Request integrado.

### 10. Preparar el Pull Request de release hacia `main`

Cuando se cumplan los [criterios de integración](#criterios-para-integrar-develop-a-main):

```bash
git fetch origin --prune
git switch develop
git pull --ff-only
git log --oneline origin/main..origin/develop
cd AprendizajeRBR
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Después de las pruebas, abre el Pull Request con base `main` y origen `develop`:

`https://github.com/Teshpop/AprendizajeRBR/compare/main...develop`

**No elimines `develop`** después del merge.

## Orden de integración

| Orden | Rama | Dependencia principal |
|---|---|---|
| 1 | `feature/setup-proyecto` | Ninguna funcional |
| 2 | `feature/lesson-shell` | Setup del proyecto |
| 3 | `feature/engine-fraction-bars` | Lesson shell |
| 4 | `content/lesson-fractions` | Motor de fracciones |
| 5 | `feature/engine-sentence-builder` | Lesson shell |
| 6 | `content/lesson-first-conditional` | Motor de oraciones |
| 7 | `feature/home-summary-progress` | Lesson shell, motores y contrato de progreso |
| 8 | `style/polish-responsive` | Funcionalidades principales integradas |
| 9 | `chore/deploy` | MVP integrado y probado |

El orden es una recomendación de integración; no impide desarrollar en paralelo.

## Trabajo en paralelo

El setup deja preparados los contratos, los registros y las dependencias. Los motores solo dependen del contrato, así que pueden empezar sin esperar a `feature/lesson-shell`; para probar el modo reto dentro de la aplicación necesitan el shell.

| Fase | Desarrollador A | Desarrollador B |
|---|---|---|
| 1 | Setup del proyecto | Revisar los contratos y redactar los retos de ambas lecciones |
| 2 | `feature/lesson-shell` | `feature/engine-sentence-builder` |
| 3 | `feature/engine-fraction-bars` | `content/lesson-first-conditional` |
| 4 | `content/lesson-fractions` | `feature/home-summary-progress` |
| 5 | `style/polish-responsive` (repartido por pantallas) | `chore/deploy` (quien tenga la cuenta) |

### Archivos por rama

Rutas relativas a `AprendizajeRBR/src/`.

| Rama | Archivos principales |
|---|---|
| `feature/lesson-shell` | `components/LessonShell.tsx` y sus piezas, `components/index.ts`, `pages/Lesson.tsx` |
| `feature/engine-fraction-bars` | `engines/fractions/`: `FractionBarsEngine.tsx` y su `.module.css`, `fractionMath.ts` y su prueba |
| `feature/engine-sentence-builder` | `engines/sentences/`: `SentenceBuilderEngine.tsx` y su `.module.css`, `sentenceCheck.ts` y su prueba |
| `content/lesson-fractions` | `lessons/fractions.json` y las pruebas de su contenido en un archivo propio |
| `content/lesson-first-conditional` | `lessons/first-conditional.json` y las pruebas de su contenido en un archivo propio |
| `feature/home-summary-progress` | `hooks/useProgress.ts` y su prueba, `hooks/index.ts`, `pages/Home.tsx`, `pages/Lesson.tsx` (progreso), `components/LessonCard.tsx` |
| `style/polish-responsive` | Archivos `*.module.css` e `index.css` |
| `chore/deploy` | Configuración del proveedor elegido |

Cada motor se mantiene desacoplado, en sus propios archivos.

Trabajar en archivos distintos **no elimina el riesgo de conflictos**. Coordinen con un Pull Request pequeño cualquier cambio en estos puntos:

| Punto compartido | Riesgo |
|---|---|
| `package.json` y `package-lock.json` | Dependencias añadidas en ramas diferentes |
| `src/engines/EngineView.tsx` y `src/engines/index.ts` | Registro de motores |
| `src/lessons/index.ts` y `src/lessons/lessons.test.ts` | Registro e integridad de lecciones |
| `src/types/` | Contratos compartidos |
| `src/components/index.ts` | Lo amplían `lesson-shell` y `home-summary-progress` |
| `src/pages/Lesson.tsx` | Lo cambian `lesson-shell` y `home-summary-progress` |
| `src/App.tsx` | Navegación |
| `src/index.css` | Estilos globales y colores |

Integren cambios pequeños con frecuencia y sincronicen las ramas después de cada merge en `develop`.

## Criterios de tarea terminada

- [ ] Cumple el alcance de su tarjeta de Trello, sin cambios ajenos.
- [ ] `npm run lint`, `npm test` y `npm run build` finalizan sin errores.
- [ ] Funciona en escritorio y móvil.
- [ ] No rompe otras pantallas.
- [ ] No produce errores ni advertencias en la consola.
- [ ] Lee el contenido desde JSON, cuando aplique.
- [ ] Se probó manualmente el flujo completo de la lección afectada, cuando aplique.
- [ ] La rama está sincronizada con `develop`.
- [ ] No incluye credenciales ni información sensible.
- [ ] El Pull Request hacia `develop` fue revisado e integrado.

## Criterios para integrar develop a main

- [ ] Las tareas incluidas en la release cumplen los criterios anteriores.
- [ ] Las dos lecciones se completan de inicio a fin.
- [ ] El progreso persiste al recargar la página.
- [ ] Agregar una lección con un motor existente solo requiere crear su JSON.
- [ ] La instalación, el análisis estático, las pruebas y la compilación finalizan correctamente sobre `develop`.
- [ ] Se completaron las pruebas de integración en escritorio y móvil.
- [ ] No quedan errores bloqueantes conocidos.
- [ ] La integración se realiza mediante un Pull Request aprobado.

El despliegue con URL pública es un criterio para dar por terminado el MVP y se verifica después de publicar la versión estable.

## Protección de ramas en GitHub

**Estado: pendiente. `main` y `develop` no tienen protecciones aplicadas** al momento de redactar este documento (28 de noviembre de 2026).

El repositorio pertenece a una cuenta personal, por lo que estos pasos debe realizarlos su propietario, **`Teshpop`**.

### Configuración manual

1. Abrir [Settings → Rules → Rulesets](https://github.com/Teshpop/AprendizajeRBR/settings/rules).
2. Seleccionar **New ruleset → New branch ruleset**.
3. Asignar el nombre `Protección de ramas permanentes`.
4. Establecer **Enforcement status** en **Active**.
5. Dejar vacía la lista **Bypass list**, para que las reglas también apliquen a administradores.
6. En **Target branches**, agregar mediante **Include by pattern** los valores `main` y `develop`.
7. Activar estas reglas:
   - **Restrict deletions**.
   - **Block force pushes**.
   - **Require a pull request before merging**, con **Required approvals: 1**.
8. No activar **Require status checks to pass**, porque todavía no existe integración continua.
9. No activar **Restrict updates**, porque impediría integrar Pull Requests a quienes no tengan permiso de excepción.
10. Guardar con **Create**.

La aprobación obligatoria presupone que ambas personas del equipo tienen permiso de escritura, ya que nadie puede aprobar su propio Pull Request.

### Verificación

- En la página de ramas, `main` y `develop` deben figurar como protegidas.
- Estas direcciones deben listar las reglas activas:
  - <https://api.github.com/repos/Teshpop/AprendizajeRBR/rules/branches/main>
  - <https://api.github.com/repos/Teshpop/AprendizajeRBR/rules/branches/develop>

### Eliminación automática de ramas

La opción **Settings → General → Pull Requests → Automatically delete head branches** queda **pendiente**. No debe habilitarse hasta verificar que `main` y `develop` están protegidas contra eliminación, porque `develop` es la rama de origen de los Pull Requests de release.

## Estado actual del proyecto

### Implementado

- TypeScript estricto, imports con `@/`, ESLint, CSS Modules y Vitest.
- Contratos compartidos de lecciones, motores, interfaz de lecciones y progreso (solo tipos).
- Registro de motores y carga automática de lecciones.
- Navegación entre la lista de lecciones y cada lección.
- Interfaz de lecciones (`LessonShell`): Gancho, Exploración, Retos y Resumen, con progreso del intento, pistas, retroalimentación y reinicio.
- Motores `fraction-bars` y `sentence-builder`: arrastre, clic y teclado, con validación.
- Pruebas de lógica pura: contenido, flujo de la lección y motores.
- Ramas `main`, `develop` y las nueve ramas de trabajo iniciales.

### Provisional

- `fractions.json` y `first-conditional.json`: semillas con un reto cada una.
- `Home`: vista mínima.
- `Lesson`: los callbacks de progreso de `LessonShell` no guardan nada.

### No implementado

- Contenido definitivo de las dos lecciones.
- Seguimiento del progreso entre sesiones (`useProgress` y `localStorage`).
- Pantalla principal definitiva y diseño visual final.
- Integración continua y despliegue.

## Pendientes

| Pendiente | Responsable |
|---|---|
| Proteger `main` y `develop` | `Teshpop` |
| Evaluar la eliminación automática de ramas, después de proteger ambas | `Teshpop` |
| Confirmar que su versión de Node.js cumple los requisitos y que `npm ci`, `npm test` y `npm run build` funcionan en su equipo | `Teshpop` |
| Definir el tablero de Trello y sus columnas | Equipo |
| Elegir el proveedor de despliegue | Equipo |

## Licencia

Este repositorio se distribuye bajo [CC0 1.0 Universal](LICENSE).
