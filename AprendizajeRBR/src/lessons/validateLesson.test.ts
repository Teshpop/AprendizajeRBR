import { describe, expect, it, vi } from 'vitest'
import { lessons } from './index'
import { getInvalidReason, selectLessons } from './validateLesson'

const sentence = { pieces: ['a'], answer: ['a'] }
const fraction = { target: { num: 1, den: 2 }, pieces: [{ num: 1, den: 2 }] }

const challenge = (id: string, data: unknown = sentence) => ({
  id,
  prompt: 'Reto',
  hint: 'Pista',
  feedback_correct: 'Bien',
  feedback_wrong: 'Revisa',
  data,
})

const lesson = (fields: Record<string, unknown> = {}) => ({
  id: 'prueba',
  subject: 'ingles',
  title: 'Título',
  engine: 'sentence-builder',
  hook: 'Gancho',
  explore: { instructions: 'Explora', data: sentence },
  challenges: [challenge('c1')],
  summary: { rule: 'Regla', tomorrow: ['Uso'] },
  ...fields,
})

const universalLesson = (data: unknown) =>
  lesson({ engine: 'universal', explore: { instructions: 'Explora', data }, challenges: [challenge('c1', data)] })

const fractionLesson = (fields: Record<string, unknown> = {}) =>
  lesson({
    id: 'fracciones',
    subject: 'matematicas',
    engine: 'fraction-bars',
    explore: { instructions: 'Explora', data: fraction },
    challenges: [challenge('c1', fraction)],
    ...fields,
  })

describe('getInvalidReason', () => {
  it('acepta lecciones completas de cada engine', () => {
    expect(getInvalidReason(lesson())).toBeNull()
    expect(getInvalidReason(fractionLesson())).toBeNull()
  })

  it('del engine universal solo exige que los datos sean un objeto: el motor los valida', () => {
    expect(getInvalidReason(universalLesson({}))).toBeNull()
    expect(getInvalidReason(universalLesson(null))).toContain('explore.data')
    expect(getInvalidReason(universalLesson([]))).toContain('explore.data')
  })

  it.each(['matematicas', 'ingles', 'ciencias', 'programacion'])('reconoce la materia %s', (subject) => {
    expect(getInvalidReason(lesson({ subject }))).toBeNull()
  })

  it.each<[string, unknown, string]>([
    ['null', null, 'no es un objeto'],
    ['una lista', [], 'no es un objeto'],
    ['sin id', lesson({ id: ' ' }), '"id"'],
    ['sin título', lesson({ title: undefined }), '"title"'],
    ['sin gancho', lesson({ hook: 5 }), '"hook"'],
    ['materia desconocida', lesson({ subject: 'ciencia' }), '"subject"'],
    ['materia heredada de Object', lesson({ subject: 'toString' }), '"subject"'],
    ['materia que no es texto', lesson({ subject: { toString: 1 } }), '"subject"'],
    ['engine desconocido', lesson({ engine: 'otro' }), '"engine"'],
    ['engine que no es texto', lesson({ engine: { toString: 1 } }), '"engine"'],
    ['sin exploración', lesson({ explore: undefined }), '"explore"'],
    ['exploración sin instrucciones', lesson({ explore: { data: sentence } }), 'explore.instructions'],
    ['exploración sin datos', lesson({ explore: { instructions: 'x' } }), 'explore.data'],
    ['datos de otro engine', lesson({ explore: { instructions: 'x', data: fraction } }), 'explore.data'],
    ['sin retos', lesson({ challenges: [] }), 'no tiene retos'],
    ['retos que no son lista', lesson({ challenges: {} }), 'no tiene retos'],
    ['reto que no es objeto', lesson({ challenges: [null] }), 'challenges[0]'],
    ['reto sin pista', lesson({ challenges: [{ ...challenge('c1'), hint: '' }] }), 'challenges[0].hint'],
    ['reto sin datos', lesson({ challenges: [challenge('c1', null)] }), 'challenges[0].data'],
    [
      'segundo reto con datos rotos',
      lesson({ challenges: [challenge('c1'), challenge('c2', { pieces: ['a'] })] }),
      'challenges[1].data',
    ],
    ['ids de reto repetidos', lesson({ challenges: [challenge('c1'), challenge('c1')] }), 'repetido'],
    ['resumen sin regla', lesson({ summary: { tomorrow: ['x'] } }), '"summary"'],
    ['resumen sin usos', lesson({ summary: { rule: 'x', tomorrow: [] } }), '"summary"'],
    ['fracción con denominador cero', fractionLesson({ explore: { instructions: 'x', data: { ...fraction, target: { num: 1, den: 0 } } } }), 'explore.data'],
  ])('rechaza %s', (_, value, reason) => {
    expect(getInvalidReason(value)).toContain(reason)
  })
})

