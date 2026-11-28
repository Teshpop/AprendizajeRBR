export type Subject = 'matematicas' | 'ingles'
export type EngineName = 'fraction-bars' | 'sentence-builder'

export interface Challenge {
  id: string
  prompt: string
  hint: string
  feedback_correct: string
  feedback_wrong: string
  data: unknown
}

export interface Lesson {
  id: string
  subject: Subject
  title: string
  engine: EngineName
  hook: string
  explore: { instructions: string; data: unknown }
  challenges: Challenge[]
  summary: { rule: string; tomorrow: string[] }
}

export interface EngineResult {
  correct: boolean
  feedback: string
}

export interface EngineProps {
  challenge: Challenge
  mode: 'explore' | 'challenge'
  onResult: (result: EngineResult) => void
}
