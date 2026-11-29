// Comportamiento propio de las lecciones reproducidas con el motor universal. Las
// originales ya no están en el repositorio: sus datos quedan en engines/fixtures.
import { describe, expect, it } from 'vitest'
import { fractionCompositionModel } from '@/engines/universal/activities/fractionComposition'
import type { Lesson } from '@/types'
import { getLessonById } from './index'

describe('copia universal de fracciones', () => {
  const copy = getLessonById('fractions-universal') as Lesson

  it('acepta distintas combinaciones equivalentes', () => {
    const { data } = copy.challenges[0]
    if (!('elements' in data) || data.type !== 'fraction-composition') throw new Error('Se esperaba una composición')
    const accepted = (ids: string[]) => fractionCompositionModel.evaluate(data, { zones: [ids] }).correct
    expect(accepted(['medio', 'cuarto-1'])).toBe(true)
    expect(accepted(['cuarto-1', 'cuarto-2', 'cuarto-3'])).toBe(true)
    expect(accepted(['medio', 'octavo-1', 'octavo-2'])).toBe(true)
    expect(accepted(['cuarto-1', 'cuarto-2', 'octavo-1', 'octavo-2'])).toBe(true)
    expect(accepted(['medio', 'octavo-1'])).toBe(false)
  })
})

describe('copia universal en inglés', () => {
  it('declara el idioma de las piezas', () => {
    const copy = getLessonById('first-conditional-universal') as Lesson
    for (const { data } of [copy.explore, ...copy.challenges]) expect(data).toMatchObject({ lang: 'en' })
  })
})
