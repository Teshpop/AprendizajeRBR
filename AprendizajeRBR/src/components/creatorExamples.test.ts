import { describe, expect, it } from 'vitest'
import { getPedagogicalIssues, validateActivity } from '@/engines/universal'
import type { UniversalActivity } from '@/types'
import { fractionExample, orderingExample } from './creatorExamples'

describe.each([
  ['ordenar', orderingExample],
  ['fracciones', fractionExample],
])('ejemplo de la guía: %s', (_, example) => {
  const activity: unknown = JSON.parse(example)

  it('es una actividad válida y con solución', () => {
    const result = validateActivity(activity, { requireSolution: true })
    expect(result.ok ? [] : result.issues).toEqual([])
  })

  it('cumple las reglas pedagógicas', () => {
    expect(getPedagogicalIssues([activity as UniversalActivity])).toEqual([])
  })
})
