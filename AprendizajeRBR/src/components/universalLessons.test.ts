// Recorrido completo de las lecciones universales reproducidas: datos reales, tablero,
// validación de la actividad y flujo de la lección. Sin DOM: no cubre el renderizado
// interactivo ni los eventos de puntero o teclado.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { EngineView } from '@/engines'
import { fractionCompositionModel } from '@/engines/universal/activities/fractionComposition'
import { orderingModel } from '@/engines/universal/activities/ordering'
import { createBoard, togglePiece, type Board } from '@/engines/universal/board/board'
import { validateActivity } from '@/engines/universal/schema/validateActivity'
import { getLessonById } from '@/lessons'
import type { EngineState, Lesson, UniversalActivity } from '@/types'
import LessonShell from './LessonShell'
import {
  canCheck,
  createLessonFlow,
  getActivityKey,
  getFlowEvents,
  isLocked,
  lessonFlowReducer,
  type LessonFlowAction,
  type LessonFlowEvent,
} from './lessonFlow'

// La guarda de clics del motor universal escucha en `window`, que no existe en Node.
beforeAll(() => vi.stubGlobal('window', new EventTarget()))
afterAll(() => vi.unstubAllGlobals())

/** Una actividad en marcha: pulsar piezas cambia el tablero y devuelve el estado. */
function mount(data: unknown) {
  const result = validateActivity(data, { requireSolution: true })
  if (!result.ok) throw new Error(JSON.stringify(result.issues))
  const activity: UniversalActivity = result.activity
  const model =
    activity.type === 'ordering'
      ? { zones: () => orderingModel.zones(activity), evaluate: (b: Board) => orderingModel.evaluate(activity, b) }
      : {
          zones: () => fractionCompositionModel.zones(activity),
          evaluate: (b: Board) => fractionCompositionModel.evaluate(activity, b),
        }
  const specs = model.zones()
  const ids = activity.elements.map((element) => element.id)
  let board = createBoard(specs)
  return (id: string): EngineState => {
    const move = togglePiece(board, specs, ids, id)
    expect(move.kind).not.toBe('none')
    board = move.board
    return model.evaluate(board)
  }
}

// Lista explícita: agregar lecciones nuevas no obliga a editar esta prueba.
const answers = [
  { id: 'first-conditional-universal', wrong: ['if-it-rains', 'we-stayed'], right: ['if-it-rains', 'we-will-stay'] },
  { id: 'fractions-universal', wrong: ['medio', 'octavo-1'], right: ['medio', 'cuarto-1'] },
]

describe.each(answers)('recorrido de $id', ({ id, wrong, right }) => {
  const lesson = getLessonById(id) as Lesson

  it('muestra el gancho y su materia al abrirse', () => {
    const html = renderToStaticMarkup(
      createElement(LessonShell, { lesson, onChallengePassed: vi.fn(), onComplete: vi.fn(), onExit: vi.fn() }),
    )
    expect(html).toContain(lesson.title)
    expect(html).toContain(lesson.subject === 'ingles' ? 'Inglés' : 'Matemáticas')
    expect(html).toContain('Empezar')
  })

  it('muestra sus actividades con el motor universal', () => {
    for (const mode of ['explore', 'challenge'] as const) {
      const html = renderToStaticMarkup(
        createElement(EngineView, { lesson, mode, challengeIndex: 0, locked: false, onChange: vi.fn() }),
      )
      expect(html).toContain('data-engine="universal"')
      expect(html).not.toContain('role="alert"')
    }
  })

  it('completa Gancho, Exploración, Retos y Resumen, y se puede repetir', () => {
    let flow = createLessonFlow(lesson.id, lesson.challenges.length)
    const events: LessonFlowEvent[] = []
    const dispatch = (action: LessonFlowAction) => {
      const next = lessonFlowReducer(flow, action)
      events.push(...getFlowEvents(flow, next))
      flow = next
    }
    const report = (engine: EngineState) =>
      dispatch({ type: 'engineChanged', activityKey: getActivityKey(flow), engine })
    const place = (ids: string[]) => {
      const press = mount(lesson.challenges[flow.challengeIndex].data)
      ids.forEach((piece) => report(press(piece)))
      return press
    }

    // Exploración: se juega sin evaluación ni progreso.
    dispatch({ type: 'start' })
    expect(flow.step).toBe('explore')
    report(mount(lesson.explore.data)(right[0]))
    dispatch({ type: 'check' })
    expect(flow).toMatchObject({ step: 'explore', feedback: null, checkCount: 0 })

    dispatch({ type: 'startChallenges' })
    expect(canCheck(flow)).toBe(false)

    // Respuesta incorrecta, pista y limpieza del feedback al modificar.
    const press = place(wrong)
    expect(flow.engine).toEqual({ ready: true, correct: false })
    dispatch({ type: 'check' })
    expect(flow.feedback).toBe('wrong')
    dispatch({ type: 'toggleHint' })
    expect(flow.hintVisible).toBe(true)
    report(press(wrong[1]))
    expect(flow.feedback).toBeNull()

    // Reiniciar descarta la actividad.
    const previousKey = getActivityKey(flow)
    dispatch({ type: 'reset' })
    expect(getActivityKey(flow)).not.toBe(previousKey)
    expect(canCheck(flow)).toBe(false)
    expect(events).toEqual([])

    // Respuesta correcta: se bloquea y se registra una sola vez.
    place(right)
    expect(flow.engine).toEqual({ ready: true, correct: true })
    dispatch({ type: 'check' })
    expect(flow.feedback).toBe('correct')
    expect(isLocked(flow)).toBe(true)
    report({ ready: false, correct: false })
    dispatch({ type: 'reset' })
    expect(isLocked(flow)).toBe(true)

    dispatch({ type: 'next' })
    expect(flow.step).toBe('summary')
    expect(events).toEqual([{ type: 'challengePassed', passed: 1 }, { type: 'completed' }])

    dispatch({ type: 'restart' })
    expect(flow).toMatchObject({ step: 'hook', passedChallenges: [], checkCount: 0 })
  })
})
