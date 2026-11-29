// El registro entrega a cada engine los datos del paso actual (renderizado sin DOM).
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import legacyFractions from '@/engines/fixtures/legacy-fractions.json'
import legacyFirstConditional from '@/engines/fixtures/legacy-first-conditional.json'
import type { EngineMode, Lesson, OrderingActivity } from '@/types'
import EngineView from './EngineView'

// La guarda de clics del motor universal escucha en `window`, que no existe en Node.
beforeAll(() => vi.stubGlobal('window', new EventTarget()))
afterAll(() => vi.unstubAllGlobals())

const render = (lesson: Lesson, mode: EngineMode, challengeIndex = 0) =>
  renderToStaticMarkup(
    createElement(EngineView, { lesson, mode, challengeIndex, locked: false, onChange: () => {} }),
  )

const activity = (answerLabel: string): OrderingActivity => ({
  schemaVersion: 1,
  type: 'ordering',
  elements: [{ id: 'a', kind: 'text', text: 'Paso' }],
  layout: { answerLabel },
  validation: { rule: 'ordered-match', answer: ['a'] },
})

const universal: Lesson = {
  id: 'prueba-universal',
  subject: 'ciencias',
  title: 'Prueba',
  engine: 'universal',
  hook: 'Gancho',
  explore: { instructions: 'Explora', data: activity('Área de exploración') },
  challenges: ['Área del reto 1', 'Área del reto 2'].map((label, index) => ({
    id: `c${index + 1}`,
    prompt: 'Reto',
    hint: 'Pista',
    feedback_correct: 'Bien',
    feedback_wrong: 'Revisa',
    data: activity(label),
  })),
  summary: { rule: 'Regla', tomorrow: ['Uso'] },
}

describe('EngineView', () => {
  it('dirige las lecciones universales al motor universal con los datos del paso', () => {
    expect(render(universal, 'explore')).toContain('Área de exploración')
    expect(render(universal, 'challenge')).toContain('Área del reto 1')
    expect(render(universal, 'challenge', 1)).toContain('Área del reto 2')
    expect(render(universal, 'challenge')).toContain('data-engine="universal"')
  })

  // Ninguna lección del repositorio usa ya los motores originales; se prueban con
  // las lecciones heredadas guardadas como fixtures.
  it.each([
    ['fraction-bars', legacyFractions],
    ['sentence-builder', legacyFirstConditional],
  ])('sigue dirigiendo el motor %s', (engine, fixture) => {
    const lesson = fixture as Lesson
    expect(lesson.engine).toBe(engine)
    for (const mode of ['explore', 'challenge'] as const) {
      expect(render(lesson, mode)).toContain(`data-engine="${engine}"`)
    }
  })
})
