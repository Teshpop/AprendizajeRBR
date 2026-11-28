// Contrato del progreso. `useProgress` se implementa en feature/home-summary-progress,
// en `hooks/useProgress.ts`, el único archivo que accede a `localStorage`.
//
// Clave: `conceptia:progress`. Todo acceso va dentro de `try/catch`.
// - Los datos corruptos o con otra forma se descartan sin lanzar errores.
// - Si `localStorage` no está disponible, el progreso funciona solo en memoria.
// - Al recargar no se reanuda una lección a medias.
// - «Repetir» no borra `completed` ni baja `bestChallenge`.

export interface LessonProgress {
  completed: boolean
  /** Máximo de retos superados en un mismo intento (de 0 a `challenges.length`). */
  bestChallenge: number
}

/** La clave de cada entrada es `lesson.id`. */
export type ProgressMap = Record<string, LessonProgress>

export interface UseProgressResult {
  progress: ProgressMap
  /** `bestChallenge = max(anterior, passed)`. */
  recordChallenge: (lessonId: string, passed: number) => void
  /** Marca `completed`; no se revierte. */
  completeLesson: (lessonId: string) => void
}
