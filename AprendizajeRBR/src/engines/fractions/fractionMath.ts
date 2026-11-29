import type { Fraction } from '@/types'

// Funciones puras de fracciones. Toda comparación usa enteros (multiplicación
// cruzada), nunca decimales: 0.1 + 0.2 !== 0.3 en coma flotante.

export const ZERO: Fraction = { num: 0, den: 1 }

/** `num` entero ≥ 0 y `den` entero > 0. */
export function isValidFraction(value: Fraction): boolean {
  return Number.isInteger(value.num) && Number.isInteger(value.den) && value.num >= 0 && value.den > 0
}

/** Avisa en consola si la fracción es inválida, sin lanzar errores. */
function check(value: Fraction, where: string): boolean {
  if (isValidFraction(value)) return true
  console.warn(`[fractionMath] ${where}: fracción inválida ${JSON.stringify(value)}`)
  return false
}

/** Máximo común divisor (algoritmo de Euclides). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    ;[x, y] = [y, x % y]
  }
  return x
}

/** Reduce a la mínima expresión. Una fracción inválida se trata como 0. */
export function simplify(value: Fraction): Fraction {
  if (!check(value, 'simplify')) return ZERO
  if (value.num === 0) return ZERO
  const divisor = gcd(value.num, value.den)
  return { num: value.num / divisor, den: value.den / divisor }
}

/** a/b + c/d = (a·d + c·b) / (b·d), simplificada. Una fracción inválida suma 0. */
export function add(a: Fraction, b: Fraction): Fraction {
  const left = check(a, 'add') ? a : ZERO
  const right = check(b, 'add') ? b : ZERO
  return simplify({ num: left.num * right.den + right.num * left.den, den: left.den * right.den })
}

/** Suma de una lista; la lista vacía vale 0/1. */
export function sum(list: readonly Fraction[]): Fraction {
  return list.reduce(add, ZERO)
}

/**
 * -1 si a < b, 0 si son iguales, 1 si a > b.
 * Con denominadores positivos, a/b < c/d ⇔ a·d < c·b (multiplicación cruzada).
 * Si alguna es inválida devuelve 0 tras avisar.
 */
export function compare(a: Fraction, b: Fraction): -1 | 0 | 1 {
  if (!check(a, 'compare') || !check(b, 'compare')) return 0
  const difference = a.num * b.den - b.num * a.den
  return difference < 0 ? -1 : difference > 0 ? 1 : 0
}

/** a/b = c/d ⇔ a·d = c·b. Una fracción inválida nunca es igual a otra. */
export function equals(a: Fraction, b: Fraction): boolean {
  if (!check(a, 'equals') || !check(b, 'equals')) return false
  return a.num * b.den === b.num * a.den
}

/** Valor decimal SOLO para calcular anchos en píxeles; nunca para validar. */
export function toRatio(value: Fraction): number {
  return isValidFraction(value) ? value.num / value.den : 0
}

/** Texto para mostrar: "3/4", o "1" si el denominador es 1. */
export function format(value: Fraction): string {
  return value.den === 1 ? String(value.num) : `${value.num}/${value.den}`
}
