// Todas las lecciones del repositorio se cargan y se pueden mostrar con
// el shell. Renderizado sin DOM. Retirar una lección exige actualizar esta lista;
// agregar otra, no.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { EngineView } from '@/engines'
import { getLessonById } from '@/lessons'
import type { EngineName, Lesson, Subject } from '@/types'
import LessonShell from './LessonShell'
import { subjectInfo } from './subjectInfo'

// La guarda de clics del motor universal escucha en `window`, que no existe en Node.
beforeAll(() => vi.stubGlobal('window', new EventTarget()))
afterAll(() => vi.unstubAllGlobals())

const catalog: [id: string, subject: Subject, engine: EngineName][] = [
  ['fractions-universal', 'matematicas', 'universal'],
  ['fraction-addition', 'matematicas', 'universal'],
  ['order-of-operations', 'matematicas', 'universal'],
  ['fraction-subtraction', 'matematicas', 'universal'],
  ['linear-equations', 'matematicas', 'universal'],
  ['first-conditional-universal', 'ingles', 'universal'],
  ['second-conditional', 'ingles', 'universal'],
  ['present-perfect', 'ingles', 'universal'],
  ['simple-past', 'ingles', 'universal'],
  ['present-simple-questions', 'ingles', 'universal'],
  ['water-cycle', 'ciencias', 'universal'],
  ['states-of-matter', 'ciencias', 'universal'],
  ['food-chain', 'ciencias', 'universal'],
  ['digestion', 'ciencias', 'universal'],
  ['levels-of-organization', 'ciencias', 'universal'],
  ['algorithm-sequence', 'programacion', 'universal'],
  ['conditionals', 'programacion', 'universal'],
  ['loops', 'programacion', 'universal'],
  ['variables', 'programacion', 'universal'],
  ['functions', 'programacion', 'universal'],
]

describe.each(catalog)('lección %s', (id, subject, engine) => {
  const lesson = getLessonById(id) as Lesson

  it('se carga con su identificador, materia y motor', () => {
    expect(lesson).toMatchObject({ id, subject, engine })
  })

  it('abre el Gancho con el nombre de su materia', () => {
    const html = renderToStaticMarkup(
      createElement(LessonShell, { lesson, onChallengePassed: vi.fn(), onComplete: vi.fn(), onExit: vi.fn() }),
    )
    expect(html).toContain(lesson.title)
    expect(html).toContain(subjectInfo[subject].label)
    expect(html).toContain('Empezar')
  })

  it('dibuja la exploración y todos sus retos sin errores', () => {
    // Las escenas de fracciones miden su ancho en el navegador; aquí valen 0.
    const views = [
      { mode: 'explore' as const, challengeIndex: 0 },
      ...lesson.challenges.map((_, challengeIndex) => ({ mode: 'challenge' as const, challengeIndex })),
    ]
    for (const view of views) {
      const html = renderToStaticMarkup(
        createElement(EngineView, { lesson, ...view, locked: false, onChange: vi.fn() }),
      )
      expect(html).toContain('<button')
      expect(html).not.toContain('role="alert"')
    }
  })
})
