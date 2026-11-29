// La tarjeta de lección es un acordeón: cerrada solo muestra el título. Sin DOM.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { lessons } from '@/lessons'
import LessonCard from './LessonCard'

const lesson = lessons[0]
const render = (expanded: boolean) =>
  renderToStaticMarkup(
    createElement(LessonCard, { lesson, progress: undefined, expanded, onToggle: vi.fn(), onSelect: vi.fn() }),
  )

describe('LessonCard', () => {
  it('cerrada muestra el título y oculta los detalles', () => {
    const html = render(false)
    expect(html).toContain(`>${lesson.title}</span>`)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toMatch(/<div id="[^"]+" hidden=""/)
  })

  it('abierta muestra el gancho, el progreso y el botón para empezar', () => {
    const html = render(true)
    expect(html).toContain('aria-expanded="true"')
    expect(html).not.toContain('hidden=""')
    expect(html).toContain(lesson.hook.replaceAll("'", '&#x27;'))
    expect(html).toContain('Mejor intento: 0 de')
    expect(html).toContain(`Empezar<span class="srOnly"> ${lesson.title}</span>`)
  })

  it('el botón del título controla la región de detalles', () => {
    const html = render(false)
    const controls = /aria-controls="([^"]+)"/.exec(html)?.[1]
    expect(controls).toBeDefined()
    expect(html).toContain(`id="${controls}"`)
  })
})
