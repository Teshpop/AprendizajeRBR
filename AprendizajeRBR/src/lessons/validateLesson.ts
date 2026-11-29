// Comprobación en tiempo de ejecución de las lecciones cargadas desde JSON. Evita que
// un archivo roto afecte a la aplicación: se omite y las demás siguen disponibles.
// La integridad del contenido se comprueba aparte, en lessons.test.ts.
import type { EngineName, Lesson, Subject } from '@/types'

type JsonObject = Record<string, unknown>

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

const isListOf = (value: unknown, isItem: (item: unknown) => boolean): value is unknown[] =>
  Array.isArray(value) && value.length > 0 && value.every(isItem)

const isPositiveInteger = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value > 0

const isFraction = (value: unknown) =>
  isObject(value) && isPositiveInteger(value.num) && isPositiveInteger(value.den)

// `Record` obliga a añadir una entrada al declarar una materia nueva.
const subjects: Record<Subject, true> = {
  matematicas: true,
  ingles: true,
  ciencias: true,
  programacion: true,
}

/**
 * Forma mínima de `data` que cada engine necesita para poder dibujarse sin fallar.
 * `Record` obliga a añadir una entrada al declarar un engine nuevo.
 */
const engineData: Record<EngineName, (data: JsonObject) => boolean> = {
  'fraction-bars': (data) => isFraction(data.target) && isListOf(data.pieces, isFraction),
  'sentence-builder': (data) => isListOf(data.pieces, isText) && isListOf(data.answer, isText),
  // El motor universal valida su actividad y muestra el error sin afectar al resto.
  universal: () => true,
}

const challengeTexts = ['id', 'prompt', 'hint', 'feedback_correct', 'feedback_wrong'] as const

/** Motivo por el que el JSON no es una lección usable, o `null` si lo es. */
export function getInvalidReason(value: unknown): string | null {
  if (!isObject(value)) return 'no es un objeto'
  for (const key of ['id', 'title', 'hook']) {
    if (!isText(value[key])) return `falta "${key}"`
  }
  const { subject, engine, explore, challenges, summary } = value
  if (typeof subject !== 'string' || !Object.hasOwn(subjects, subject)) {
    return `"subject" desconocido (${JSON.stringify(subject)})`
  }
  if (typeof engine !== 'string' || !Object.hasOwn(engineData, engine)) {
    return `"engine" desconocido (${JSON.stringify(engine)})`
  }
  const hasData = (data: unknown) => isObject(data) && engineData[engine as EngineName](data)

  if (!isObject(explore)) return 'falta "explore"'
  if (!isText(explore.instructions)) return 'falta "explore.instructions"'
  if (!hasData(explore.data)) return `"explore.data" no sirve para el engine ${engine}`

  if (!Array.isArray(challenges) || challenges.length === 0) return 'no tiene retos'
  const challengeIds = new Set<unknown>()
  for (const [index, challenge] of challenges.entries()) {
    const path = `challenges[${index}]`
    if (!isObject(challenge)) return `"${path}" no es un objeto`
    const missing = challengeTexts.find((key) => !isText(challenge[key]))
    if (missing) return `falta "${path}.${missing}"`
    if (challengeIds.has(challenge.id)) return `id de reto repetido (${JSON.stringify(challenge.id)})`
    challengeIds.add(challenge.id)
    if (!hasData(challenge.data)) return `"${path}.data" no sirve para el engine ${engine}`
  }

  if (!isObject(summary) || !isText(summary.rule) || !isListOf(summary.tomorrow, isText)) {
    return '"summary" incompleto'
  }
  return null
}

/**
 * Lecciones utilizables de un conjunto de archivos (`ruta → contenido`), por orden de
 * ruta. Un `id` repetido entre lecciones válidas es ambiguo: se omiten todas las que
 * lo usan, así ningún archivo sustituye a otro sin que se note. Las lecciones
 * inválidas no cuentan. Cada archivo omitido se comunica con `warn`.
 */
export function selectLessons(files: Record<string, unknown>, warn: (message: string) => void): Lesson[] {
  const valid = Object.keys(files)
    .sort()
    .flatMap((path) => {
      const value = files[path]
      const invalid = getInvalidReason(value)
      if (invalid) {
        warn(`[lessons] Se ignoró ${path}: ${invalid}`)
        return []
      }
      return [{ path, lesson: value as Lesson }]
    })

  const pathsById = new Map<string, string[]>()
  for (const { path, lesson } of valid) {
    pathsById.set(lesson.id, [...(pathsById.get(lesson.id) ?? []), path])
  }

  return valid.flatMap(({ path, lesson }) => {
    const paths = pathsById.get(lesson.id) ?? []
    if (paths.length > 1) {
      warn(`[lessons] Se ignoró ${path}: el id "${lesson.id}" está repetido en ${paths.join(', ')}`)
      return []
    }
    return [lesson]
  })
}
