# Conceptia — Contexto del proyecto para la IA

> Lee este archivo completo antes de escribir código. Si algo no está aquí, pregunta antes de asumir.
> Las reglas de ramas, Pull Requests y comandos están en el [README de la raíz](../README.md).

## 1. Qué es
**Conceptia** es una app web educativa que enseña conceptos abstractos o difíciles mediante **interacción visual** (drag & drop), no lectura. Cada lección es una escena con un solo concepto y una aplicación cotidiana.

- **Idioma de la interfaz y contenido:** español (el contenido de inglés incluye frases en inglés).
- **Público:** estudiantes de secundaria/preparatoria y adultos que quieren reforzar.
- **Tipo de entrega:** MVP de ~6 horas. Prioriza que funcione sobre que sea perfecto.

## 2. Alcance del MVP (lo que SÍ se hace)
- 2 materias, **1 lección por materia**:
  1. **Matemáticas — Fracciones equivalentes** (engine `fraction-bars`)
  2. **Inglés — First conditional** (engine `sentence-builder`)
- Pantallas: Home y Lección (4 pasos; el cuarto es el Resumen).
- Contenido 100% en archivos JSON.
- Progreso guardado en `localStorage`.
- Responsive (escritorio y móvil).

## 3. Fuera del MVP (NO hacer)
- ❌ 3D / Three.js
- ❌ Backend, base de datos, API
- ❌ Login, registro, cuentas
- ❌ Chat con IA, multijugador, editor para profesores
- ❌ Más materias o lecciones (solo las 2 definidas)
- ❌ Librerías pesadas innecesarias

Si una tarea te lleva a algo de esta lista, detente y avisa.

## 4. Stack
| Pieza | Tecnología |
|---|---|
| Framework | React 19 + Vite 8 + TypeScript 6 (estricto) |
| Drag & drop | `@dnd-kit/core` |
| Animaciones | `gsap` + `@gsap/react` (`useGSAP`, limpia las animaciones al desmontar). Respetan `prefers-reduced-motion` |
| Estilos | CSS Modules por componente o página y CSS global con variables en `src/index.css`; responsive con media queries. Sin frameworks ni librerías de estilos |
| Enrutado | Estado en `App.tsx`. Sin `react-router` |
| Persistencia | `localStorage` |
| Pruebas | Vitest 5, solo lógica pura (sin jsdom ni React Testing Library) |
| Gestor de paquetes | npm. Node `^22.13.0 \|\| ^24.0.0 \|\| >=26.0.0` |
| Deploy | Proveedor pendiente (Vercel o Netlify) |

La integración continua queda pospuesta.

## 5. Estructura de carpetas
Estructura objetivo. La columna derecha indica qué rama crea lo que todavía no existe.
```
/src
  /components    → LessonShell, Feedback, ProgressBar, LessonSummary (+ .module.css), lessonFlow.ts (+ .test.ts)
                   LessonCard, SubjectCard, LessonRoadmap (+ .module.css)
                   Icon.tsx e Illustration.tsx (SVG propios), subjectInfo.ts (nombre, icono e ilustración por materia)
                   index.ts (barrel)
  /engines       → EngineView.tsx (registro), index.ts (barrel)
    /fractions   → FractionBarsEngine.tsx (+ .module.css), FractionShape.tsx, TargetBar.tsx,
                   FractionPiece.tsx, DropArea.tsx, fractionMath.ts (+ .test.ts)
    /sentences   → SentenceBuilderEngine.tsx (+ .module.css), SentencePiece.tsx, DropArea.tsx,
                   sentenceCheck.ts, sentenceSlots.ts, sentenceDrag.ts (+ .test.ts de cada uno)
  /lessons       → fractions.json, first-conditional.json, index.ts (barrel + cargador con import.meta.glob), lessons.test.ts
  /hooks         → useProgress.ts (+ .test.ts), useReveal.ts (entrada escalonada con GSAP)
                   index.ts (barrel)
  /types         → lesson.ts, progress.ts, index.ts (barrel)
  /pages         → Home.tsx, Lesson.tsx, index.ts (barrel)
  App.tsx
  main.tsx
  index.css
```
No hay página `Summary`: el Resumen es el paso 4 del `LessonShell`.
Cada componente o página con estilos propios lleva su `Nombre.module.css` al lado.

