import { describe, expect, it } from 'vitest'
import { lessons } from '@/lessons'
import type { EngineState } from '@/types'
import {
  canCheck,
  createLessonFlow,
  getActivityKey,
  getFlowEvents,
  getStepStatus,
  isLastChallenge,
  isLocked,
  lessonFlowReducer,
  lessonSteps,
  type LessonFlowAction,
  type LessonFlowEvent,
  type LessonFlowState,
} from './lessonFlow'

// El número de retos de prueba se pasa al flujo: no se crean lecciones que aparezcan en la app.

const right: EngineState = { ready: true, correct: true }
const wrong: EngineState = { ready: true, correct: false }
const incomplete: EngineState = { ready: false, correct: false }

/** Reproduce lo que hace el shell: aplica acciones y acumula los sucesos de los callbacks. */
function createSession(totalChallenges = 1, lessonId = 'prueba') {
  let state = createLessonFlow(lessonId, totalChallenges)
  const events: LessonFlowEvent[] = []

  function send(action: LessonFlowAction) {
    const next = lessonFlowReducer(state, action)
    events.push(...getFlowEvents(state, next))
    state = next
  }

  const session = {
    events,
    send,
    get state(): LessonFlowState {
      return state
    },
    /** Equivale a que el engine montado ahora llame a `onChange`. */
    answer(engine: EngineState) {
      send({ type: 'engineChanged', activityKey: getActivityKey(state), engine })
    },
    goToChallenges() {
      send({ type: 'start' })
      send({ type: 'startChallenges' })
    },
    passChallenge() {
      session.answer(right)
      send({ type: 'check' })
      send({ type: 'next' })
    },
  }
  return session
}

const completions = (events: LessonFlowEvent[]) => events.filter((event) => event.type === 'completed')

describe('navegación', () => {
  it('recorre Gancho, Exploración, Retos y Resumen', () => {
    const session = createSession()
    expect(session.state.step).toBe('hook')
    session.send({ type: 'start' })
    expect(session.state.step).toBe('explore')
    session.send({ type: 'startChallenges' })
    expect(session.state.step).toBe('challenges')
    session.passChallenge()
    expect(session.state.step).toBe('summary')
  })

  it('no permite saltar pasos', () => {
    const initial = createLessonFlow('prueba', 2)
    const actions: LessonFlowAction[] = [
      { type: 'startChallenges' },
      { type: 'check' },
      { type: 'next' },
      { type: 'reset' },
      { type: 'toggleHint' },
      { type: 'restart' },
    ]
    for (const action of actions) expect(lessonFlowReducer(initial, action)).toBe(initial)
  })

  it('indica el estado de cada paso', () => {
    expect(lessonSteps.map((step) => getStepStatus(step, 'challenges'))).toEqual([
      'completed',
      'completed',
      'current',
      'pending',
    ])
  })
})

describe('exploración', () => {
  it('ignora lo que informa el engine y no permite comprobar', () => {
    const session = createSession()
    session.send({ type: 'start' })
    const before = session.state
    session.answer(right)
    session.send({ type: 'check' })
    expect(session.state).toBe(before)
    expect(session.events).toEqual([])
  })

  it('no traslada su respuesta al primer reto', () => {
    const session = createSession()
    session.goToChallenges()
    expect(session.state.engine).toEqual(incomplete)
    expect(canCheck(session.state)).toBe(false)
  })
})

