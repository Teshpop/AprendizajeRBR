import { useCallback, useState } from 'react'
import type { Lesson } from '@/types'

export const CUSTOM_LESSONS_KEY = 'conceptia:custom-lessons'

export type SaveCustomLessonResult = { ok: true; replaced: boolean } | { ok: false }

/** Agrega la lección o reemplaza la que tenga el mismo id, conservando su posición. */
export function withCustomLesson(list: Lesson[], lesson: Lesson): { list: Lesson[]; replaced: boolean } {
  const index = list.findIndex((item) => item.id === lesson.id)
  if (index === -1) return { list: [...list, lesson], replaced: false }
  return { list: list.map((item, position) => (position === index ? lesson : item)), replaced: true }
}

export const withoutCustomLesson = (list: Lesson[], id: string) => list.filter((lesson) => lesson.id !== id)

function readStorage(parse: (raw: string | null) => Lesson[]): Lesson[] {
  try {
    return parse(window.localStorage.getItem(CUSTOM_LESSONS_KEY))
  } catch {
    return []
  }
}

/** `false` si el navegador no permite guardar (modo privado, cuota llena). */
function writeStorage(list: Lesson[]): boolean {
  try {
    window.localStorage.setItem(CUSTOM_LESSONS_KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

interface UseCustomLessonsResult {
  customLessons: Lesson[]
  saveCustomLesson: (lesson: Lesson) => SaveCustomLessonResult
  removeCustomLesson: (id: string) => boolean
}

/**
 * Lecciones creadas por el usuario, guardadas solo en este navegador. `parse` valida
 * lo guardado (vive en `components`, que conoce el motor universal).
 */
function useCustomLessons(parse: (raw: string | null) => Lesson[]): UseCustomLessonsResult {
  const [customLessons, setCustomLessons] = useState(() => readStorage(parse))

  // Solo se cambia el estado si se pudo guardar: lo que se ve es lo que hay guardado.
  const saveCustomLesson = useCallback(
    (lesson: Lesson): SaveCustomLessonResult => {
      const { list, replaced } = withCustomLesson(customLessons, lesson)
      if (!writeStorage(list)) return { ok: false }
      setCustomLessons(list)
      return { ok: true, replaced }
    },
    [customLessons],
  )

  const removeCustomLesson = useCallback(
    (id: string) => {
      const list = withoutCustomLesson(customLessons, id)
      if (!writeStorage(list)) return false
      setCustomLessons(list)
      return true
    },
    [customLessons],
  )

  return { customLessons, saveCustomLesson, removeCustomLesson }
}

export default useCustomLessons