**Estado actual:** `LessonShell`, los dos engines, la Home por materias y `useProgress` están implementados con el diseño claymorphism (tokens en `index.css`). `App.tsx` usa `useProgress` y recuerda la materia abierta al volver de una lección. Las dos lecciones JSON siguen siendo **semillas** de 1 reto.

## 6. Flujo de una lección (4 pasos)
1. **Gancho:** problema cotidiano en 1–2 líneas + botón "Empezar".
2. **Explorar:** sandbox libre sin evaluación; el alumno juega con las piezas.
3. **Retos:** 3 retos de dificultad creciente (2 si hay que recortar) con botón "Comprobar", pista y feedback.
4. **Resumen:** regla en una frase + "cómo lo uso mañana" + botones "Repetir" / "Inicio".

El `LessonShell` controla los cuatro pasos, la barra de progreso, "Comprobar", "Pista", el feedback, "Siguiente" y "Reiniciar", y admite cualquier número de retos ≥ 1. **Los engines solo renderizan la interacción y validan; no conocen el flujo.**

Reglas del flujo de retos:
- "Comprobar" se habilita cuando el engine informa `ready: true`.
- Muestra `feedback_correct` o `feedback_wrong` en una región `aria-live="polite"`.
- Si es incorrecto, se reintenta sin límite: las piezas se quedan donde están y cualquier cambio borra el feedback.
- Si es correcto, `locked` pasa a `true` y aparece "Siguiente"; tras el último reto viene el Resumen.

## 7. Arquitectura de engines
Cada lección declara en su JSON un campo `engine`. `engines/EngineView.tsx` es el registro: elige el componente según ese nombre y le pasa los datos del paso o reto actual.

Contrato que todo engine debe cumplir (fuente: `src/types/lesson.ts`):

```ts
interface EngineState {
  ready: boolean;    // hay una respuesta completa
  correct: boolean;  // resultado de la validación del engine
}

interface EngineProps<TData> {
  data: TData;                    // explore.data o challenges[i].data
  mode: "explore" | "challenge";  // explore = sin evaluar; el shell ignora onChange
  locked: boolean;                // true tras acertar: no se mueven las piezas
  onChange: (state: EngineState) => void;
}
```

- El engine guarda su propio estado, valida con funciones puras y llama a `onChange` en cada cambio del usuario, desde el manejador del evento (no al montarse).
- No muestra "Comprobar", pista ni feedback, y no avanza de reto.
- Respuesta completa (`ready`): en fracciones, al menos una pieza colocada; en oraciones, todas las ranuras ocupadas.
- Cada pieza se identifica por su posición en `data.pieces` (`p0`, `p1`, …), así las repetidas son distintas.
- **Reinicio:** el shell monta `EngineView` con una `key` formada por lección, paso, reto y contador de reinicios. Al cambiar la `key` se pierde el estado del engine y el shell vuelve el suyo a `{ ready: false, correct: false }`.
- **Interacción:** cada pieza es un `<button>`. Arrastre con `PointerSensor` (`activationConstraint: { distance: 6 }`) y `KeyboardSensor`. Un clic o toque lleva la pieza a la zona de suelta o a la primera ranura libre, y sobre una pieza colocada la devuelve a la bandeja. Las piezas arrastrables usan `touch-none`.

`LessonShell` recibe (`LessonShellProps`): `lesson`, `onChallengePassed(passed)`, `onComplete()` y `onExit()`.