describe('comprobar', () => {
  it('está deshabilitado mientras la respuesta no esté completa', () => {
    const session = createSession()
    session.goToChallenges()
    session.answer({ ready: false, correct: true })
    expect(canCheck(session.state)).toBe(false)
    session.send({ type: 'check' })
    expect(session.state.feedback).toBeNull()
    expect(session.state.checkCount).toBe(0)
  })

  it('se habilita con la respuesta completa y vuelve a deshabilitarse si deja de estarlo', () => {
    const session = createSession()
    session.goToChallenges()
    session.answer(wrong)
    expect(canCheck(session.state)).toBe(true)
    session.answer(incomplete)
    expect(canCheck(session.state)).toBe(false)
  })

  it('no muestra feedback hasta que se comprueba', () => {
    const session = createSession()
    session.goToChallenges()
    session.answer(right)
    expect(session.state.feedback).toBeNull()
    expect(isLocked(session.state)).toBe(false)
  })

  it('marca la respuesta incorrecta sin bloquear ni permitir avanzar', () => {
    const session = createSession()
    session.goToChallenges()
    session.answer(wrong)
    session.send({ type: 'check' })
    expect(session.state.feedback).toBe('wrong')
    expect(isLocked(session.state)).toBe(false)
    session.send({ type: 'next' })
    expect(session.state.step).toBe('challenges')
    expect(session.events).toEqual([])
  })

  it('borra el feedback al cambiar la respuesta y admite reintentos sin límite', () => {
    const session = createSession()
    session.goToChallenges()
    for (let attempt = 0; attempt < 20; attempt++) {
      session.answer(wrong)
      expect(session.state.feedback).toBeNull()
      session.send({ type: 'check' })
      expect(session.state.feedback).toBe('wrong')
    }
    session.answer(right)
    session.send({ type: 'check' })
    expect(session.state.feedback).toBe('correct')
    expect(session.state.checkCount).toBe(21)
  })

  it('bloquea la actividad tras acertar e ignora cambios posteriores', () => {
    const session = createSession()
    session.goToChallenges()
    session.answer(right)
    session.send({ type: 'check' })
    expect(isLocked(session.state)).toBe(true)
    expect(canCheck(session.state)).toBe(false)
    const locked = session.state
    session.answer(wrong)
    session.send({ type: 'check' })
    session.send({ type: 'reset' })
    expect(session.state).toBe(locked)
  })
})

describe('pista', () => {
  it('se muestra y se oculta sin alterar la respuesta', () => {
    const session = createSession()
    session.goToChallenges()
    session.answer(wrong)
    session.send({ type: 'toggleHint' })
    expect(session.state.hintVisible).toBe(true)
    expect(session.state.engine).toEqual(wrong)
    session.send({ type: 'toggleHint' })
    expect(session.state.hintVisible).toBe(false)
  })

  it('sigue visible al reintentar y disponible tras acertar', () => {
    const session = createSession()
    session.goToChallenges()
    session.send({ type: 'toggleHint' })
    session.answer(wrong)
    session.send({ type: 'check' })
    session.answer(right)
    session.send({ type: 'check' })
    expect(session.state.hintVisible).toBe(true)
    session.send({ type: 'toggleHint' })
    expect(session.state.hintVisible).toBe(false)
  })
})

describe('un solo reto', () => {
  it('es también el último y notifica el reto y la finalización una vez', () => {
    const session = createSession(1)
    session.goToChallenges()
    expect(isLastChallenge(session.state)).toBe(true)
    session.passChallenge()
    expect(session.events).toEqual([{ type: 'challengePassed', passed: 1 }, { type: 'completed' }])
  })
})

describe('varios retos', () => {
  it('avanza en orden y notifica el total acumulado', () => {
    const session = createSession(3)
    session.goToChallenges()
    for (const index of [0, 1, 2]) {
      expect(session.state.challengeIndex).toBe(index)
      expect(isLastChallenge(session.state)).toBe(index === 2)
      session.passChallenge()
    }
    expect(session.state.step).toBe('summary')
    expect(session.events).toEqual([
      { type: 'challengePassed', passed: 1 },
      { type: 'challengePassed', passed: 2 },
      { type: 'challengePassed', passed: 3 },
      { type: 'completed' },
    ])
  })

  it('empieza cada reto sin respuesta, feedback ni pista', () => {
    const session = createSession(2)
    session.goToChallenges()
    session.send({ type: 'toggleHint' })
    session.passChallenge()
    expect(session.state).toMatchObject({
      challengeIndex: 1,
      engine: incomplete,
      feedback: null,
      hintVisible: false,
    })
  })

  it('no registra dos veces el mismo reto aunque se repitan las acciones', () => {
    const session = createSession(2)
    session.goToChallenges()
    session.answer(right)
    session.send({ type: 'check' })
    session.send({ type: 'check' })
    session.send({ type: 'reset' })
    session.answer(right)
    session.send({ type: 'check' })
    expect(session.events).toEqual([{ type: 'challengePassed', passed: 1 }])
    session.send({ type: 'next' })
    session.send({ type: 'next' })
    expect(session.state.challengeIndex).toBe(1)
  })

  it('ignora avisos tardíos del engine de un reto anterior', () => {
    const session = createSession(2)
    session.goToChallenges()
    const staleKey = getActivityKey(session.state)
    session.passChallenge()
    const current = session.state
    session.send({ type: 'engineChanged', activityKey: staleKey, engine: right })
    expect(session.state).toBe(current)
  })
})

