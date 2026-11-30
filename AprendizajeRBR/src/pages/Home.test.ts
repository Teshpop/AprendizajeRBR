// Home por materias con las lecciones que entrega el cargador (renderizado sin DOM:
// no cubre los clics, el foco ni las animaciones).
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { subjectInfo, subjectOrder } from '@/components'
import { getLessonsBySubject, lessons, orderingTemplate } from '@/lessons'
import type { Lesson, ProgressMap, Subject } from '@/types'
import Home from './Home'

const render = (
  subject: Subject | null,
  progress: ProgressMap = {},
  list: Lesson[] = lessons,
  customIds: ReadonlySet<string> = new Set(),
) =>
  renderToStaticMarkup(
    createElement(Home, {
      lessons: list,
      customIds,
      subject,
      progress,
      onSelectSubject: vi.fn(),
      onSelectLesson: vi.fn(),
      onCreate: vi.fn(),
    }),
  )

const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0
const titleOf = (title: string) => `>${title}</span>`

describe('Home: materias', () => {
  const html = render(null)

  it('ofrece un botón por cada materia con lecciones, en su orden, y otro para crear', () => {
    expect(count(html, /<button/g)).toBe(5)
    expect(html).toContain('Crea tu lección')
    const positions = subjectOrder.map((subject) => html.indexOf(`>${subjectInfo[subject].label}</span>`))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    for (const subject of subjectOrder) expect(html).toContain(subjectInfo[subject].tagline)
  })

  it('cuenta las lecciones y las completadas, en total y por materia', () => {
    expect(html).toContain(`0 de ${lessons.length} lecciones completadas`)
    const done = render(null, { 'water-cycle': { completed: true, bestChallenge: 3 } })
    expect(done).toContain(`1 de ${lessons.length} lecciones completadas`)
    expect(count(done, />1 completada</g)).toBe(1)
    expect(count(done, />0 completadas</g)).toBe(3)
    expect(count(done, />5 lecciones</g)).toBe(4)
  })
})

describe('Home: lecciones de una materia', () => {
  it('cada lección cargada aparece una sola vez, en su materia', () => {
    const views = subjectOrder.map((subject) => ({ subject, html: render(subject) }))
    for (const lesson of lessons) {
      const found = views.filter((view) => view.html.includes(titleOf(lesson.title)))
      expect(found.map((view) => view.subject)).toEqual([lesson.subject])
    }
  })

  it.each(subjectOrder)('%s: un botón por lección y otro para volver', (subject) => {
    const html = render(subject)
    const list = getLessonsBySubject(subject)
    // Cada tarjeta: el botón que la despliega y el de empezar (oculto mientras está cerrada).
    expect(count(html, /<button/g)).toBe(list.length * 2 + 1)
    expect(count(html, /aria-expanded="false"/g)).toBe(list.length)
    expect(count(html, /<article/g)).toBe(list.length)
    expect(html).toContain(`aria-label="Lecciones de ${subjectInfo[subject].label}"`)
    expect(html).toContain('Materias')
  })

  it.each([
    [
      'matematicas',
      [
        'Fracciones equivalentes',
        'Suma de fracciones con distinto denominador',
        'Jerarquía de operaciones',
        'Resta de fracciones',
        'Ecuaciones de primer grado',
      ],
    ],
    ['ingles', ['First conditional', 'Second conditional', 'Present perfect', 'Simple past', 'Preguntas con Do y Does']],
    [
      'ciencias',
      [
        'Ciclo del agua',
        'Cambios de estado de la materia',
        'Cadenas alimentarias',
        'El viaje de la digestión',
        'Niveles de organización de los seres vivos',
      ],
    ],
    ['programacion', ['Secuencia de un algoritmo', 'Condicionales', 'Bucles', 'Variables', 'Funciones']],
  ] as const)('%s muestra sus cinco lecciones', (subject, titles) => {
    const html = render(subject)
    for (const title of titles) expect(html).toContain(titleOf(title))
  })

  it('refleja el progreso de cada tarjeta por separado', () => {
    const html = render('matematicas', { 'fractions-universal': { completed: true, bestChallenge: 1 } })
    expect(count(html, />Completada</g)).toBe(1)
    expect(count(html, />Sin empezar</g)).toBe(4)
    expect(html).toContain('Repetir<span class="srOnly"> Fracciones equivalentes</span>')
    expect(html).toContain('Empezar<span class="srOnly"> Jerarquía de operaciones</span>')
  })
})

describe('Home: lecciones creadas por el usuario', () => {
  const custom = { ...orderingTemplate, id: 'mi-leccion-propia' } as Lesson
  const list = [...lessons, custom]

  it('aparecen en su materia con la etiqueta «Creada por ti»', () => {
    const html = render(custom.subject, {}, list, new Set([custom.id]))
    expect(html).toContain(titleOf(custom.title))
    expect(count(html, /Creada por ti/g)).toBe(1)
  })

  it('cuentan en el total de lecciones', () => {
    expect(render(null, {}, list, new Set([custom.id]))).toContain(`0 de ${list.length} lecciones completadas`)
  })

  it('las del repositorio no llevan la etiqueta', () => {
    expect(render(custom.subject)).not.toContain('Creada por ti')
  })
})
