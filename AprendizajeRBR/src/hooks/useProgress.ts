import { useCallback, useState } from 'react'
import type { LessonProgress, ProgressMap, UseProgressResult } from '@/types'

export const STORAGE_KEY = 'conceptia:progress'

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function parseEntry(value: unknown): LessonProgress | null {
  if (!isObject(value)) return null
  const { completed, bestChallenge } = value
  if (typeof completed !== 'boolean') return null
  if (typeof bestChallenge !== 'number' || !Number.isInteger(bestChallenge) || bestChallenge < 0) return null
  return { completed, bestChallenge }
}

/**
 * Lee el progreso guardado. Descarta sin errores el JSON roto, las formas inesperadas
 * y las entradas inválidas; las válidas se conservan.
 */
export function parseProgress(raw: string | null): ProgressMap {
  if (raw === null) return {}
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return {}
  }
  if (!isObject(data)) return {}

  const progress: ProgressMap = {}
  for (const [lessonId, value] of Object.entries(data)) {
    const entry = parseEntry(value)
    if (entry) progress[lessonId] = entry
  }
  return progress
}

const emptyEntry: LessonProgress = { completed: false, bestChallenge: 0 }

/** `bestChallenge = max(anterior, passed)`. Sin cambios devuelve el mismo objeto. */
export function withChallenge(progress: ProgressMap, lessonId: string, passed: number): ProgressMap {
  const entry = progress[lessonId] ?? emptyEntry
  if (passed <= entry.bestChallenge) return progress
  return { ...progress, [lessonId]: { ...entry, bestChallenge: passed } }
}

/** Marca la lección como completada; nunca se revierte. */
export function withCompleted(progress: ProgressMap, lessonId: string): ProgressMap {
  const entry = progress[lessonId] ?? emptyEntry
  if (entry.completed) return progress
  return { ...progress, [lessonId]: { ...entry, completed: true } }
}

function readStorage(): ProgressMap {
  try {
    return parseProgress(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return {}
  }
}

function writeStorage(progress: ProgressMap) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Sin localStorage (modo privado, cuota llena): el progreso sigue en memoria.
  }
}

/** Progreso de todas las lecciones. Es el único punto que toca `localStorage`. */
function useProgress(): UseProgressResult {
  const [progress, setProgress] = useState(readStorage)

  const update = useCallback((change: (current: ProgressMap) => ProgressMap) => {
    setProgress((current) => {
      const next = change(current)
      if (next !== current) writeStorage(next)
      return next
    })
  }, [])

  const recordChallenge = useCallback(
    (lessonId: string, passed: number) => update((current) => withChallenge(current, lessonId, passed)),
    [update],
  )

  const completeLesson = useCallback(
    (lessonId: string) => update((current) => withCompleted(current, lessonId)),
    [update],
  )

  return { progress, recordChallenge, completeLesson }
}

export default useProgress