describe('reiniciar el reto', () => {
  it('cambia la key y no deja respuesta, feedback ni pista', () => {
    const session = createSession()
    session.goToChallenges()
    session.send({ type: 'toggleHint' })
    session.answer(wrong)
    session.send({ type: 'check' })
    const previousKey = getActivityKey(session.state)
    session.send({ type: 'reset' })
    expect(getActivityKey(session.state)).not.toBe(previousKey)
    expect(session.state).toMatchObject({ engine: incomplete, feedback: null, hintVisible: false })
  })

  it('ignora avisos tardíos del engine anterior al reinicio', () => {
    const session = createSession()
    session.goToChallenges()
    const staleKey = getActivityKey(session.state)
    session.send({ type: 'reset' })
    session.send({ type: 'engineChanged', activityKey: staleKey, engine: right })
    expect(canCheck(session.state)).toBe(false)
  })

  it('conserva los retos anteriores y no vuelve a notificarlos', () => {
    const session = createSession(3)
    session.goToChallenges()
    session.passChallenge()
    session.answer(wrong)
    session.send({ type: 'reset' })
    expect(session.state.challengeIndex).toBe(1)
    expect(session.state.passedChallenges).toEqual([0])
    expect(session.events).toEqual([{ type: 'challengePassed', passed: 1 }])
  })
})

describe('finalización y repetición', () => {
  it('completa una sola vez por intento', () => {
    const session = createSession()
    session.goToChallenges()
    session.passChallenge()
    session.send({ type: 'next' })
    session.send({ type: 'check' })
    session.send({ type: 'startChallenges' })
    expect(completions(session.events)).toHaveLength(1)
  })

  it('repetir inicia un intento nuevo desde el Gancho, sin notificar nada', () => {
    const session = createSession(2)
    session.goToChallenges()
    session.passChallenge()
    session.passChallenge()
    const eventCount = session.events.length
    session.send({ type: 'restart' })
    expect(session.state).toMatchObject({
      step: 'hook',
      challengeIndex: 0,
      passedChallenges: [],
      checkCount: 0,
      engine: incomplete,
      feedback: null,
      hintVisible: false,
    })
    expect(session.events).toHaveLength(eventCount)
  })

  it('el segundo intento vuelve a notificar desde el primer reto', () => {
    const session = createSession(1)
    session.goToChallenges()
    session.passChallenge()
    session.send({ type: 'restart' })
    session.goToChallenges()
    session.passChallenge()
    expect(session.events).toEqual([
      { type: 'challengePassed', passed: 1 },
      { type: 'completed' },
      { type: 'challengePassed', passed: 1 },
      { type: 'completed' },
    ])
  })

  it('no reutiliza la key de una actividad del intento anterior', () => {
    const session = createSession()
    session.goToChallenges()
    const firstKey = getActivityKey(session.state)
    session.passChallenge()
    session.send({ type: 'restart' })
    session.goToChallenges()
    expect(getActivityKey(session.state)).not.toBe(firstKey)
  })
})

describe('key de actividad', () => {
  it('distingue lección, paso y reto', () => {
    const base = createLessonFlow('a', 2)
    const keys = [
      base,
      { ...base, lessonId: 'b' },
      { ...base, step: 'explore' as const },
      { ...base, challengeIndex: 1 },
    ].map(getActivityKey)
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe.each(lessons)('flujo con la lección $id', (lesson) => {
  it('se completa de principio a fin', () => {
    const session = createSession(lesson.challenges.length, lesson.id)
    session.goToChallenges()
    for (let index = 0; index < lesson.challenges.length; index++) session.passChallenge()
    expect(session.state.step).toBe('summary')
    expect(session.state.passedChallenges).toHaveLength(lesson.challenges.length)
    expect(completions(session.events)).toHaveLength(1)
  })
})
