# Conceptia

Aplicación web educativa, interactiva y gamificada que enseña conceptos complejos o abstractos mediante interacción visual.

> **Conceptia** es el nombre del producto. **AprendizajeRBR** es el nombre del repositorio.

> **Estado:** configuración inicial. Las funcionalidades del MVP están **planificadas y todavía no implementadas**. Consulta [Estado actual del proyecto](#estado-actual-del-proyecto).

## Contenido

- [Descripción](#descripción)
- [Problemática](#problemática)
- [Objetivo general](#objetivo-general)
- [Alcance del MVP](#alcance-del-mvp)
- [Funcionalidades previstas](#funcionalidades-previstas)
- [Tecnologías](#tecnologías)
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

- Pantallas de inicio, lección y resumen.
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
| Preparación del proyecto | Estrategia de ramas, documentación y base de trabajo | `feature/setup-proyecto` | En curso: documentación inicial |
| Interfaz reutilizable de lecciones | Pasos Gancho, Explorar, Retos y Resumen, con barra de progreso y retroalimentación | `feature/lesson-shell` | Planificada |
| Motor de barras de fracciones | Arrastre de piezas y validación de equivalencias sin decimales flotantes | `feature/engine-fraction-bars` | Planificada |
| Lecciones de fracciones | Contenido JSON de fracciones equivalentes | `content/lesson-fractions` | Planificada |
| Motor de construcción de oraciones | Ordenamiento de cláusulas en ranuras, con piezas distractoras | `feature/engine-sentence-builder` | Planificada |
| Lecciones de First Conditional | Contenido JSON de First Conditional | `content/lesson-first-conditional` | Planificada |
| Inicio, resumen y progreso | Pantalla principal, resumen y persistencia del avance | `feature/home-summary-progress` | Planificada |
| Diseño responsive | Ajustes visuales para móvil y escritorio, y accesibilidad | `style/polish-responsive` | Planificada |
| Despliegue | Publicación del MVP | `chore/deploy` | Planificada |

## Tecnologías

### Declaradas actualmente en el repositorio

Fuente: [package.json](AprendizajeRBR/package.json). Las versiones corresponden a las fijadas en [package-lock.json](AprendizajeRBR/package-lock.json).

| Tecnología | Versión | Uso |
|---|---|---|
| React y React DOM | 19.3.1 | Interfaz de usuario |
| TypeScript | 6.0.3 | Tipado estático |
| Vite | 8.4.0 | Servidor de desarrollo y compilación |
| @vitejs/plugin-react | 6.3.0 | Integración de React con Vite |
| ESLint | 10.16.0 | Análisis estático |
| typescript-eslint | 8.74.0 | Reglas de ESLint para TypeScript |
| npm | No fijada | Gestor de paquetes |

### Planificadas, todavía no incorporadas

| Tecnología | Uso previsto | Situación |
|---|---|---|
| `@dnd-kit/core` | *Drag and drop* accesible | Prevista; no instalada |
| CSS Modules, CSS global y variables CSS | Estilos, sin frameworks ni librerías adicionales | Aprobado; responsive con media queries |
| Estado en `App.tsx` o `react-router` | Navegación | Decisión pendiente |
| `localStorage` | Persistencia del progreso | API del navegador; uso no implementado |
| Vercel o Netlify | Despliegue | Proveedor pendiente |
| Herramienta de pruebas automatizadas | Pruebas | Pendiente de definir |
| Integración y entrega continuas | Verificaciones automáticas | Pendiente de definir |

## Estructura del repositorio

La aplicación se encuentra en la subcarpeta `AprendizajeRBR/`. **Los comandos de npm deben ejecutarse dentro de ella.**

```text
.                        # Raíz del repositorio
├── README.md            # Este documento
├── LICENSE              # CC0 1.0 Universal
└── AprendizajeRBR/      # Aplicación web
    ├── CLAUDE.md        # Contexto del producto y convenciones para asistentes de IA
    ├── README.md        # Documentación original de la plantilla de Vite
    ├── package.json
    ├── index.html
    ├── public/
    └── src/
```

## Instalación y ejecución

> Estos pasos se obtuvieron de `package.json` y `package-lock.json`. **No se ejecutaron durante la configuración inicial**, por lo que falta verificarlos.

### Requisitos

- Git.
- Node.js `^20.19.0`, `^22.13.0` o `>=24`, según los requisitos de las dependencias fijadas.
- npm.

### Instalación

```bash
git clone https://github.com/Teshpop/AprendizajeRBR.git
cd AprendizajeRBR/AprendizajeRBR
npm ci
```

`npm ci` instala exactamente las versiones registradas en `package-lock.json`.

### Ejecución

| Comando | Acción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo; la terminal muestra la URL local |
| `npm run lint` | Ejecuta ESLint |
| `npm run build` | Comprueba los tipos y genera la compilación de producción |
| `npm run preview` | Sirve localmente la compilación generada |

No existe todavía un comando de pruebas automatizadas.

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

> **Archivos de entorno:** el archivo `.gitignore` actual excluye `*.local`, pero **no excluye `.env`**. Revisa `git status` y `git diff --staged` antes de cada commit. Ajustar `.gitignore` está pendiente.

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

> **Pendiente:** [AprendizajeRBR/CLAUDE.md](AprendizajeRBR/CLAUDE.md) no incluye los tipos `content`, `test`, `build` ni `ci`. Mientras se alinea, la referencia es la tabla de esta sección.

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
npm run build
cd ..
```

### 5. Preparar archivos específicos

La ruta siguiente es un ejemplo; ese archivo todavía no existe.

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
| 7 | `feature/home-summary-progress` | Contratos de lecciones, motores y progreso |
| 8 | `style/polish-responsive` | Funcionalidades principales integradas |
| 9 | `chore/deploy` | MVP integrado y probado |

El orden es una recomendación de integración; no impide desarrollar en paralelo.

## Trabajo en paralelo

Una vez integrado `feature/lesson-shell`:

| Persona | Primera tarea | Segunda tarea |
|---|---|---|
| Desarrollador A | Motor de fracciones | Contenido de fracciones |
| Desarrollador B | Motor de construcción de oraciones | Contenido de First Conditional |

- Cada motor se mantiene desacoplado, en sus propios archivos o módulos.
- Los motores solo muestran la interacción y validan respuestas; el flujo de la lección corresponde a la interfaz reutilizable.
- El contenido puede desarrollarse en paralelo cuando exista un contrato JSON compartido y acordado. [AprendizajeRBR/CLAUDE.md](AprendizajeRBR/CLAUDE.md) describe el contrato previsto, que todavía no está implementado.

Trabajar en archivos distintos **no elimina el riesgo de conflictos**. Coordinen especialmente:

| Punto compartido (previsto o actual) | Riesgo |
|---|---|
| `package.json` y `package-lock.json` | Dependencias añadidas en ramas diferentes |
| `src/engines/index.ts` | Registro de motores |
| `src/lessons/index.ts` | Registro de lecciones |
| `src/types/lesson.ts` | Interfaces y contrato JSON |
| `src/App.tsx` y rutas | Navegación |
| Componentes y estilos comunes | Comportamiento y apariencia compartidos |
| `localStorage` y `useProgress.ts` | Formato del progreso |

Las rutas de `src/` son relativas a `AprendizajeRBR/`. Integren cambios pequeños con frecuencia y sincronicen las ramas después de cada merge en `develop`.

## Criterios de tarea terminada

- [ ] Cumple el alcance de su tarjeta de Trello, sin cambios ajenos.
- [ ] `npm run lint` y `npm run build` finalizan sin errores.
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
- [ ] Agregar una lección con un motor existente solo requiere crear su JSON y registrarlo.
- [ ] La instalación, el análisis estático y la compilación finalizan correctamente sobre `develop`.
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

### Disponible

- Proyecto base generado con la plantilla de Vite para React y TypeScript; la pantalla actual es la de demostración de la plantilla.
- Configuración de ESLint y TypeScript.
- Ramas `main`, `develop` y las nueve ramas de trabajo iniciales.
- Documentación del flujo de trabajo (este documento, sujeto a revisión).

### No implementado

- Motores de barras de fracciones y de construcción de oraciones.
- Lecciones de fracciones y de First Conditional.
- Interfaz reutilizable de lecciones.
- Pantalla principal, resumen y seguimiento del progreso.
- Adaptación responsive del producto.
- Pruebas automatizadas, integración continua y despliegue.

## Pendientes

| Pendiente | Responsable |
|---|---|
| Proteger `main` y `develop` | `Teshpop` |
| Evaluar la eliminación automática de ramas, después de proteger ambas | `Teshpop` |
| Revisar e integrar `feature/setup-proyecto` en `develop` | Equipo |
| Alinear los tipos de commit de `CLAUDE.md` | Equipo |
| Excluir los archivos `.env` privados en `.gitignore` | Equipo |
| Definir el tablero de Trello y sus columnas | Equipo |
| Decidir navegación | Equipo |
| Elegir la herramienta de pruebas y la integración continua | Equipo |
| Elegir el proveedor de despliegue | Equipo |
| Verificar los pasos de instalación y ejecución | Equipo |

## Licencia

Este repositorio se distribuye bajo [CC0 1.0 Universal](LICENSE).
