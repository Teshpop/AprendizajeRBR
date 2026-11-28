// Lógica pura del flujo de una lección. No conoce engines, materias ni React.
import type { EngineState } from '@/types'

export const lessonSteps = ['hook', 'explore', 'challenges', 'summary'] as const

export type LessonStep = (typeof lessonSteps)[number]

export type StepStatus = 'completed' | 'current' | 'pending'

export type FeedbackResult = 'correct' | 'wrong'

export interface LessonFlowState {
  lessonId: string
  totalChallenges: number
  step: LessonStep
  challengeIndex: number
  engine: EngineState
  /** Resultado de la última comprobación; `null` si no hay o si la respuesta cambió. */
  feedback: FeedbackResult | null
  hintVisible: boolean
  /** Solo crece, también al repetir: así ninguna `key` de actividad se reutiliza. */
  resetCount: number
  /** Índices de los retos superados en el intento actual. */
  passedChallenges: number[]
  /** Veces que se pulsó «Comprobar» en el intento actual. */
  checkCount: number
}

export type LessonFlowAction =
  | { type: 'start' }
  | { type: 'startChallenges' }
  | { type: 'engineChanged'; activityKey: string; engine: EngineState }
  | { type: 'check' }
  | { type: 'toggleHint' }
  | { type: 'reset' }
  | { type: 'next' }
  | { type: 'restart' }

/** Sucesos que el shell comunica mediante sus callbacks. */
export type LessonFlowEvent = { type: 'challengePassed'; passed: number } | { type: 'completed' }

/** Estado propio de una actividad: se descarta al cambiar de reto o reiniciar. */
const freshActivity = {
  engine: { ready: false, correct: false },
  feedback: null,
  hintVisible: false,
}

export function createLessonFlow(lessonId: string, totalChallenges: number): LessonFlowState {
  return {
    ...freshActivity,
    lessonId,
    totalChallenges,
    step: 'hook',
    challengeIndex: 0,
    resetCount: 0,
    passedChallenges: [],
    checkCount: 0,
  }
}

/** `key` de `EngineView`: al cambiar, el engine se vuelve a montar. */
export function getActivityKey({ lessonId, step, challengeIndex, resetCount }: LessonFlowState): string {
  return `${lessonId}:${step}:${challengeIndex}:${resetCount}`
}

/** Tras acertar, la actividad queda bloqueada hasta avanzar. */
export function isLocked(state: LessonFlowState): boolean {
  return state.feedback === 'correct'
}

export function canCheck(state: LessonFlowState): boolean {
  return state.step === 'challenges' && state.engine.ready && !isLocked(state)
}

export function isLastChallenge(state: LessonFlowState): boolean {
  return state.challengeIndex === state.totalChallenges - 1
}

export function getStepStatus(step: LessonStep, current: LessonStep): StepStatus {
  const difference = lessonSteps.indexOf(step) - lessonSteps.indexOf(current)
  if (difference === 0) return 'current'
  return difference < 0 ? 'completed' : 'pending'
}

/** Una acción que no corresponde al estado actual devuelve el mismo objeto. */
export function lessonFlowReducer(state: LessonFlowState, action: LessonFlowAction): LessonFlowState {
  switch (action.type) {
    case 'start':
      return state.step === 'hook' ? { ...state, step: 'explore' } : state

    case 'startChallenges':
      return state.step === 'explore' ? { ...state, ...freshActivity, step: 'challenges' } : state

    case 'engineChanged':
      // Se ignoran la exploración, los cambios tras acertar y los avisos de un engine ya sustituido.
      if (state.step !== 'challenges' || isLocked(state) || action.activityKey !== getActivityKey(state)) {
        return state
      }
      return { ...state, engine: action.engine, feedback: null }

    case 'check': {
      if (!canCheck(state)) return state
      const checked = { ...state, checkCount: state.checkCount + 1 }
      if (!state.engine.correct) return { ...checked, feedback: 'wrong' }
      const passedChallenges = state.passedChallenges.includes(state.challengeIndex)
        ? state.passedChallenges
        : [...state.passedChallenges, state.challengeIndex]
      return { ...checked, feedback: 'correct', passedChallenges }
    }

    case 'toggleHint':
      return state.step === 'challenges' ? { ...state, hintVisible: !state.hintVisible } : state

    case 'reset':
      if (state.step !== 'challenges' || isLocked(state)) return state
      return { ...state, ...freshActivity, resetCount: state.resetCount + 1 }

    case 'next':
      if (state.step !== 'challenges' || !isLocked(state)) return state
      if (isLastChallenge(state)) return { ...state, ...freshActivity, step: 'summary' }
      return { ...state, ...freshActivity, challengeIndex: state.challengeIndex + 1 }

    case 'restart':
      if (state.step !== 'summary') return state
      return { ...createLessonFlow(state.lessonId, state.totalChallenges), resetCount: state.resetCount + 1 }
  }
}

export function getFlowEvents(previous: LessonFlowState, next: LessonFlowState): LessonFlowEvent[] {
  const events: LessonFlowEvent[] = []
  const passed = next.passedChallenges.length
  if (passed > previous.passedChallenges.length) events.push({ type: 'challengePassed', passed })
  if (previous.step !== 'summary' && next.step === 'summary') events.push({ type: 'completed' })
  return events
}