describe('selectLessons', () => {
  it('omite solo las lecciones inválidas y explica por qué', () => {
    const warn = vi.fn()
    const result = selectLessons(
      { './a.json': lesson({ id: 'a' }), './b.json': lesson({ subject: 'x' }), './c.json': lesson({ id: 'c' }) },
      warn,
    )
    expect(result.map(({ id }) => id)).toEqual(['a', 'c'])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('./b.json')
  })

  it('omite todas las lecciones que comparten un id y conserva las demás', () => {
    const warn = vi.fn()
    const files = {
      './a.json': lesson({ id: 'a' }),
      './m.json': lesson({ title: 'M' }),
      './z.json': lesson({ title: 'Z' }),
    }
    expect(selectLessons(files, warn).map(({ id }) => id)).toEqual(['a'])
    expect(warn).toHaveBeenCalledTimes(2)
    for (const [message] of warn.mock.calls) {
      expect(message).toContain('"prueba"')
      expect(message).toContain('./m.json, ./z.json')
    }
  })

  it('un archivo nuevo anterior en orden alfabético no sustituye a una lección existente', () => {
    const original = { './fractions.json': fractionLesson({ id: 'fractions' }) }
    const withCopy = { './a-copia.json': fractionLesson({ id: 'fractions', title: 'Copia' }), ...original }
    expect(selectLessons(original, vi.fn())).toHaveLength(1)
    expect(selectLessons(withCopy, vi.fn())).toEqual([])
  })

  it('el resultado no depende del orden de entrada', () => {
    const entries: [string, unknown][] = [
      ['./c.json', lesson({ id: 'c' })],
      ['./a.json', lesson({ id: 'repetido' })],
      ['./b.json', lesson({ id: 'b' })],
      ['./d.json', lesson({ id: 'repetido' })],
    ]
    const ids = (list: [string, unknown][]) =>
      selectLessons(Object.fromEntries(list), vi.fn()).map(({ id }) => id)
    expect(ids(entries)).toEqual(['b', 'c'])
    expect(ids([...entries].reverse())).toEqual(['b', 'c'])
  })

  it('una lección inválida no vuelve ambiguo su id', () => {
    const files = { './a.json': lesson({ title: '' }), './b.json': lesson() }
    expect(selectLessons(files, vi.fn())).toHaveLength(1)
  })
})

describe('lecciones del repositorio', () => {
  const files = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' })

  // El cargador omite en silencio para la aplicación: aquí debe fallar la prueba.
  it('no se omite ningún archivo', () => {
    expect(Object.entries(files).map(([path, value]) => [path, getInvalidReason(value)])).toEqual(
      Object.keys(files).map((path) => [path, null]),
    )
    expect(lessons).toHaveLength(Object.keys(files).length)
  })

  it('las dos lecciones originales siguen disponibles', () => {
    expect(lessons.map(({ id }) => id)).toEqual(expect.arrayContaining(['fractions', 'first-conditional']))
  })
})