Agregar un tema nuevo con un engine existente = **solo crear un JSON** en `src/lessons/` (el cargador lo detecta con `import.meta.glob`). Agregar una interacción nueva = declarar su tipo en `types/lesson.ts`, crear el engine, añadir su caso en `EngineView` y su validador en `lessons.test.ts`.

## 8. Esquema JSON de lección
Resumen de `src/types/lesson.ts`. `Lesson` es una unión discriminada por `engine`:

```ts
interface LessonOf<TEngine, TData> {
  id: string;                    // único; también es la clave del progreso
  subject: "matematicas" | "ingles";
  title: string;
  engine: TEngine;
  hook: string;                  // gancho cotidiano
  explore: { instructions: string; data: TData };
  challenges: Challenge<TData>[];  // 3 en el contenido definitivo (mínimo 2 si se recorta)
  summary: { rule: string; tomorrow: string[] };
}

type Lesson =
  | LessonOf<"fraction-bars", FractionBarsData>
  | LessonOf<"sentence-builder", SentenceBuilderData>;

interface Challenge<TData> {
  id: string;                    // único dentro de la lección
  prompt: string;
  hint: string;
  feedback_correct: string;
  feedback_wrong: string;
  data: TData;                   // depende del engine (ver abajo)
}
```

`explore.data` tiene la misma forma que el `data` de un reto, pero no se evalúa.

`lessons.test.ts` comprueba la integridad mínima de todas las lecciones. Cada rama `content/` añade las pruebas de su contenido definitivo: número de retos y que todos se puedan resolver.

### 8.1 Engine `fraction-bars`
`data` (`FractionBarsData`; `num` y `den` enteros mayores que 0):
```json
{
  "target": { "num": 1, "den": 2 },
  "pieces": [
    { "num": 1, "den": 4 }, { "num": 1, "den": 4 },
    { "num": 1, "den": 4 }, { "num": 1, "den": 8 }
  ]
}
```
- La barra meta muestra el valor `target`.
- El alumno arrastra piezas a la zona de suelta.
- **Validación:** la suma de las piezas colocadas debe ser igual al valor de `target` (comparar con fracciones, **no con decimales flotantes**; usar MCD o multiplicación cruzada).
- Como puede haber varias combinaciones correctas, `feedback_correct` debe valer para todas.

### 8.2 Engine `sentence-builder`
`data` (`SentenceBuilderData`; `answer.length` es el número de ranuras, también en `explore`):
```json
{
  "pieces": ["If it rains,", "we will stay home", "we stayed home"],
  "answer": ["If it rains,", "we will stay home"]
}
```
- El alumno arrastra cláusulas a ranuras ordenadas.
- **Validación:** el orden y contenido de las ranuras debe coincidir con `answer`.
- Las piezas distractoras (incorrectas) están incluidas en `pieces` pero no en `answer`.
- Si un texto se usa varias veces en `answer`, debe aparecer al menos esas veces en `pieces`.
- Cada reto debe tener un único orden válido.

## 9. Persistencia (localStorage)
Clave: `conceptia:progress`
```json
{ "fractions": { "completed": true, "bestChallenge": 3 },
  "first-conditional": { "completed": false, "bestChallenge": 1 } }
```
Todo acceso a `localStorage` va dentro de `try/catch` y vive solo en `useProgress.ts`.

Contrato en `src/types/progress.ts` (`UseProgressResult`):
- `bestChallenge`: máximo de retos superados en un mismo intento. `recordChallenge(id, passed)` guarda `max(anterior, passed)`.
- `completed`: lo marca `completeLesson(id)` al llegar al Resumen y no se revierte.
- No se reanuda una lección a medias. "Repetir" no borra el progreso.
- Los datos corruptos se descartan sin errores; sin `localStorage`, funciona en memoria.
- La lectura de datos guardados va en una función pura (`parseProgress`) con pruebas.

