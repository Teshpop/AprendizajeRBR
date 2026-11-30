import { describe, expect, it } from 'vitest'
import { fractionTemplate, lessons, orderingTemplate } from '@/lessons'
import {
  builtInLessonIds,
  checkCustomLesson,
  checkLessonText,
  lessonFileName,
  MAX_CHALLENGES,
  parseStoredCustomLessons,
} from './customLessons'

/** Copia profunda editable de la plantilla de ordenar. */
const draft = (): Record<string, unknown> & typeof orderingTemplate => structuredClone(orderingTemplate)

const issuesOf = (value: unknown) => {
  const check = checkCustomLesson(value)
  return check.ok ? [] : check.issues
}

describe('plantillas', () => {
  it.each([
    ['ordenar', orderingTemplate],
    ['fracciones', fractionTemplate],
  ])('la plantilla de %s es una lección válida', (_, template) => {
    expect(issuesOf(template)).toEqual([])
  })

  it('no usan ids de lecciones del repositorio', () => {
    expect(builtInLessonIds.has(orderingTemplate.id)).toBe(false)
    expect(builtInLessonIds.has(fractionTemplate.id)).toBe(false)
  })
})

describe('checkCustomLesson', () => {
  it('acepta cualquier lección universal del repositorio con un id nuevo', () => {
    for (const lesson of lessons) {
      expect(issuesOf({ ...lesson, id: `copia-${lesson.id}` }), lesson.id).toEqual([])
    }
  })

  it('rechaza un id que ya usa una lección de Conceptia', () => {
    expect(issuesOf({ ...draft(), id: 'water-cycle' })).toEqual([
      'El id "water-cycle" ya lo usa una lección de Conceptia: elige otro.',
    ])
  })

  it('rechaza ids con mayúsculas, espacios o acentos', () => {
    for (const id of ['Mi Leccion', 'lección', '-empieza-con-guion']) {
      expect(issuesOf({ ...draft(), id })[0]).toContain('"id" solo admite')
    }
  })

  it('rechaza listas: se sube una lección a la vez', () => {
    expect(issuesOf([draft()])[0]).toContain('una lección a la vez')
  })

  it('pide "universal" si el engine es otro, aunque no exista', () => {
    expect(issuesOf({ ...draft(), engine: 'otro' })).toEqual(['"engine" debe ser "universal" (es "otro").'])
  })

  it('rechaza los motores originales', () => {
    const lesson = { ...draft(), engine: 'sentence-builder', explore: { instructions: 'x', data: { pieces: ['a'], answer: ['a'] } } }
    lesson.challenges = [{ ...draft().challenges[0], data: { pieces: ['a'], answer: ['a'] } }] as never
    expect(issuesOf(lesson)).toEqual(['"engine" debe ser "universal" (es "sentence-builder").'])
  })

  it('explica la falta de campos obligatorios', () => {
    const withoutTitle: Record<string, unknown> = draft()
    delete withoutTitle.title
    expect(issuesOf(withoutTitle)).toEqual(['Estructura de la lección: falta "title".'])
    expect(issuesOf({ ...draft(), subject: 'historia' })[0]).toContain('"subject" desconocido')
  })

  it('señala el reto y la ubicación de un error del esquema', () => {
    const lesson = draft()
    lesson.challenges[0].data.validation.answer = ['nueva', 'no-existe']
    expect(issuesOf(lesson)).toEqual([
      'Reto 1 ("c1") › validation.answer[1]: no existe un elemento con id "no-existe"',
    ])
  })

  it('exige que los retos de fracciones tengan solución', () => {
    const lesson = structuredClone(fractionTemplate)
    lesson.challenges[0].data.validation.target = { num: 1, den: 3 }
    expect(issuesOf(lesson)[0]).toContain('ninguna combinación de piezas suma 1/3')
  })

  it('aplica las reglas pedagógicas', () => {
    const lesson = draft()
    lesson.challenges[0].data.elements[0].text = 'x'.repeat(81)
    expect(issuesOf(lesson)).toEqual(['Regla de calidad: hay textos de más de 80 caracteres.'])
  })

  it('limita el número de retos y el largo de los textos', () => {
    const lesson = draft()
    lesson.challenges = Array.from({ length: MAX_CHALLENGES + 1 }, (_, index) => ({
      ...draft().challenges[0],
      id: `c${index}`,
    }))
    lesson.hook = 'a'.repeat(301)
    const issues = issuesOf(lesson)
    expect(issues).toContain(`Hay ${MAX_CHALLENGES + 1} retos: el máximo es ${MAX_CHALLENGES}.`)
    expect(issues).toContain('"hook" tiene más de 300 caracteres.')
  })

  it('reúne varios problemas a la vez', () => {
    const lesson = { ...draft(), id: 'water-cycle', title: 't'.repeat(81) }
    expect(issuesOf(lesson)).toHaveLength(2)
  })
})

describe('checkLessonText', () => {
  it('avisa si no hay contenido', () => {
    const check = checkLessonText('   ')
    expect(check.ok).toBe(false)
  })

  it('explica que el JSON está mal escrito', () => {
    const check = checkLessonText('{ "id": "a", }')
    expect(check.ok ? '' : check.issues[0]).toContain('no es JSON válido')
  })

  it('valida el texto de una plantilla', () => {
    expect(checkLessonText(JSON.stringify(orderingTemplate)).ok).toBe(true)
  })
})

describe('parseStoredCustomLessons', () => {
  it('lee las lecciones guardadas y descarta lo inválido o repetido', () => {
    const raw = JSON.stringify([orderingTemplate, { id: 'rota' }, orderingTemplate, fractionTemplate])
    expect(parseStoredCustomLessons(raw).map(({ id }) => id)).toEqual([orderingTemplate.id, fractionTemplate.id])
  })

  it('tolera datos ausentes o corruptos', () => {
    expect(parseStoredCustomLessons(null)).toEqual([])
    expect(parseStoredCustomLessons('{roto')).toEqual([])
    expect(parseStoredCustomLessons('{"no":"es lista"}')).toEqual([])
  })

  it('descarta una lección guardada si su id pasa a ser de Conceptia', () => {
    const raw = JSON.stringify([orderingTemplate])
    expect(parseStoredCustomLessons(raw, new Set([orderingTemplate.id]))).toEqual([])
  })
})

it('nombra el archivo de descarga con el id', () => {
  expect(lessonFileName({ id: 'mi-leccion' })).toBe('mi-leccion.json')
})
