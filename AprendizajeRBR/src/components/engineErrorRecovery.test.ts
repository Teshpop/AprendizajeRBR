// Un error de renderizado en el motor universal no puede dejar un reto comprobable
// ni superado. Une el aislamiento de errores con el flujo real de la lección.
// (React solo invoca el aislamiento en un navegador; aquí se llaman sus métodos.)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ActivityErrorBoundary from '@/engines/universal/ActivityErrorBoundary'
import type { EngineState } from '@/types'
import {
  canCheck,
  createLessonFlow,
  getActivityKey,
  getFlowEvents,
  lessonFlowReducer,
  type LessonFlowAction,
  type LessonFlowEvent,
} from './lessonFlow'

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

/** Una lección en su primer reto, con el motor conectado como lo hace el shell. */
function createSession() {
  let state = createLessonFlow('prueba', 2)
  const events: LessonFlowEvent[] = []
  const dispatch = (action: LessonFlowAction) => {
    const next = lessonFlowReducer(state, action)
    events.push(...getFlowEvents(state, next))
    state = next
  }
  dispatch({ type: 'start' })
  dispatch({ type: 'startChallenges' })
  const activityKey = getActivityKey(state)
  const onChange = vi.fn((engine: EngineState) => dispatch({ type: 'engineChanged', activityKey, engine }))
  const boundary = new ActivityErrorBoundary({ onChange, children: null })
  const crash = () => boundary.componentDidCatch(new Error('fallo de prueba'), { componentStack: '' })
  return { dispatch, onChange, crash, events, state: () => state }
}

const solved = { ready: true, correct: true }

describe('error de renderizado tras comunicar una respuesta', () => {
  it('invalida una respuesta correcta antes de comprobarla', () => {
    const session = createSession()
    session.onChange(solved)
    expect(canCheck(session.state())).toBe(true)

    session.crash()
    expect(session.state().engine).toEqual({ ready: false, correct: false })
    expect(canCheck(session.state())).toBe(false)

    session.dispatch({ type: 'check' })
    session.dispatch({ type: 'next' })
    expect(session.state()).toMatchObject({ step: 'challenges', challengeIndex: 0, feedback: null, checkCount: 0 })
    expect(session.state().passedChallenges).toEqual([])
    expect(session.events).toEqual([])
  })

  it('borra un intento fallido y no permite repetirlo', () => {
    const session = createSession()
    session.onChange({ ready: true, correct: false })
    session.dispatch({ type: 'check' })
    session.crash()
    expect(session.state().feedback).toBeNull()
    expect(canCheck(session.state())).toBe(false)
  })

  it('avisa una sola vez', () => {
    const session = createSession()
    session.crash()
    session.crash()
    expect(session.onChange).toHaveBeenCalledTimes(1)
    expect(session.onChange).toHaveBeenCalledWith({ ready: false, correct: false })
  })

  it('conserva un acierto ya comprobado y no registra progreso nuevo', () => {
    const session = createSession()
    session.onChange(solved)
    session.dispatch({ type: 'check' })
    const registered = [...session.events]
    expect(registered).toEqual([{ type: 'challengePassed', passed: 1 }])

    session.crash()
    expect(session.state().feedback).toBe('correct')
    expect(session.events).toEqual(registered)
  })

  it('reiniciar el reto deja el estado limpio para un montaje nuevo', () => {
    const session = createSession()
    session.onChange(solved)
    session.crash()
    const failedKey = getActivityKey(session.state())
    session.dispatch({ type: 'reset' })
    expect(getActivityKey(session.state())).not.toBe(failedKey)
    expect(session.state().engine).toEqual({ ready: false, correct: false })
  })

  it('al capturar el error cambia a la vista de error', () => {
    expect(ActivityErrorBoundary.getDerivedStateFromError()).toEqual({ failed: true })
  })
})