## 10. Diseño y UX
- **Estética claymorphism**: superficies muy redondeadas con sombra exterior suave y dos sombras interiores (`--shadow-clay`, `--shadow-clay-sm`, `--shadow-clay-pressed`; huecos con `--shadow-well`). Paleta intensa: fondo lila, naranja para la acción principal, azul eléctrico (matemáticas) y verde (inglés).
- **Sin emojis**: iconos e ilustraciones son SVG propios (`Icon`, `Illustration`).
- **Sin huecos en pantalla**: el bloque principal de cada paso crece (`flex: 1` / filas `1fr`) para llenar el alto disponible.
- **Home**: primero las materias (`SubjectCard`); al elegir una se muestran sus lecciones (`LessonCard`).
- **Progreso de la lección**: segmentos horizontales en móvil; lista vertical en la barra lateral en escritorio.
- **Mobile-first**: una columna en móvil, dos paneles (enunciado | escena) en escritorio (desde `48rem`).
- Zonas de suelta claramente visibles; resaltar al arrastrar encima.
- Feedback inmediato, amable y **explicativo** (nunca solo "incorrecto"; di por qué).
- Botón "Pista" disponible en cada reto.
- Accesible: contraste suficiente, botones grandes (≥44px), alternativa por teclado de dnd-kit activada.
- Estética limpia, colores por materia (ej. azul matemáticas, verde inglés).

## 11. Convenciones de código
- TypeScript estricto; evitar `any` (usar `unknown` + validación).
- Componentes funcionales con hooks, un componente por archivo.
- Nombres: componentes `PascalCase`, funciones/variables `camelCase`, archivos JSON `kebab-case`.
- Sin lógica de contenido hardcodeada: textos de lecciones solo en JSON.
- Comentarios solo donde la lógica no sea obvia (ej. comparación de fracciones).
- **Imports absolutos** con el alias `@/` → `src/` (definido en `paths` de `tsconfig.app.json`; Vite lo lee con `resolve.tsconfigPaths`). No usar rutas relativas tipo `../../`.
- **Barrels**: cada carpeta de `/src` tiene un `index.ts` que re-exporta sus módulos públicos. Importar siempre desde la carpeta, no desde el archivo:
  ```ts
  import { LessonShell, Feedback } from '@/components'
  import type { Lesson, EngineProps } from '@/types'
  ```
  - Al crear un componente/hook/página nuevo, agrégalo al `index.ts` de su carpeta (`export { default as Foo } from './Foo'`).
  - **Dentro de la misma carpeta** importa con ruta relativa al archivo (`./Feedback`), nunca desde su propio barrel, para evitar dependencias circulares.
  - Tipos con `import type` / `export type` (el proyecto usa `verbatimModuleSyntax`).
- **Estilos** (sin Tailwind ni otras librerías de estilos):
  - **Global** en `src/index.css`: variables en `:root` (colores, tipografía, espacios, radios, tamaño táctil), base mínima y las clases compartidas `.page` y `.button`.
  - **Por componente o página** en `Nombre.module.css`, junto a su `.tsx`: `import styles from './Nombre.module.css'`.
  - Clases de los módulos en `camelCase` (`styles.lessonTitle`). Las variantes se eligen con un mapa tipado (por ejemplo, por materia), sin construir nombres de clase por concatenación.
  - Usa las variables en lugar de repetir colores o medidas. Una variable global nueva solo si la usan varios archivos.
  - **Responsive** mobile-first: los estilos base son los de móvil y se amplían con `@media (min-width: 48rem)`. Las variables CSS no funcionan dentro de la condición de una media query.
  - Controles con `min-height: var(--touch-target)` (44 px). No quites el foco visible.
