import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Fraction } from '@/types'
import { add, compare, equals, format, gcd, simplify, sum, toRatio, ZERO } from './fractionMath'

const f = (num: number, den: number): Fraction => ({ num, den })
const half = f(1, 2)

afterEach(() => {
  vi.restoreAllMocks()
})

describe('gcd y simplify', () => {
  it('calculan el máximo común divisor', () => {
    expect(gcd(12, 8)).toBe(4)
    expect(gcd(7, 3)).toBe(1)
    expect(gcd(0, 5)).toBe(5)
  })

  it('reducen a la mínima expresión', () => {
    expect(simplify(f(4, 8))).toEqual(half)
    expect(simplify(f(6, 3))).toEqual(f(2, 1))
    expect(simplify(f(0, 7))).toEqual(ZERO)
  })
})

describe('add y sum', () => {
  it('suman con denominador común', () => {
    expect(add(f(1, 4), f(1, 8))).toEqual(f(3, 8))
    expect(add(f(1, 3), f(1, 6))).toEqual(half)
  })

  it('la lista vacía vale 0/1', () => {
    expect(sum([])).toEqual(ZERO)
  })

  it('evitan los errores de coma flotante', () => {
    // 0.1 + 0.2 !== 0.3, pero 1/10 + 2/10 sí es 3/10.
    expect(equals(sum([f(1, 10), f(2, 10)]), f(3, 10))).toBe(true)
  })
})

describe('casos de la tarea (meta 1/2)', () => {
  const cases: [string, Fraction[], boolean, -1 | 0 | 1][] = [
    ['1/4 + 1/4 → correcto', [f(1, 4), f(1, 4)], true, 0],
    ['1/4 + 1/8 → se queda corto', [f(1, 4), f(1, 8)], false, -1],
    ['2/4 → equivalente', [f(2, 4)], true, 0],
    ['4/8 → equivalente', [f(4, 8)], true, 0],
    ['1/4 + 1/4 + 1/8 → se pasa', [f(1, 4), f(1, 4), f(1, 8)], false, 1],
  ]

  it.each(cases)('%s', (_, placed, isEqual, order) => {
    expect(equals(sum(placed), half)).toBe(isEqual)
    expect(compare(sum(placed), half)).toBe(order)
  })
})

describe('compare, toRatio y format', () => {
  it('comparan con multiplicación cruzada', () => {
    expect(compare(f(1, 3), f(1, 2))).toBe(-1)
    expect(compare(f(3, 4), f(2, 3))).toBe(1)
    expect(compare(f(2, 4), half)).toBe(0)
  })

  it('toRatio da el valor para anchos', () => {
    expect(toRatio(f(3, 4))).toBe(0.75)
  })

  it('format muestra enteros sin denominador', () => {
    expect(format(f(3, 4))).toBe('3/4')
    expect(format(f(1, 1))).toBe('1')
  })
})

describe('datos inválidos', () => {
  it('avisan en consola y no lanzan errores', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(simplify(f(1, 0))).toEqual(ZERO)
    expect(add(f(1, 2), f(1, -4))).toEqual(half)
    expect(equals(f(1.5, 3), half)).toBe(false)
    expect(compare(f(1, 0), half)).toBe(0)
    expect(toRatio(f(1, 0))).toBe(0)
    expect(warn).toHaveBeenCalled()
  })
})
