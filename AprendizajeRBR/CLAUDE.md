# Conceptia — Contexto del proyecto para la IA

> Lee este archivo completo antes de escribir código. Si algo no está aquí, pregunta antes de asumir.

## 1. Qué es
**Conceptia** es una app web educativa que enseña conceptos abstractos o difíciles mediante **interacción visual** (drag & drop), no lectura. Cada lección es una escena con un solo concepto y una aplicación cotidiana.

- **Idioma de la interfaz y contenido:** español (el contenido de inglés incluye frases en inglés).
- **Público:** estudiantes de secundaria/preparatoria y adultos que quieren reforzar.
- **Tipo de entrega:** MVP de ~6 horas. Prioriza que funcione sobre que sea perfecto.

## 2. Alcance del MVP (lo que SÍ se hace)
- 2 materias, **1 lección por materia**:
  1. **Matemáticas — Fracciones equivalentes** (engine `fraction-bars`)
  2. **Inglés — First conditional** (engine `sentence-builder`)
- Pantallas: Home, Lección (4 pasos), Resumen.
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
| Framework | React + Vite + TypeScript |
| Drag & drop | `@dnd-kit/core` |
| Estilos | CSS Modules (`Componente.module.css`) y CSS global con variables en `src/index.css`; responsive con media queries. Sin frameworks ni librerías de estilos |
| Enrutado | Estado simple en `App.tsx` o `react-router` si hace falta |
| Persistencia | `localStorage` |
| Deploy | Vercel o Netlify |

## 5. Estructura de carpetas
```
/src
  /components    → LessonShell, Stepper, Feedback, ProgressBar, LessonCard, index.ts (barrel)
  /engines       → FractionBarsEngine.tsx, SentenceBuilderEngine.tsx, index.ts (barrel + registro)
  /lessons       → fractions.json, first-conditional.json, index.ts (barrel + lista de lecciones)
  /hooks         → useProgress.ts, index.ts (barrel)
  /types         → lesson.ts, index.ts (barrel)
  /pages         → Home.tsx, Lesson.tsx, Summary.tsx, index.ts (barrel)
  App.tsx
  main.tsx
```

## 6. Flujo de una lección (4 pasos)
1. **Gancho:** problema cotidiano en 1–2 líneas + botón "Empezar".
2. **Explorar:** sandbox libre sin evaluación; el alumno juega con las piezas.
3. **Retos:** 3 retos de dificultad creciente con botón "Comprobar", pista y feedback.
4. **Resumen:** regla en una frase + "cómo lo uso mañana" + botones "Repetir" / "Inicio".

El `LessonShell` controla los pasos, la barra de progreso y el feedback. **Los engines solo renderizan la interacción y validan; no conocen el flujo.**

## 7. Arquitectura de engines
Cada lección declara en su JSON un campo `engine`. `engines/index.ts` mapea ese nombre a un componente React.

Contrato que todo engine debe cumplir:

```ts
interface EngineProps {
  challenge: Challenge;          // datos del reto actual
  mode: "explore" | "challenge"; // explore = sin validar
  onResult: (result: { correct: boolean; feedback: string }) => void;
}
```

Agregar un tema nuevo con un engine existente = **solo crear un JSON** y registrarlo en `lessons/index.ts`. Agregar una interacción nueva = crear un engine nuevo y registrarlo.

## 8. Esquema JSON de lección
```ts
interface Lesson {
  id: string;
  subject: "matematicas" | "ingles";
  title: string;
  engine: "fraction-bars" | "sentence-builder";
  hook: string;                  // gancho cotidiano
  explore: { instructions: string; data: unknown };
  challenges: Challenge[];       // exactamente 3 en el MVP
  summary: { rule: string; tomorrow: string[] };
}

interface Challenge {
  id: string;
  prompt: string;
  hint: string;
  feedback_correct: string;
  feedback_wrong: string;
  data: unknown;                 // depende del engine (ver abajo)
}
```

### 8.1 Engine `fraction-bars`
`data` de cada reto:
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

### 8.2 Engine `sentence-builder`
`data` de cada reto:
```json
{
  "pieces": ["If it rains,", "we will stay home", "we stayed home"],
  "answer": ["If it rains,", "we will stay home"]
}
```
- El alumno arrastra cláusulas a ranuras ordenadas.
- **Validación:** el orden y contenido de las ranuras debe coincidir con `answer`.
- Las piezas distractoras (incorrectas) están incluidas en `pieces` pero no en `answer`.

## 9. Persistencia (localStorage)
Clave: `conceptia:progress`
```json
{ "fractions": { "completed": true, "bestChallenge": 3 },
  "first-conditional": { "completed": false, "bestChallenge": 1 } }
```
Todo acceso a `localStorage` va dentro de `try/catch` y vive solo en `useProgress.ts`.

## 10. Diseño y UX
- **Mobile-first**: una columna en móvil, dos paneles (enunciado | escena) en escritorio.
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
- Commits con **Conventional Commits** (`feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`).

## 12. Cómo debe trabajar la IA
1. Antes de programar, confirma qué tarea del tablero se está resolviendo.
2. Haz cambios pequeños y enfocados en esa tarea; no refactorices lo que no se pidió.
3. Si propones una dependencia nueva, justifícala brevemente.
4. Entrega código que compile y corra; indica cómo probarlo.
5. Si el tiempo es corto, **recorta funcionalidad (ej. 2 retos en vez de 3) antes que calidad visual o claridad del feedback**.
6. Si hay ambigüedad, pregunta una sola cosa concreta.

## 13. Definición de terminado (por tarea)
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
```json
{
  "id": "first-conditional",
  "subject": "ingles",
  "title": "First conditional",
  "engine": "sentence-builder",
  "hook": "Si mañana llueve, ¿qué harás? Aprende a expresar planes y promesas posibles.",
  "explore": {
    "instructions": "Arrastra las cláusulas y mira cómo cambia el significado.",
    "data": { "pieces": ["If it rains,", "we will stay home", "we stayed home"] }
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