- **Pruebas** junto al archivo (`*.test.ts`), solo lógica pura. La lógica de validación va en archivos `.ts` separados del componente.
- **Dependencias entre carpetas** en un solo sentido, sin ciclos: `types` ← `lessons`, `engines` y `hooks` ← `components` ← `pages` ← `App`.
- Cambios en archivos compartidos (`package.json` y lockfile, `App.tsx`, `types/`, `engines/EngineView.tsx`, `lessons/index.ts`, `index.css`): Pull Request pequeño y avisando a la otra persona.
- Commits con **Conventional Commits** (`feat:`, `fix:`, `content:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`, `build:`, `ci:`). Detalle en el [README](../README.md#convenciones-de-commits).

## 12. Cómo debe trabajar la IA
1. Antes de programar, confirma qué tarea del tablero se está resolviendo.
2. Haz cambios pequeños y enfocados en esa tarea; no refactorices lo que no se pidió.
3. Si propones una dependencia nueva, justifícala brevemente.
4. Entrega código que compile y corra; indica cómo probarlo.
5. Si el tiempo es corto, **recorta funcionalidad (ej. 2 retos en vez de 3) antes que calidad visual o claridad del feedback**.
6. Si hay ambigüedad, pregunta una sola cosa concreta.

## 13. Definición de terminado (por tarea)
- [ ] `npm run lint`, `npm test` y `npm run build` sin errores.
- [ ] Pull Request hacia `develop` revisado.
- [ ] Funciona en escritorio y móvil.
- [ ] No rompe las otras pantallas.
- [ ] Sin errores ni warnings en consola.
- [ ] Contenido leído desde JSON (si aplica).
- [ ] Probado manualmente el flujo completo de la lección afectada.

## 14. Definición de terminado (MVP)
- [ ] Las 2 lecciones se pueden completar de inicio a fin.
- [ ] El progreso persiste al recargar.
- [ ] Agregar una lección nueva con un engine existente solo requiere un JSON.
- [ ] Desplegado con URL pública.

## 15. Ejemplo de lección (referencia)
El ejemplo muestra la forma de los datos con un solo reto; la lección definitiva tiene 3.

```json
{
  "id": "first-conditional",
  "subject": "ingles",
  "title": "First conditional",
  "engine": "sentence-builder",
  "hook": "Si mañana llueve, ¿qué harás? Aprende a expresar planes y promesas posibles.",
  "explore": {
    "instructions": "Arrastra las cláusulas y mira cómo cambia el significado.",
    "data": {
      "pieces": ["If it rains,", "we will stay home", "we stayed home"],
      "answer": ["If it rains,", "we will stay home"]
    }
  },
  "challenges": [
    {
      "id": "c1",
      "prompt": "Arma: si llueve → nos quedamos en casa",
      "hint": "Después de 'if' + presente, usa 'will' + verbo.",
      "feedback_correct": "¡Exacto! If + presente, will + verbo.",
      "feedback_wrong": "Revisa el tiempo verbal: tras 'if' va presente y después 'will'.",
      "data": {
        "pieces": ["If it rains,", "we will stay home", "we stayed home"],
        "answer": ["If it rains,", "we will stay home"]
      }
    }
  ],
  "summary": {
    "rule": "If + presente simple, will + verbo.",
    "tomorrow": ["Haz una promesa o plan con 'If... will' hoy.", "Úsalo para negociar: 'If you help me, I will help you'."]
  }
}
```

## 16. Estado actual del proyecto (actualizaciones posteriores al MVP)
> **Esta sección prevalece** sobre lo anterior cuando se contradicen (en especial §2, §3, §5 `/lessons`, §8 `subject`, §14 y el ejemplo de §15, que describen el MVP original de 2 lecciones).

### 16.1 Alcance actual
- **4 materias** (`Subject`): `matematicas`, `ingles`, `ciencias` y `programacion`.
- **20 lecciones, 5 por materia**, todas con el engine `universal` y **3 retos** de dificultad creciente:

| Materia | Lecciones (`id`) |
|---|---|
| Matemáticas | `fractions-universal`, `fraction-addition`, `fraction-subtraction`, `order-of-operations`, `linear-equations` |
| Inglés | `first-conditional-universal`, `second-conditional`, `present-perfect`, `simple-past`, `present-simple-questions` |
| Ciencias | `water-cycle`, `states-of-matter`, `food-chain`, `digestion`, `levels-of-organization` |
| Programación | `algorithm-sequence`, `conditionals`, `loops`, `variables`, `functions` |

- Agregar lecciones y materias **sí está permitido** (deja sin efecto la restricción "solo las 2 definidas" de §3).

### 16.2 Engine `universal`
- Vive en `src/engines/universal/` y `EngineView` lo elige con `engine: "universal"`. Su contrato está en `src/types/universal.ts`.
- Cada `explore.data` y cada `challenges[i].data` es una **actividad autocontenida** (`schemaVersion: 1`) de uno de dos tipos:
  - `ordering`: piezas de texto que se ordenan en ranuras. `validation: { rule: "ordered-match", answer: [ids] }`; `answer.length` es el número de ranuras. Opcional: `lang` (p. ej. `"en"`) y `layout: { direction: "inline" | "stacked", answerLabel }`.
  - `fraction-composition`: piezas de fracción que se suman hasta igualar una meta. `validation: { rule: "fraction-sum-equals", target: { num, den } }`.
- Cada elemento declara su propio `id` (minúsculas, dígitos y guiones, único en la actividad); no se usan las posiciones `p0`, `p1`…
- Límites del esquema (los aplica `validateActivity`): de 1 a 12 elementos; piezas con `num` y `den` de 1 a 12; meta con `num` de 1 a 24 y `den` de 1 a 12; enteros seguros.
- Una actividad mal configurada muestra un error (`ConfigError`, `ActivityErrorBoundary`) sin romper el resto de la app.
- Los engines `fraction-bars` y `sentence-builder` siguen en el código, pero **ninguna lección los usa**.

### 16.3 Receta para crear una lección
1. Trabaja en la rama `content/nuevas-lecciones` (ver §16.7).
2. Crea `src/lessons/<id>.json` con `engine: "universal"`; el cargador lo detecta solo.
3. Usa el **mismo tipo de actividad** en la exploración y en los 3 retos.
4. Cumple las reglas pedagógicas que comprueba `lessons.test.ts`:
   - `ordering`: al menos 2 ranuras, textos de 80 caracteres como máximo y **un único orden válido**. Las piezas distractoras van en `elements` pero no en `answer`. En inglés, declara `"lang": "en"`.
   - `fraction-composition`: meta ≤ 2, piezas que suman ≤ 3 y denominadores con color propio (1, 2, 3, 4, 6, 8 o 12). Cada reto debe tener solución, y `feedback_correct` debe valer para cualquier combinación correcta.
5. Actualiza `src/components/lessonCatalog.test.ts` (lista de lecciones) y los conteos de `src/pages/Home.test.ts` (lecciones por materia).
6. Verifica con `npm run lint`, `npm test` y `npm run build`, y juega la lección completa en escritorio y móvil.

### 16.4 Cargador de lecciones
- `src/lessons/index.ts` carga todos los `*.json` de la carpeta con `import.meta.glob` y los filtra con `selectLessons` (`validateLesson.ts`).
- Un JSON inválido o con `id` repetido se omite con `console.warn` y el resto sigue funcionando. Las lecciones se ordenan por nombre de archivo.
- Exporta `lessons`, `getLessonById(id)` y `getLessonsBySubject(subject)`.

### 16.5 Lecciones heredadas
- `fractions.json` y `first-conditional.json` (engines originales) ya no son lecciones: están en `src/engines/fixtures/` como `legacy-*.json`, porque `parity.test.ts` y `EngineView.test.ts` siguen probando los engines originales con esos datos.
- Sus versiones universales se llaman "Fracciones equivalentes" y "First conditional", y conservan los `id` `fractions-universal` y `first-conditional-universal`, que son las claves de su progreso.

### 16.6 Diseño de la Home
- Colores de las materias nuevas en `index.css`: `--color-science(-soft/-on)` y `--color-programming(-soft/-on)`.
- **`LessonCard` es un acordeón**: cerrada solo muestra el título y un chevron; al pulsarla despliega estado, gancho, recorrido, mejor intento y el botón Empezar (`aria-expanded`, `aria-controls`, detalles con `hidden`). Solo hay una abierta a la vez, todas aparecen cerradas al cambiar de materia, y la que se abre se desplaza a la vista.
- **Contenedor de lecciones** (`.lessonPanel`): en escritorio la vista de materia tiene altura fija (`clamp(22rem, calc(100dvh - 15rem), 44rem)`) y la lista se desplaza dentro, así la página no se alarga ni se estira el banner. En móvil la lista sigue el flujo normal de la página.
- Detalles que evitan que la página vuelva a crecer: `.subjectView` usa `flex: none` y `grid-template-rows: minmax(0, 1fr)`, y `.card` lleva `position: relative` para que la lista recorte el texto `.srOnly`.

### 16.7 Flujo de ramas y Pull Requests
- **Lecciones nuevas: siempre en `content/nuevas-lecciones`.** No se crean ramas nuevas para contenido. Antes de empezar, sincronízala con `develop` (`git merge origin/develop`). Después de cada merge no se borra.
- Cambios visuales: `style/polish-responsive`.
- Todo entra a `develop` por Pull Request aprobado por la otra persona, con **Create a merge commit**.
- Sin `gh` instalado, el PR se abre con el enlace `https://github.com/Teshpop/AprendizajeRBR/compare/develop...<rama>`.

### 16.8 Pruebas añadidas
- `validateLesson.test.ts` comprueba que **todas las lecciones usan el engine universal**.
- `universalProgress.test.ts` busca automáticamente una combinación de piezas que resuelva cada reto de fracciones, así cubre las lecciones nuevas sin escribir sus soluciones a mano.
- `LessonCard.test.ts` cubre el acordeón: cerrada oculta los detalles, abierta los muestra, y el botón controla su región.

### 16.9 «Crea tu lección» (contenido de los usuarios)
- Pantalla `pages/CreateContent.tsx`, accesible desde la tarjeta «¿Quieres enseñar algo?» de la Home. Reúne la guía (`CreatorGuide`), la subida (`LessonUploader`) y la lista de lecciones guardadas (`CustomLessonList`).
- El usuario sube una lección por archivo `.json` (hasta 100 KB) o pegando el JSON. Solo se aceptan lecciones con `engine: "universal"`.
- **Validación** en `components/customLessons.ts` (`checkCustomLesson`, `checkLessonText`): reutiliza `getInvalidReason`, `validateActivity` (con retos que deben tener solución) y `getPedagogicalIssues`, que ahora vive en `engines/universal/schema/pedagogy.ts` y comparten la app y `lessons.test.ts`. Además exige un `id` en minúsculas con guiones que no sea de una lección del repositorio, de 1 a 10 retos y textos largos de hasta 300 caracteres. Devuelve todos los problemas en español y con su ubicación.
- **Persistencia** en `hooks/useCustomLessons.ts`, clave `conceptia:custom-lessons`, siempre dentro de `try/catch` (deja sin efecto el «solo en `useProgress.ts`» de §9: ahora son dos puntos). Máximo 30 lecciones. Si el navegador no permite guardar, no se cambia el estado y se avisa. Subir una lección con el mismo `id` que otra propia la reemplaza.
- `App.tsx` combina las lecciones del repositorio con las propias y pasa la lista a `Home` (props `lessons`, `customIds`, `onCreate`) y a `Lesson` (prop `lesson`). Las propias llevan la etiqueta «Creada por ti» en `LessonCard` y registran progreso con su `id`.
- Plantillas descargables en `src/lessons/templates/` (fuera del alcance del cargador `./*.json`). Los ejemplos de la guía están en `components/creatorExamples.ts` y se prueban con el validador.
- Sin backend: lo subido solo existe en ese navegador. Auditoría y cuestionario de testeo en `docs/crea-tu-leccion-auditoria.md`.
