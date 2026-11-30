// Lecciones creadas por el usuario: validación del JSON que sube y lectura de las que
// guardó. Usa las mismas comprobaciones que las lecciones del repositorio: estructura
// (`getInvalidReason`), esquema del motor universal y reglas pedagógicas.
import { getPedagogicalIssues, validateActivity } from '@/engines/universal'
import { getInvalidReason, lessons } from '@/lessons'
import type { Lesson, UniversalActivity } from '@/types'

export const MAX_CUSTOM_LESSONS = 30
export const MAX_FILE_BYTES = 100_000
export const MAX_CHALLENGES = 10
const MAX_ID_LENGTH = 60
const MAX_TITLE_LENGTH = 80
const MAX_LONG_TEXT = 300
const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/

/** Ids de las lecciones del repositorio: una lección del usuario no puede usarlos. */
export const builtInLessonIds: ReadonlySet<string> = new Set(lessons.map((lesson) => lesson.id))

export type CustomLessonCheck = { ok: true; lesson: Lesson } | { ok: false; issues: string[] }

const issuesOf = (validation: ReturnType<typeof validateActivity>, where: string) =>
  validation.ok ? [] : validation.issues.map(({ path, message }) => `${where}${path ? ` › ${path}` : ''}: ${message}`)

/** Textos largos de la lección que no deben pasar de `MAX_LONG_TEXT` caracteres. */
function longTexts(lesson: Lesson): [string, string][] {
  return [
    ['hook', lesson.hook],
    ['explore.instructions', lesson.explore.instructions],
    ['summary.rule', lesson.summary.rule],
    ...lesson.summary.tomorrow.map((text, index): [string, string] => [`summary.tomorrow[${index}]`, text]),
    ...lesson.challenges.flatMap((challenge, index) =>
      (['prompt', 'hint', 'feedback_correct', 'feedback_wrong'] as const).map((key): [string, string] => [
        `challenges[${index}].${key}`,
        challenge[key],
      ]),
    ),
  ]
}

/**
 * Comprueba que un valor sea una lección universal válida, que se pueda jugar y que no
 * choque con las lecciones del repositorio. Devuelve todos los problemas encontrados,
 * en español y con su ubicación, para que el usuario pueda corregirlos.
 */
export function checkCustomLesson(value: unknown, reservedIds: ReadonlySet<string> = builtInLessonIds): CustomLessonCheck {
  if (Array.isArray(value)) return { ok: false, issues: ['Sube una lección a la vez: un solo objeto { … }, no una lista [ … ].'] }

  // Antes que la estructura: un engine distinto no se valida, solo se explica qué poner.
  if (typeof value === 'object' && value !== null && 'engine' in value && value.engine !== 'universal') {
    return { ok: false, issues: [`"engine" debe ser "universal" (es ${JSON.stringify(value.engine)}).`] }
  }

  const structural = getInvalidReason(value)
  if (structural) return { ok: false, issues: [`Estructura de la lección: ${structural}.`] }

  const lesson = value as Lesson
  const issues: string[] = []
  if (!ID_PATTERN.test(lesson.id) || lesson.id.length > MAX_ID_LENGTH) {
    issues.push(`"id" solo admite minúsculas, dígitos y guiones, y como máximo ${MAX_ID_LENGTH} caracteres (p. ej. "mi-leccion").`)
  } else if (reservedIds.has(lesson.id)) {
    issues.push(`El id "${lesson.id}" ya lo usa una lección de Conceptia: elige otro.`)
  }
  if (lesson.title.length > MAX_TITLE_LENGTH) issues.push(`"title" tiene más de ${MAX_TITLE_LENGTH} caracteres.`)
  if (lesson.challenges.length > MAX_CHALLENGES) issues.push(`Hay ${lesson.challenges.length} retos: el máximo es ${MAX_CHALLENGES}.`)
  for (const [path, text] of longTexts(lesson)) {
    if (text.length > MAX_LONG_TEXT) issues.push(`"${path}" tiene más de ${MAX_LONG_TEXT} caracteres.`)
  }

  const explore = validateActivity(lesson.explore.data)
  const challenges = lesson.challenges.map((challenge) => validateActivity(challenge.data, { requireSolution: true }))
  issues.push(...issuesOf(explore, 'Exploración'))
  challenges.forEach((validation, index) =>
    issues.push(...issuesOf(validation, `Reto ${index + 1} ("${lesson.challenges[index].id}")`)),
  )

  // Las reglas pedagógicas solo tienen sentido sobre actividades que ya son válidas.
  if (explore.ok && challenges.every((validation) => validation.ok)) {
    const activities = [lesson.explore.data, ...lesson.challenges.map(({ data }) => data)] as UniversalActivity[]
    issues.push(...getPedagogicalIssues(activities).map((issue) => `Regla de calidad: ${issue}.`))
  }

  return issues.length > 0 ? { ok: false, issues } : { ok: true, lesson }
}

/** Lee el texto de un archivo o del área de texto y lo valida como lección. */
export function checkLessonText(text: string, reservedIds: ReadonlySet<string> = builtInLessonIds): CustomLessonCheck {
  if (text.trim() === '') return { ok: false, issues: ['No hay contenido: sube un archivo .json o pega el JSON de tu lección.'] }
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return { ok: false, issues: [`El texto no es JSON válido (${detail}). Revisa comas, comillas y llaves.`] }
  }
  return checkCustomLesson(value, reservedIds)
}

/**
 * Lecciones guardadas en el navegador. Descarta sin errores el JSON roto, las lecciones
 * que ya no son válidas y los ids repetidos (se queda la primera).
 */
export function parseStoredCustomLessons(raw: string | null, reservedIds: ReadonlySet<string> = builtInLessonIds): Lesson[] {
  if (raw === null) return []
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []

  const seen = new Set<string>()
  return data.flatMap((value) => {
    const check = checkCustomLesson(value, reservedIds)
    if (!check.ok || seen.has(check.lesson.id)) return []
    seen.add(check.lesson.id)
    return [check.lesson]
  })
}

/** Nombre de archivo para descargar una lección. */
export const lessonFileName = (lesson: Pick<Lesson, 'id'>) => `${lesson.id}.json`
