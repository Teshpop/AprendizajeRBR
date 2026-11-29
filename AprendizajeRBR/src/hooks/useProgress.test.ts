import { describe, expect, it } from 'vitest'
import { parseProgress, withChallenge, withCompleted } from './useProgress'

describe('parseProgress', () => {
  it('devuelve un mapa vacío si no hay nada guardado', () => {
    expect(parseProgress(null)).toEqual({})
  })

  it('lee un progreso válido', () => {
    const raw = JSON.stringify({
      fractions: { completed: true, bestChallenge: 3 },
      'first-conditional': { completed: false, bestChallenge: 1 },
    })
    expect(parseProgress(raw)).toEqual({
      fractions: { completed: true, bestChallenge: 3 },
      'first-conditional': { completed: false, bestChallenge: 1 },
    })
  })

  it.each(['{roto', '"texto"', '42', 'null', '[]', '[{"completed":true}]'])('descarta datos corruptos: %s', (raw) => {
    expect(parseProgress(raw)).toEqual({})
  })

  it('descarta solo las entradas inválidas', () => {
    const raw = JSON.stringify({
      ok: { completed: false, bestChallenge: 2 },
      sinCompleted: { bestChallenge: 1 },
      textoEnCompleted: { completed: 'sí', bestChallenge: 1 },
      negativo: { completed: false, bestChallenge: -1 },
      decimal: { completed: false, bestChallenge: 1.5 },
      noObjeto: 'hola',
    })
    expect(parseProgress(raw)).toEqual({ ok: { completed: false, bestChallenge: 2 } })
  })

  it('ignora campos extra', () => {
    const raw = JSON.stringify({ a: { completed: true, bestChallenge: 1, extra: 'x' } })
    expect(parseProgress(raw)).toEqual({ a: { completed: true, bestChallenge: 1 } })
  })
})

describe('withChallenge', () => {
  it('crea la entrada de una lección nueva', () => {
    expect(withChallenge({}, 'a', 1)).toEqual({ a: { completed: false, bestChallenge: 1 } })
  })

  it('guarda el máximo y no baja', () => {
    const progress = { a: { completed: true, bestChallenge: 2 } }
    expect(withChallenge(progress, 'a', 3)).toEqual({ a: { completed: true, bestChallenge: 3 } })
    expect(withChallenge(progress, 'a', 1)).toBe(progress)
    expect(withChallenge(progress, 'a', 2)).toBe(progress)
  })

  it('no toca otras lecciones', () => {
    const progress = { b: { completed: true, bestChallenge: 3 } }
    expect(withChallenge(progress, 'a', 1)).toEqual({
      a: { completed: false, bestChallenge: 1 },
      b: { completed: true, bestChallenge: 3 },
    })
  })
})

describe('withCompleted', () => {
  it('marca como completada y conserva bestChallenge', () => {
    expect(withCompleted({ a: { completed: false, bestChallenge: 2 } }, 'a')).toEqual({
      a: { completed: true, bestChallenge: 2 },
    })
  })

  it('crea la entrada si no existe', () => {
    expect(withCompleted({}, 'a')).toEqual({ a: { completed: true, bestChallenge: 0 } })
  })

  it('devuelve el mismo objeto si ya estaba completada', () => {
    const progress = { a: { completed: true, bestChallenge: 1 } }
    expect(withCompleted(progress, 'a')).toBe(progress)
  })
})
