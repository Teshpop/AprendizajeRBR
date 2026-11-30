import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Lesson } from '@/types'
import useCustomLessons, { CUSTOM_LESSONS_KEY, withCustomLesson, withoutCustomLesson } from './useCustomLessons'

const lesson = (id: string, title = id) => ({ id, title }) as Lesson

describe('withCustomLesson', () => {
  it('agrega una lección nueva al final', () => {
    expect(withCustomLesson([lesson('a')], lesson('b'))).toEqual({ list: [lesson('a'), lesson('b')], replaced: false })
  })

  it('reemplaza la lección con el mismo id sin moverla', () => {
    const { list, replaced } = withCustomLesson([lesson('a'), lesson('b')], lesson('a', 'Nueva'))
    expect(replaced).toBe(true)
    expect(list).toEqual([lesson('a', 'Nueva'), lesson('b')])
  })
})

it('withoutCustomLesson quita solo la lección indicada', () => {
  expect(withoutCustomLesson([lesson('a'), lesson('b')], 'a')).toEqual([lesson('b')])
})

describe('useCustomLessons al abrir la aplicación', () => {
  afterEach(() => vi.unstubAllGlobals())

  const read = () => {
    let result: Lesson[] | undefined
    renderToStaticMarkup(
      createElement(() => {
        result = useCustomLessons((raw) => (raw ? (JSON.parse(raw) as Lesson[]) : [])).customLessons
        return null
      }),
    )
    return result
  }

  it('lee de conceptia:custom-lessons', () => {
    const getItem = vi.fn((key: string) => (key === CUSTOM_LESSONS_KEY ? JSON.stringify([lesson('a')]) : null))
    vi.stubGlobal('window', { localStorage: { getItem, setItem: vi.fn() } })
    expect(CUSTOM_LESSONS_KEY).toBe('conceptia:custom-lessons')
    expect(read()).toEqual([lesson('a')])
  })

  it('funciona sin localStorage', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('bloqueado')
      },
    })
    expect(read()).toEqual([])
  })
})
