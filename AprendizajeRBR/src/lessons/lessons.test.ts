import { describe, expect, it } from 'vitest'
import { getPedagogicalIssues } from '@/engines/universal/schema/pedagogy'
import { validateActivity } from '@/engines/universal/schema/validateActivity'
import type { EngineName, Fraction, Subject, UniversalActivity } from '@/types'
import { lessons } from './index'

// Integridad mínima que cumple cualquier lección, incluidas las semillas.
// El contenido definitivo exige además 3 retos (2 si hay que recortar), dificultad
// creciente y que cada reto se pueda resolver: esas pruebas van en las ramas content/.

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

const isListOf = (value: unknown, isItem: (item: unknown) => boolean) =>
  Array.isArray(value) && value.length > 0 && value.every(isItem)

const isPositiveInteger = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value > 0

const isFraction = (value: unknown) =>
  isObject(value) && isPositiveInteger(value.num) && isPositiveInteger(value.den)

// `Record` obliga a añadir una entrada al declarar una materia o un engine nuevos.
const subjects: Record<Subject, true> = { matematicas: true, ingles: true, ciencias: true, programacion: true }

const dataValidators: Record<EngineName, (data: unknown) => boolean> = {
  'fraction-bars': (data) => isObject(data) && isFraction(data.target) && isListOf(data.pieces, isFraction),
  'sentence-builder': (data) => isObject(data) && isListOf(data.pieces, isText) && isListOf(data.answer, isText),
  universal: (data) => validateActivity(data).ok,
}

/** Cada texto de `answer` debe estar en `pieces` al menos tantas veces como se usa. */
function hasEnoughPieces(pieces: string[], answer: string[]) {
  const available = [...pieces]
  return answer.every((text) => {
    const index = available.indexOf(text)
    if (index === -1) return false
    available.splice(index, 1)
    return true
  })
}

const areUnique = (values: string[]) => new Set(values).size === values.length

describe('lista de lecciones', () => {
  it('no está vacía', () => {
    expect(lessons.length).toBeGreaterThan(0)
  })

  it('tiene ids únicos', () => {
    expect(areUnique(lessons.map((lesson) => lesson.id))).toBe(true)
  })
})

describe.each(lessons)('lección $id', (lesson) => {
  it('usa una materia y un engine válidos', () => {
    expect(Object.keys(subjects)).toContain(lesson.subject)
    expect(Object.keys(dataValidators)).toContain(lesson.engine)
  })

  it('tiene los textos obligatorios', () => {
    const texts = [
      lesson.id,
      lesson.title,
      lesson.hook,
      lesson.explore.instructions,
      lesson.summary.rule,
      ...lesson.challenges.flatMap((c) => [c.id, c.prompt, c.hint, c.feedback_correct, c.feedback_wrong]),
    ]
    expect(texts.filter((text) => !isText(text))).toEqual([])
    expect(isListOf(lesson.summary.tomorrow, isText)).toBe(true)
  })

  it('tiene al menos un reto, con ids únicos', () => {
    expect(lesson.challenges.length).toBeGreaterThan(0)
    expect(areUnique(lesson.challenges.map((challenge) => challenge.id))).toBe(true)
  })

  it('tiene datos que corresponden a su engine', () => {
    for (const { data } of [lesson.explore, ...lesson.challenges]) {
      expect(dataValidators[lesson.engine](data), JSON.stringify(data)).toBe(true)
    }
  })

  if (lesson.engine === 'sentence-builder') {
    it('tiene piezas suficientes para armar cada respuesta', () => {
      for (const { data } of [lesson.explore, ...lesson.challenges]) {
        expect(hasEnoughPieces(data.pieces, data.answer), data.answer.join(' | ')).toBe(true)
      }
    })
  }

  if (lesson.engine === 'universal') {
    it('tiene retos con solución', () => {
      for (const { data } of lesson.challenges) {
        const result = validateActivity(data, { requireSolution: true })
        expect(result.ok ? [] : result.issues).toEqual([])
      }
    })

    it('cumple las reglas pedagógicas', () => {
      expect(getPedagogicalIssues([lesson.explore, ...lesson.challenges].map(({ data }) => data))).toEqual([])
    })
  }
})

describe('reglas pedagógicas de las actividades universales', () => {
  const ordering = (texts: string[]): UniversalActivity => ({
    schemaVersion: 1,
    type: 'ordering',
    elements: texts.map((text, index) => ({ id: `p${index}`, kind: 'text', text })),
    validation: { rule: 'ordered-match', answer: texts.map((_, index) => `p${index}`) },
  })
  const composition = (pieces: Fraction[], target: Fraction): UniversalActivity => ({
    schemaVersion: 1,
    type: 'fraction-composition',
    elements: pieces.map((fraction, index) => ({ id: `p${index}`, kind: 'fraction', fraction })),
    validation: { rule: 'fraction-sum-equals', target },
  })
  const half = { num: 1, den: 2 }

  it('acepta contenido legible', () => {
    expect(getPedagogicalIssues([ordering(['a', 'b'])])).toEqual([])
    expect(getPedagogicalIssues([composition([half, half], { num: 1, den: 1 })])).toEqual([])
  })

  it.each<[string, UniversalActivity[]]>([
    ['tipos mezclados', [ordering(['a', 'b']), composition([half], half)]],
    ['una sola ranura', [ordering(['a'])]],
    ['un texto demasiado largo', [ordering(['a', 'x'.repeat(81)])]],
    ['una meta mayor que 2', [composition([half], { num: 3, den: 1 })]],
    ['demasiadas piezas', [composition(Array.from({ length: 7 }, () => half), half)]],
    ['un denominador sin color', [composition([{ num: 1, den: 5 }], half)]],
  ])('detecta %s', (_, activities) => {
    expect(getPedagogicalIssues(activities)).toHaveLength(1)
  })
})

describe('comprobaciones de integridad', () => {
  it('cuentan las piezas repetidas', () => {
    expect(hasEnoughPieces(['a', 'a', 'b'], ['a', 'b', 'a'])).toBe(true)
    expect(hasEnoughPieces(['a', 'b'], ['a', 'a'])).toBe(false)
    expect(hasEnoughPieces(['a'], ['b'])).toBe(false)
  })

  it('rechazan fracciones sin enteros o sin denominador positivo', () => {
    expect(isFraction({ num: 1, den: 4 })).toBe(true)
    expect(isFraction({ num: 1, den: 0 })).toBe(false)
    expect(isFraction({ num: 1, den: -4 })).toBe(false)
    expect(isFraction({ num: 0.5, den: 1 })).toBe(false)
    expect(isFraction({ num: '1', den: 4 })).toBe(false)
  })

  it('rechazan datos de otro engine', () => {
    const sentence = { pieces: ['a'], answer: ['a'] }
    const fraction = { target: { num: 1, den: 2 }, pieces: [{ num: 1, den: 2 }] }
    expect(dataValidators['fraction-bars'](sentence)).toBe(false)
    expect(dataValidators['sentence-builder'](fraction)).toBe(false)
  })
})
