// Las reproducciones experimentales conservan el contenido de las lecciones
// originales: mismos textos pedagógicos, mismas piezas y mismas respuestas.
import { describe, expect, it } from 'vitest'
import { fractionCompositionModel } from '@/engines/universal/activities/fractionComposition'
import type { Lesson } from '@/types'
import { getLessonById, lessons } from './index'

/** Todo lo que lee el alumno fuera de las piezas, salvo el título. */
const pedagogy = ({ subject, hook, explore, challenges, summary }: Lesson) => ({
  subject,
  hook,
  instructions: explore.instructions,
  challenges: challenges.map(({ id, prompt, hint, feedback_correct, feedback_wrong }) => ({
    id,
    prompt,
    hint,
    feedback_correct,
    feedback_wrong,
  })),
  summary,
})

/** Piezas y respuesta de cada paso, en un formato común a ambos esquemas. */
function activities({ explore, challenges }: Lesson) {
  return [explore, ...challenges].map(({ data }) => {
    if ('elements' in data) {
      if (data.type === 'fraction-composition') {
        return { pieces: data.elements.map((element) => element.fraction), solution: data.validation.target }
      }
      const textOf = (id: string) => data.elements.find((element) => element.id === id)?.text
      return { pieces: data.elements.map((element) => element.text), solution: data.validation.answer.map(textOf) }
    }
    return { pieces: data.pieces, solution: 'target' in data ? data.target : data.answer }
  })
}

describe.each(['first-conditional', 'fractions'])('copia universal de %s', (originalId) => {
  const original = getLessonById(originalId) as Lesson
  const copy = getLessonById(`${originalId}-universal`) as Lesson

  it('convive con la original, que sigue en su motor', () => {
    expect(copy.engine).toBe('universal')
    expect(original.engine).not.toBe('universal')
    expect(lessons).toContain(original)
    expect(lessons).toContain(copy)
  })

  it('conserva el contenido pedagógico e identifica la copia en el título', () => {
    expect(copy.title).toBe(`${original.title} (universal)`)
    expect(pedagogy(copy)).toEqual(pedagogy(original))
  })

  it('usa las mismas piezas y las mismas respuestas en cada paso', () => {
    expect(activities(copy)).toEqual(activities(original))
  })
})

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
