// El motor universal registra progreso como cualquier otro: tablero real, flujo de la
// lección, eventos conectados como en `Lesson` y las funciones de `useProgress`.
// Sin DOM: no cubre los eventos de puntero o teclado.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { equals, sum } from '@/engines/fractions/fractionMath'
import { fractionCompositionModel } from '@/engines/universal/activities/fractionComposition'
import { orderingModel } from '@/engines/universal/activities/ordering'
import { createBoard, togglePiece } from '@/engines/universal/board/board'
import { validateActivity } from '@/engines/universal/schema/validateActivity'
import { useProgress } from '@/hooks'
// La clave y las funciones puras no forman parte del barrel.
import { parseProgress, STORAGE_KEY, withChallenge, withCompleted } from '@/hooks/useProgress'
import { getLessonById, lessons } from '@/lessons'
import type { EngineState, Lesson, ProgressMap } from '@/types'
import {
  createLessonFlow,
  getActivityKey,
  getFlowEvents,
  lessonFlowReducer,
  type LessonFlowAction,
} from './lessonFlow'

/** Pulsa las piezas en orden sobre una actividad nueva y devuelve cada estado. */
function play(data: unknown, pieces: string[]): EngineState[] {
  const result = validateActivity(data, { requireSolution: true })
  if (!result.ok) throw new Error(JSON.stringify(result.issues))
  const { activity } = result
  const specs =
    activity.type === 'ordering' ? orderingModel.zones(activity) : fractionCompositionModel.zones(activity)
  const ids = activity.elements.map((element) => element.id)
  let board = createBoard(specs)
  return pieces.map((id) => {
    board = togglePiece(board, specs, ids, id).board
    return activity.type === 'ordering'
      ? orderingModel.evaluate(activity, board)
      : fractionCompositionModel.evaluate(activity, board)
  })
}

/** Piezas que resuelven un reto. */
function solutionOf(lesson: Lesson, challengeIndex: number): string[] {
  const { data } = lesson.challenges[challengeIndex]
  if ('validation' in data && data.type === 'ordering') return data.validation.answer
  if ('validation' in data && data.type === 'fraction-composition') {
    // Busca una combinación de piezas que sume la meta (como máximo 2^12 subconjuntos).
    const { elements, validation } = data
    for (let mask = 1; mask < 1 << elements.length; mask++) {
      const picked = elements.filter((_, index) => mask & (1 << index))
      if (equals(sum(picked.map((element) => element.fraction)), validation.target)) {
        return picked.map((element) => element.id)
      }
    }
  }
  throw new Error(`Falta la solución de ${lesson.id}`)
}

/** Intento que supera los primeros `solved` retos, partiendo de un progreso guardado. */
function attempt(lesson: Lesson, saved: ProgressMap, solved = lesson.challenges.length): ProgressMap {
  let progress = saved
  let flow = createLessonFlow(lesson.id, lesson.challenges.length)
  const dispatch = (action: LessonFlowAction) => {
    const next = lessonFlowReducer(flow, action)
    for (const event of getFlowEvents(flow, next)) {
      progress =
        event.type === 'challengePassed'
          ? withChallenge(progress, lesson.id, event.passed)
          : withCompleted(progress, lesson.id)
    }
    flow = next
  }
  dispatch({ type: 'start' })
  dispatch({ type: 'startChallenges' })
  for (let index = 0; index < solved; index += 1) {
    const activityKey = getActivityKey(flow)
    for (const engine of play(lesson.challenges[index].data, solutionOf(lesson, index))) {
      dispatch({ type: 'engineChanged', activityKey, engine })
    }
    dispatch({ type: 'check' })
    expect(flow.feedback).toBe('correct')
    dispatch({ type: 'next' })
  }
  return progress
}

const universal = lessons.filter((lesson) => lesson.engine === 'universal')
const others: ProgressMap = { fractions: { completed: true, bestChallenge: 1 } }

describe.each(universal.map((lesson) => [lesson.id, lesson] as const))('progreso de %s', (id, lesson) => {
  const total = lesson.challenges.length

  it('registra cada reto y la lección completada con su identificador', () => {
    expect(attempt(lesson, others)).toEqual({ ...others, [id]: { completed: true, bestChallenge: total } })
  })

  it('un intento a medias registra los retos sin completar la lección', () => {
    expect(attempt(lesson, {}, 1)[id]).toEqual({ completed: total === 1, bestChallenge: 1 })
  })

  it('repetir con peor resultado no pierde progreso', () => {
    const first = attempt(lesson, {})
    expect(attempt(lesson, first, 0)).toBe(first)
    expect(attempt(lesson, first, 1)).toBe(first)
  })

  it('el progreso sobrevive a guardarlo y volver a leerlo', () => {
    const progress = attempt(lesson, others)
    expect(parseProgress(JSON.stringify(progress))).toEqual(progress)
  })
})

describe('useProgress al abrir la aplicación', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lee de conceptia:progress el progreso de cada lección por separado', () => {
    const saved: ProgressMap = {
      'first-conditional-universal': { completed: true, bestChallenge: 1 },
      'fractions-universal': { completed: false, bestChallenge: 0 },
      'water-cycle': { completed: false, bestChallenge: 2 },
    }
    const getItem = vi.fn((key: string) => (key === STORAGE_KEY ? JSON.stringify(saved) : null))
    vi.stubGlobal('window', { localStorage: { getItem, setItem: vi.fn() } })
    let read: ProgressMap | undefined
    renderToStaticMarkup(
      createElement(() => {
        read = useProgress().progress
        return null
      }),
    )
    expect(STORAGE_KEY).toBe('conceptia:progress')
    expect(read).toEqual(saved)
    for (const id of Object.keys(saved)) expect(getLessonById(id)).toBeDefined()
  })
})
