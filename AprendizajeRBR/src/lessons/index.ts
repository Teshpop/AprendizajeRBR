// Barrel + cargador de lecciones: cada *.json de esta carpeta es una lección.
// Agregar una lección con un engine existente = solo crear su JSON aquí.
import type { EngineName, Lesson, Subject } from '@/types'

// `Record` obliga a añadir una entrada al declarar un engine nuevo.
const engineNames: Record<EngineName, true> = { 'fraction-bars': true, 'sentence-builder': true }

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Motivo por el que el JSON no es una lección usable, o `null` si lo es. */
function getInvalidReason(value: unknown): string | null {
  if (!isObject(value)) return 'no es un objeto'
  if (typeof value.id !== 'string' || value.id.trim() === '') return 'falta "id"'
  if (typeof value.engine !== 'string' || !Object.hasOwn(engineNames, value.engine)) {
    return `"engine" inválido (${String(value.engine)})`
  }
  if (!Array.isArray(value.challenges) || value.challenges.length === 0) return 'no tiene retos'
  return null
}

const modules = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' })

// Aquí solo se descartan lecciones rotas; la forma completa se comprueba en lessons.test.ts.
export const lessons: Lesson[] = Object.entries(modules).flatMap(([path, value]) => {
  const reason = getInvalidReason(value)
  if (reason) {
    console.warn(`[lessons] Se ignoró ${path}: ${reason}`)
    return []
  }
  return [value as Lesson]
})

export function getLessonById(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id)
}

export function getLessonsBySubject(subject: Subject): Lesson[] {
  return lessons.filter((lesson) => lesson.subject === subject)
}
