// Barrel + cargador de lecciones: cada *.json de esta carpeta es una lección.
// Agregar una lección con un engine existente = solo crear su JSON aquí.
import type { Lesson, Subject } from '@/types'
import { selectLessons } from './validateLesson'

const modules = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' })

// Aquí solo se descartan lecciones rotas; el contenido se comprueba en lessons.test.ts.
export const lessons: Lesson[] = selectLessons(modules, (message) => console.warn(message))

export function getLessonById(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id)
}

export function getLessonsBySubject(subject: Subject): Lesson[] {
  return lessons.filter((lesson) => lesson.subject === subject)
}
