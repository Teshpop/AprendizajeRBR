// Contratos compartidos entre lecciones, engines y LessonShell.
// Cualquier cambio aquí va en un PR pequeño y avisando a la otra persona del equipo.
import type { UniversalActivity } from './universal'

export type Subject = 'matematicas' | 'ingles' | 'ciencias' | 'programacion'

/** `explore`: sandbox sin evaluación. `challenge`: reto evaluado. */
export type EngineMode = 'explore' | 'challenge'

/** `num` y `den` son enteros mayores que 0. */
export interface Fraction {
  num: number
  den: number
}

export interface FractionBarsData {
  target: Fraction
  /** Cada elemento es una pieza física; puede haber repetidas. */
  pieces: Fraction[]
}

export interface SentenceBuilderData {
  /** Incluye las piezas distractoras; puede haber textos repetidos. */
  pieces: string[]
  /** Orden correcto. `answer.length` es el número de ranuras. */
  answer: string[]
}

export interface Challenge<TData> {
  /** Único dentro de la lección. */
  id: string
  prompt: string
  hint: string
  feedback_correct: string
  feedback_wrong: string
  data: TData
}

interface LessonOf<TEngine extends string, TData> {
  /** Único. También es la clave del progreso. */
  id: string
  subject: Subject
  title: string
  engine: TEngine
  /** Gancho cotidiano; también describe la lección. */
  hook: string
  /** Mismo tipo de datos que un reto, pero no se evalúa. */
  explore: { instructions: string; data: TData }
  /** El contenido definitivo tiene 3 (2 si hay que recortar). El shell admite 1 o más. */
  challenges: Challenge<TData>[]
  summary: { rule: string; tomorrow: string[] }
}

/** Unión discriminada por `engine`: cada engine tiene su propio tipo de datos. */
export type Lesson =
  | LessonOf<'fraction-bars', FractionBarsData>
  | LessonOf<'sentence-builder', SentenceBuilderData>
  /** Experimental: cada `data` es una actividad autocontenida (ver `universal.ts`). */
  | LessonOf<'universal', UniversalActivity>

export type EngineName = Lesson['engine']

export interface EngineState {
  /** Hay una respuesta completa: el shell habilita «Comprobar». */
  ready: boolean
  /** Resultado de la validación propia del engine. */
  correct: boolean
}

/**
 * Contrato de todo engine.
 * - Guarda su propio estado, valida y avisa con `onChange` en cada cambio hecho
 *   por el usuario (desde el manejador del evento, no al montarse).
 * - No muestra «Comprobar», pista ni feedback, y no avanza de reto.
 * - No necesita reiniciarse solo: el shell lo vuelve a montar cambiando su `key`.
 * - Identifica cada pieza por su posición en `data.pieces` (`p0`, `p1`, ...).
 */
export interface EngineProps<TData> {
  data: TData
  /** En `explore` no se valida y el shell ignora `onChange`. */
  mode: EngineMode
  /** `true` tras acertar: las piezas no se pueden mover. */
  locked: boolean
  onChange: (state: EngineState) => void
}

/** Props de `EngineView`, que elige el engine según `lesson.engine`. */
export interface EngineViewProps {
  lesson: Lesson
  mode: EngineMode
  /** Índice válido de `lesson.challenges`. Se ignora en `explore`. */
  challengeIndex: number
  locked: boolean
  onChange: (state: EngineState) => void
}

/**
 * Contrato de `LessonShell` (se implementa en feature/lesson-shell).
 * Controla Gancho, Explorar, Retos y Resumen, además de «Comprobar», pista,
 * feedback, «Siguiente», «Reiniciar» y «Repetir». No accede a `localStorage`.
 *
 * Monta `EngineView` con una `key` formada por lección, paso, reto y contador de
 * reinicios. Cuando la `key` cambia, el shell vuelve su `EngineState` a
 * `{ ready: false, correct: false }`.
 */
export interface LessonShellProps {
  lesson: Lesson
  /** Se llama al superar un reto, con el total superado en el intento actual. */
  onChallengePassed: (passed: number) => void
  /** Se llama al llegar al Resumen. */
  onComplete: () => void
  /** Botón «Inicio». */
  onExit: () => void
}
