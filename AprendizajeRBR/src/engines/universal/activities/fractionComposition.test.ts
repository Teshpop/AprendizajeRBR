import { describe, expect, it } from 'vitest'
import { createBoard, type Board } from '@/engines/universal/board/board'
import type { Fraction, FractionCompositionActivity } from '@/types'
import {
  describeBar,
  fractionCompositionModel,
  fractionOf,
  pieceLabels,
  placedFractions,
  reachedTargetInExplore,
  scaleUnits,
} from './fractionComposition'

const f = (num: number, den: number): Fraction => ({ num, den })

/** Las piezas reciben los ids `p0`, `p1`, ... */
const activity = (pieces: Fraction[], target: Fraction): FractionCompositionActivity => ({
  schemaVersion: 1,
  type: 'fraction-composition',
  elements: pieces.map((fraction, index) => ({ id: `p${index}`, kind: 'fraction', fraction })),
  validation: { rule: 'fraction-sum-equals', target },
})

const bar = (...ids: string[]): Board => ({ zones: [ids] })

const incomplete = { ready: false, correct: false }
const wrong = { ready: true, correct: false }
const right = { ready: true, correct: true }

//                          p0       p1       p2       p3       p4       p5
const quarters = activity([f(1, 2), f(1, 4), f(1, 4), f(1, 4), f(1, 8), f(1, 8)], f(3, 4))
const evaluate = (state: Board) => fractionCompositionModel.evaluate(quarters, state)

describe('zonas', () => {
  it('es una sola barra sin límite', () => {
    expect(fractionCompositionModel.zones(quarters)).toEqual([{ capacity: null }])
  })
})

describe('evaluate', () => {
  it('la barra vacía no está lista', () => {
    expect(evaluate(createBoard(fractionCompositionModel.zones(quarters)))).toEqual(incomplete)
  })

  it.each<[string, string[]]>([
    ['1/2 + 1/4', ['p0', 'p1']],
    ['el mismo resultado en otro orden', ['p1', 'p0']],
    ['1/4 + 1/4 + 1/4', ['p1', 'p2', 'p3']],
    ['1/2 + 1/8 + 1/8', ['p0', 'p4', 'p5']],
    ['1/4 + 1/4 + 1/8 + 1/8', ['p1', 'p2', 'p4', 'p5']],
  ])('acepta la combinación equivalente %s', (_, ids) => {
    expect(evaluate(bar(...ids))).toEqual(right)
  })

  it.each<[string, string[]]>([
    ['se queda corta', ['p0']],
    ['se pasa', ['p0', 'p1', 'p2']],
    ['por un octavo', ['p0', 'p4']],
  ])('marca incorrecta una suma que %s', (_, ids) => {
    expect(evaluate(bar(...ids))).toEqual(wrong)
  })

  it('acepta una meta escrita sin simplificar', () => {
    const eighths = activity([f(1, 2), f(1, 4)], f(6, 8))
    expect(fractionCompositionModel.evaluate(eighths, bar('p0', 'p1'))).toEqual(right)
  })

  it.each<[string, Fraction, Fraction]>([
    ['1/3 × 3 = 1', f(1, 3), f(1, 1)],
    // En coma flotante, 0.1 + 0.1 + 0.1 !== 0.3.
    ['1/10 × 3 = 3/10', f(1, 10), f(3, 10)],
    ['1/12 × 3 = 1/4', f(1, 12), f(1, 4)],
  ])('suma sin errores de redondeo: %s', (_, piece, target) => {
    const exact = activity([piece, piece, piece], target)
    expect(fractionCompositionModel.evaluate(exact, bar('p0', 'p1', 'p2'))).toEqual(right)
  })

  it('no está lista con una pieza que no existe', () => {
    expect(evaluate(bar('p0', 'fantasma'))).toEqual(incomplete)
  })

  it('correct implica ready en todas las combinaciones', () => {
    const ids = quarters.elements.map((element) => element.id)
    for (let mask = 0; mask < 2 ** ids.length; mask++) {
      const { ready, correct } = evaluate(bar(...ids.filter((_, index) => (mask & (1 << index)) !== 0)))
      expect(correct && !ready).toBe(false)
    }
  })
})

describe('aviso de meta igualada', () => {
  const reached = (ids: string[], mode: 'explore' | 'challenge') => reachedTargetInExplore(quarters, bar(...ids), mode)

  it('aparece al explorar con cualquier combinación equivalente', () => {
    expect(reached(['p0', 'p1'], 'explore')).toBe(true)
    expect(reached(['p1', 'p2', 'p3'], 'explore')).toBe(true)
  })

  it('desaparece cuando deja de cumplirse', () => {
    expect(reached([], 'explore')).toBe(false)
    expect(reached(['p0'], 'explore')).toBe(false)
    expect(reached(['p0', 'p1', 'p4'], 'explore')).toBe(false)
  })

  it('nunca aparece en un reto', () => {
    const ids = quarters.elements.map((element) => element.id)
    for (let mask = 0; mask < 2 ** ids.length; mask++) {
      expect(reached(ids.filter((_, index) => (mask & (1 << index)) !== 0), 'challenge')).toBe(false)
    }
  })

  it('el teclado usa arriba y abajo con una sola barra', () => {
    expect(fractionCompositionModel.orientation(quarters)).toBe('horizontal')
    expect(fractionCompositionModel.instructions(quarters)).toContain('flecha arriba')
  })
})

describe('datos para dibujar y anunciar', () => {
  it('conserva el orden de colocación', () => {
    expect(placedFractions(quarters, bar('p4', 'p0'))).toEqual([f(1, 8), f(1, 2)])
    expect(describeBar(quarters, bar('p4', 'p0'))).toBe('Tu barra: 1/8 + 1/2')
    expect(describeBar(quarters, bar())).toBe('Tu barra está vacía')
  })

  it('la escala cabe todas las piezas, la meta y el entero', () => {
    expect(scaleUnits(quarters)).toBe(1.5)
    expect(scaleUnits(activity([f(1, 4)], f(1, 4)))).toBe(1)
    expect(scaleUnits(activity([f(1, 1)], f(2, 1)))).toBe(2)
  })

  it('nombra piezas y barra', () => {
    expect(fractionOf(quarters, 'p4')).toEqual(f(1, 8))
    expect(fractionCompositionModel.describePiece(quarters, 'p4')).toBe('la pieza 1/8')
    expect(fractionCompositionModel.describePiece(quarters, 'fantasma')).toBe('la pieza')
    expect(fractionCompositionModel.zoneName(quarters, 0)).toBe('tu barra')
  })

  it('describe la acción disponible de cada pieza', () => {
    expect(pieceLabels(false, false)).toEqual({ labelBefore: 'Colocar', labelAfter: 'en tu barra' })
    expect(pieceLabels(true, false)).toEqual({ labelBefore: 'Quitar', labelAfter: 'de tu barra' })
    expect(pieceLabels(true, true)).toEqual({ labelBefore: 'Pieza', labelAfter: 'en tu barra, bloqueada' })
    expect(pieceLabels(false, true).labelAfter).toBe('en la bandeja, bloqueada')
  })
})
