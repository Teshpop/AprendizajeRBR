// Renderizado inicial en el servidor (sin DOM): qué se muestra para cada
// configuración. La interacción se comprueba en el navegador.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { EngineMode, UniversalActivity } from '@/types'
import UniversalLearningEngine from './UniversalLearningEngine'

// La guarda de clics escucha en `window`, que no existe en Node.
beforeAll(() => vi.stubGlobal('window', new EventTarget()))
afterAll(() => vi.unstubAllGlobals())

function render(data: unknown, mode: EngineMode = 'challenge', locked = false) {
  const onChange = vi.fn()
  const html = renderToStaticMarkup(
    createElement(UniversalLearningEngine, { data: data as UniversalActivity, mode, locked, onChange }),
  )
  return { html, onChange }
}

const ordering = {
  schemaVersion: 1,
  type: 'ordering',
  lang: 'en',
  elements: [
    { id: 'a', kind: 'text', text: 'If it rains,' },
    { id: 'b', kind: 'text', text: 'we will stay home' },
  ],
  layout: { answerLabel: 'Tu oración' },
  validation: { rule: 'ordered-match', answer: ['a', 'b'] },
}

const composition = (pieceDen: number) => ({
  schemaVersion: 1,
  type: 'fraction-composition',
  elements: [{ id: 'a', kind: 'fraction', fraction: { num: 1, den: pieceDen } }],
  validation: { rule: 'fraction-sum-equals', target: { num: 1, den: 2 } },
})

const isError = (html: string) => html.includes('role="alert"')

describe('UniversalLearningEngine', () => {
  it('muestra un ordenamiento sin avisar al montarse', () => {
    const { html, onChange } = render(ordering)
    expect(isError(html)).toBe(false)
    expect(html).toContain('data-activity="ordering"')
    expect(html).toContain('Tu oración')
    expect(html).toContain('<span lang="en">If it rains,</span>')
    expect(html).toContain('aria-label="Ranura 2 de 2, vacía"')
    expect(html).toContain('aria-live="polite"')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('usa un rótulo por defecto y solo muestra la secuencia al explorar', () => {
    const plain = { ...ordering, layout: undefined, lang: undefined }
    expect(render(plain, 'explore').html).toContain('Llevas:')
    const challenge = render(plain).html
    expect(challenge).toContain('Tu secuencia')
    expect(challenge).not.toContain('Llevas:')
    expect(challenge).not.toContain('lang=')
  })

  it('deshabilita las piezas cuando está bloqueado', () => {
    expect(render(ordering, 'challenge', true).html.match(/<button[^>]*disabled=""/g)).toHaveLength(2)
    expect(render(ordering).html).not.toContain('disabled=""')
  })

  it('muestra una composición', () => {
    const { html, onChange } = render(composition(2))
    expect(html).toContain('data-activity="fraction-composition"')
    expect(html).toContain('aria-label="Tu barra está vacía"')
    expect(html).toContain('Llevas: <strong>0</strong>')
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each<[string, unknown]>([
    ['datos vacíos', {}],
    ['null', null],
    ['otra versión', { ...ordering, schemaVersion: 2 }],
    ['tipo desconocido', { ...ordering, type: 'matching' }],
    ['referencia inexistente', { ...ordering, validation: { rule: 'ordered-match', answer: ['z'] } }],
  ])('rechaza una configuración inválida sin llamar a onChange: %s', (_, data) => {
    for (const mode of ['explore', 'challenge'] as const) {
      const { html, onChange } = render(data, mode)
      expect(isError(html)).toBe(true)
      expect(html).toContain('error de configuración')
      expect(html).not.toContain('<button')
      expect(onChange).not.toHaveBeenCalled()
    }
  })

  it('exige solución en los retos, pero no en la exploración', () => {
    const unsolvable = composition(3)
    expect(isError(render(unsolvable, 'challenge').html)).toBe(true)
    expect(isError(render(unsolvable, 'explore').html)).toBe(false)
  })
})
