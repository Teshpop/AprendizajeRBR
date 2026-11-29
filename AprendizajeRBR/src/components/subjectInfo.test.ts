// Toda materia tiene sus datos visuales y sus colores. El compilador no ve los CSS:
// una clase o variable que falte dejaría una materia sin color, sin ningún error.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { lessons } from '@/lessons'
import type { Subject } from '@/types'
import Icon from './Icon'
import Illustration from './Illustration'
import { subjectInfo, subjectOrder } from './subjectInfo'

// `Record` obliga a añadir aquí una materia nueva.
const all: Record<Subject, { variant: string; token: string }> = {
  matematicas: { variant: 'math', token: 'math' },
  ingles: { variant: 'english', token: 'english' },
  ciencias: { variant: 'science', token: 'science' },
  programacion: { variant: 'programming', token: 'programming' },
}
const subjects = Object.keys(all) as Subject[]

describe('catálogo de materias', () => {
  it('subjectOrder incluye cada materia una sola vez', () => {
    expect([...subjectOrder].sort()).toEqual([...subjects].sort())
  })

  it('subjectInfo describe cada materia con nombres distintos', () => {
    expect(Object.keys(subjectInfo).sort()).toEqual([...subjects].sort())
    expect(new Set(subjects.map((subject) => subjectInfo[subject].label)).size).toBe(subjects.length)
  })

  it('cubre la materia de todas las lecciones cargadas', () => {
    for (const lesson of lessons) expect(subjectOrder).toContain(lesson.subject)
  })

  it.each(subjects)('%s tiene lema, icono e ilustración que se dibujan', (subject) => {
    const { tagline, icon, illustration } = subjectInfo[subject]
    expect(tagline.trim()).not.toBe('')
    for (const html of [
      renderToStaticMarkup(createElement(Icon, { name: icon })),
      renderToStaticMarkup(createElement(Illustration, { name: illustration })),
    ]) {
      expect(html).toMatch(/<svg[^>]*>.*<(path|rect|circle|ellipse)/)
    }
  })
})

const styles = import.meta.glob<string>(
  ['../index.css', './*.module.css', '../pages/*.module.css', '../engines/universal/**/*.module.css'],
  { eager: true, query: '?raw', import: 'default' },
)

const withVariants = [
  './LessonCard.module.css',
  './LessonShell.module.css',
  './SubjectCard.module.css',
  '../pages/Home.module.css',
]

describe('colores por materia', () => {
  it('index.css declara color, fondo suave y color de texto de cada materia', () => {
    for (const { token } of Object.values(all)) {
      for (const suffix of ['', '-soft', '-on']) {
        expect(styles['../index.css']).toMatch(new RegExp(`--color-${token}${suffix}:\\s*#`))
      }
    }
  })

  it.each(withVariants)('%s define las tres variables en cada variante', (file) => {
    for (const { variant, token } of Object.values(all)) {
      const block = new RegExp(`\\n\\.${variant} \\{([^}]*)\\}`).exec(styles[file])?.[1]
      expect(block, `.${variant}`).toBeDefined()
      expect(block).toContain(`--subject-color: var(--color-${token});`)
      expect(block).toContain(`--subject-soft: var(--color-${token}-soft);`)
      expect(block).toContain(`--subject-on: var(--color-${token}-on);`)
    }
  })

  it('el motor universal solo usa variables de materia que existen', () => {
    const universal = Object.entries(styles).filter(([file]) => file.includes('/engines/universal/'))
    expect(universal).toHaveLength(3)
    const used = universal.flatMap(([, css]) => css.match(/--subject-[a-z]+/g) ?? [])
    expect(used.length).toBeGreaterThan(0)
    expect([...new Set(used)].sort()).toEqual(['--subject-color', '--subject-on', '--subject-soft'])
  })
})
