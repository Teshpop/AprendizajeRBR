// Home muestra las lecciones que entrega el cargador (renderizado sin DOM).
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { lessons } from '@/lessons'
import Home from './Home'

describe('Home', () => {
  const html = renderToStaticMarkup(createElement(Home, { onSelectLesson: vi.fn() }))

  it('ofrece un botón por cada lección cargada', () => {
    expect(html.match(/<button/g)).toHaveLength(lessons.length)
    for (const lesson of lessons) expect(html).toContain(`>${lesson.title}</span>`)
  })

  it('muestra las lecciones originales junto a sus copias universales', () => {
    for (const title of ['First conditional', 'Fracciones equivalentes']) {
      expect(html).toContain(`>${title}</span>`)
      expect(html).toContain(`>${title} (universal)</span>`)
    }
  })
})
