import { describe, expect, it, vi } from 'vitest'
import { equals, gcd, sum, ZERO, add } from '@/engines/fractions/fractionMath'
import type { Fraction, FractionCompositionActivity, OrderingActivity } from '@/types'
import { SCHEMA_V1_LIMITS, validateActivity, type ConfigIssue, type ValidationOptions } from './validateActivity'

const f = (num: number, den: number): Fraction => ({ num, den })

const ordering = (): OrderingActivity => ({
  schemaVersion: 1,
  type: 'ordering',
  lang: 'en',
  elements: [
    { id: 'a', kind: 'text', text: 'If it rains,' },
    { id: 'b', kind: 'text', text: 'we will stay home' },
    { id: 'c', kind: 'text', text: 'we stayed home' },
  ],
  layout: { direction: 'inline', answerLabel: 'Tu oración' },
  validation: { rule: 'ordered-match', answer: ['a', 'b'] },
})

const composition = (pieces: Fraction[] = [f(1, 2), f(1, 4)], target = f(3, 4)): FractionCompositionActivity => ({
  schemaVersion: 1,
  type: 'fraction-composition',
  elements: pieces.map((fraction, index) => ({ id: `piece-${index}`, kind: 'fraction', fraction })),
  validation: { rule: 'fraction-sum-equals', target },
})

function issuesOf(value: unknown, options?: ValidationOptions): ConfigIssue[] {
  const result = validateActivity(value, options)
  return result.ok ? [] : result.issues
}

/** Cambia campos de una actividad válida sin las restricciones de tipos. */
const withFields = (base: object, fields: object) => ({ ...base, ...fields })

const textElement = (fields: object) => withFields(ordering(), { elements: [{ id: 'a', kind: 'text', ...fields }] })

describe('configuraciones válidas', () => {
  it('acepta un ordenamiento y devuelve la misma actividad', () => {
    const activity = ordering()
    expect(validateActivity(activity, { requireSolution: true })).toEqual({ ok: true, activity })
  })

  it('acepta una composición con solución', () => {
    expect(validateActivity(composition(), { requireSolution: true }).ok).toBe(true)
  })

  it('no exige lang ni layout', () => {
    const { schemaVersion, type, elements, validation } = ordering()
    expect(validateActivity({ schemaVersion, type, elements, validation }).ok).toBe(true)
  })

  it('acepta textos repetidos con ids distintos', () => {
    const activity = withFields(ordering(), {
      elements: [
        { id: 'a', kind: 'text', text: 'if' },
        { id: 'b', kind: 'text', text: 'if' },
      ],
    })
    expect(issuesOf(activity)).toEqual([])
  })

  it.each(['es', 'en-GB', 'zh-Hant-TW'])('acepta el idioma %s', (lang) => {
    expect(issuesOf(withFields(ordering(), { lang }))).toEqual([])
  })
})

describe('errores estructurales', () => {
  const { elements } = ordering()

  it.each<[string, unknown, string]>([
    ['null', null, ''],
    ['una lista', [], ''],
    ['un texto', 'ordering', ''],
    ['sin versión', withFields(ordering(), { schemaVersion: undefined }), 'schemaVersion'],
    ['versión 2', withFields(ordering(), { schemaVersion: 2 }), 'schemaVersion'],
    ['versión como texto', withFields(ordering(), { schemaVersion: '1' }), 'schemaVersion'],
    ['tipo desconocido', withFields(ordering(), { type: 'matching' }), 'type'],
    ['tipo heredado de Object', withFields(ordering(), { type: 'toString' }), 'type'],
    ['clave desconocida', withFields(ordering(), { interaction: {} }), 'interaction'],
    ['__proto__ como clave', JSON.parse(`{"__proto__": 1, ${JSON.stringify(ordering()).slice(1)}`), '__proto__'],
    ['layout en una composición', withFields(composition(), { layout: {} }), 'layout'],
    ['lang en una composición', withFields(composition(), { lang: 'en' }), 'lang'],
    ['sin elementos', withFields(ordering(), { elements: undefined }), 'elements'],
    ['elementos vacíos', withFields(ordering(), { elements: [] }), 'elements'],
    ['elemento que no es objeto', withFields(ordering(), { elements: ['a'] }), 'elements[0]'],
    ['elemento sin id', withFields(ordering(), { elements: [{ kind: 'text', text: 'x' }] }), 'elements[0].id'],
    ['id con mayúsculas', textElement({ id: 'Abc', text: 'x' }), 'elements[0].id'],
    ['id con espacios', textElement({ id: 'a b', text: 'x' }), 'elements[0].id'],
    ['tipo de elemento desconocido', textElement({ kind: 'image' }), 'elements[0].kind'],
    ['texto vacío', textElement({ text: '  ' }), 'elements[0].text'],
    ['clave sobrante en un elemento', textElement({ text: 'x', color: 'red' }), 'elements[0].color'],
    [
      'fracción ausente',
      withFields(composition(), { elements: [{ id: 'a', kind: 'fraction' }] }),
      'elements[0].fraction',
    ],
    ['numerador como texto', composition([{ num: '1' as unknown as number, den: 2 }]), 'elements[0].fraction.num'],
    ['sin validación', withFields(ordering(), { validation: undefined }), 'validation'],
    ['regla desconocida', withFields(ordering(), { validation: { rule: 'regex' } }), 'validation.rule'],
    [
      'expresión en la validación',
      withFields(ordering(), { validation: { rule: 'ordered-match', answer: ['a'], check: 'a > 1' } }),
      'validation.check',
    ],
    [
      'respuesta que no es lista',
      withFields(ordering(), { validation: { rule: 'ordered-match', answer: 'a' } }),
      'validation.answer',
    ],
    ['meta ausente', withFields(composition(), { validation: { rule: 'fraction-sum-equals' } }), 'validation.target'],
    ['idioma mal formado', withFields(ordering(), { lang: 'english language' }), 'lang'],
    ['idioma que no es texto', withFields(ordering(), { lang: 5 }), 'lang'],
    ['layout que no es objeto', withFields(ordering(), { layout: 'inline' }), 'layout'],
    ['dirección desconocida', withFields(ordering(), { layout: { direction: 'grid' } }), 'layout.direction'],
    ['rótulo vacío', withFields(ordering(), { layout: { answerLabel: '' } }), 'layout.answerLabel'],
    ['clave sobrante en layout', withFields(ordering(), { layout: { columns: 2 } }), 'layout.columns'],
    [
      'más de 12 elementos',
      withFields(ordering(), {
        elements: Array.from({ length: 13 }, (_, index) => ({ ...elements[0], id: `e${index}` })),
      }),
      'elements',
    ],
  ])('rechaza %s', (_, value, path) => {
    const issues = issuesOf(value)
    expect(issues.map((issue) => issue.path)).toContain(path)
    expect(issues.every((issue) => issue.level === 'structural')).toBe(true)
  })

  it.each(['type', 'schemaVersion'])('no lanza con un valor sin conversión a texto en %s', (field) => {
    // `String()` fallaría con este objeto, que sí puede venir de un JSON.
    const hostile = JSON.parse('{ "toString": 1, "valueOf": 1 }')
    expect(issuesOf(withFields(ordering(), { [field]: hostile }))[0]?.path).toBe(field)
    expect(issuesOf(textElement({ kind: hostile }))[0]?.path).toBe('elements[0].kind')
    expect(issuesOf(withFields(ordering(), { validation: { rule: hostile } }))[0]?.path).toBe('validation.rule')
  })

  it('acumula varios errores', () => {
    expect(issuesOf(withFields(ordering(), { lang: 1, layout: 1, extra: 1 }))).toHaveLength(3)
  })
})

describe('errores semánticos', () => {
  const answer = (ids: string[]) => withFields(ordering(), { validation: { rule: 'ordered-match', answer: ids } })

  it.each<[string, unknown, string]>([
    [
      'ids duplicados',
      withFields(ordering(), {
        elements: [
          { id: 'a', kind: 'text', text: 'x' },
          { id: 'a', kind: 'text', text: 'y' },
        ],
        validation: { rule: 'ordered-match', answer: ['a'] },
      }),
      'elements[1].id',
    ],
    [
      'elemento incompatible con la actividad',
      withFields(ordering(), {
        elements: [{ id: 'a', kind: 'fraction', fraction: f(1, 2) }],
        validation: { rule: 'ordered-match', answer: ['a'] },
      }),
      'elements[0].kind',
    ],
    [
      'texto en una composición',
      withFields(composition(), { elements: [{ id: 'a', kind: 'text', text: 'x' }] }),
      'elements[0].kind',
    ],
    [
      'regla de composición en un ordenamiento',
      withFields(ordering(), { validation: { rule: 'fraction-sum-equals', target: f(1, 2) } }),
      'validation.rule',
    ],
    [
      'regla ordenada en una composición',
      withFields(composition(), { validation: { rule: 'ordered-match', answer: ['piece-0'] } }),
      'validation.rule',
    ],
    ['respuesta vacía', answer([]), 'validation.answer'],
    ['referencia inexistente', answer(['a', 'z']), 'validation.answer[1]'],
    ['referencia repetida', answer(['a', 'a']), 'validation.answer[1]'],
    ['más ranuras que elementos', answer(['a', 'b', 'c', 'a']), 'validation.answer[3]'],
  ])('rechaza %s', (_, value, path) => {
    const issues = issuesOf(value)
    expect(issues.map((issue) => issue.path)).toContain(path)
    expect(issues.every((issue) => issue.level === 'semantic')).toBe(true)
  })
})

describe('límites aritméticos del esquema v1', () => {
  it.each([0, -1, 13, 1.5, 1e20, Number.MAX_SAFE_INTEGER + 1, Number.NaN, Infinity])(
    'rechaza %s como numerador o denominador de una pieza',
    (value) => {
      expect(issuesOf(composition([f(value, 2)]))[0]?.path).toBe('elements[0].fraction.num')
      expect(issuesOf(composition([f(1, value)]))[0]?.path).toBe('elements[0].fraction.den')
    },
  )

  it.each([0, -1, 25, 1.5, 1e20])('rechaza %s como numerador de la meta', (num) => {
    expect(issuesOf(composition(undefined, f(num, 4)))[0]?.path).toBe('validation.target.num')
  })

  it.each([0, -4, 13, 2.5, 1e20])('rechaza %s como denominador de la meta', (den) => {
    expect(issuesOf(composition(undefined, f(1, den)))[0]?.path).toBe('validation.target.den')
  })

  it('acepta los valores extremos', () => {
    expect(issuesOf(composition([f(12, 12), f(1, 1), f(12, 1)], f(24, 12)))).toEqual([])
  })

  it('acepta 12 elementos y rechaza 13', () => {
    const pieces = (count: number) => Array.from({ length: count }, () => f(1, 12))
    expect(issuesOf(composition(pieces(12), f(1, 1)), { requireSolution: true })).toEqual([])
    expect(issuesOf(composition(pieces(13), f(1, 1)))[0]?.path).toBe('elements')
  })

  it('no calcula nada con valores fuera de límite', () => {
    // `fractionMath` avisa por consola si recibe una fracción inválida.
    const warn = vi.spyOn(console, 'warn')
    expect(issuesOf(composition([f(1, 0)], f(1e20, 0)), { requireSolution: true }).length).toBeGreaterThan(0)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('existencia de solución', () => {
  const options = { requireSolution: true }

  it.each<[string, Fraction[], Fraction]>([
    ['una sola pieza', [f(3, 4)], f(3, 4)],
    ['una combinación equivalente', [f(1, 2), f(1, 8), f(1, 8)], f(6, 8)],
    ['usando todas las piezas', [f(1, 3), f(1, 3), f(1, 3)], f(1, 1)],
    ['meta mayor que el entero', [f(1, 1), f(5, 6), f(1, 6)], f(24, 12)],
  ])('la encuentra con %s', (_, pieces, target) => {
    expect(issuesOf(composition(pieces, target), options)).toEqual([])
  })

  it.each<[string, Fraction[], Fraction]>([
    ['faltan piezas', [f(1, 4)], f(1, 2)],
    ['ninguna combinación exacta', [f(1, 2), f(1, 3)], f(3, 4)],
    ['diferencia mínima', [f(1, 11), f(1, 12)], f(1, 6)],
  ])('rechaza un reto sin solución: %s', (_, pieces, target) => {
    const issues = issuesOf(composition(pieces, target), options)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ level: 'semantic', path: 'validation.target' })
  })

  it('no la exige en la exploración', () => {
    expect(issuesOf(composition([f(1, 4)], f(1, 2)))).toEqual([])
  })

  it('recorre todos los subconjuntos en el peor caso', () => {
    const pieces = Array.from({ length: 12 }, () => f(1, 7))
    expect(issuesOf(composition(pieces, f(1, 11)), options)).toHaveLength(1)
  })
})

describe('las operaciones se mantienen en enteros seguros', () => {
  const { maxElements, piece, target } = SCHEMA_V1_LIMITS

  const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
  /** Múltiplo común de todos los denominadores posibles de una pieza. */
  const commonDen = Array.from({ length: piece.maxDen }, (_, index) => index + 1).reduce(lcm, 1)
  const maxPartialNum = maxElements * piece.maxNum * commonDen
  const bound = {
    addNum: maxPartialNum * piece.maxDen + piece.maxNum * commonDen,
    addDen: commonDen * piece.maxDen,
    equals: Math.max(maxPartialNum * target.maxDen, target.maxNum * commonDen),
  }

  it('la cota teórica del peor caso es la documentada y es segura', () => {
    expect(commonDen).toBe(27720)
    expect(bound).toEqual({ addNum: 48_232_800, addDen: 332_640, equals: 47_900_160 })
    for (const value of Object.values(bound)) {
      expect(value).toBeLessThan(Number.MAX_SAFE_INTEGER / 1e8)
    }
    // La meta usa denominadores del mismo rango que las piezas.
    expect(target.maxDen).toBeLessThanOrEqual(piece.maxDen)
  })

  /** Repite la suma paso a paso comprobando cada producto que calcula `fractionMath`. */
  function checkSteps(pieces: readonly Fraction[]) {
    let total = ZERO
    // Referencia exacta: la suma en unidades de 1/27720 es un entero.
    let units = 0
    for (const current of pieces) {
      const left = total.num * current.den
      const right = current.num * total.den
      const den = total.den * current.den
      for (const value of [left, right, left + right, den]) expect(Number.isSafeInteger(value)).toBe(true)
      expect(left + right).toBeLessThanOrEqual(bound.addNum)
      expect(den).toBeLessThanOrEqual(bound.addDen)

      total = add(total, current)
      units += current.num * (commonDen / current.den)
      expect(Number.isSafeInteger(total.num) && Number.isSafeInteger(total.den)).toBe(true)
      expect(commonDen % total.den).toBe(0)
      expect(total.num * (commonDen / total.den)).toBe(units)
    }
    for (const value of [total.num * target.maxDen, target.maxNum * total.den]) {
      expect(value).toBeLessThanOrEqual(bound.equals)
    }
    expect(equals(sum(pieces), { num: units, den: commonDen })).toBe(true)
  }

  const repeat = (fractions: Fraction[]) =>
    Array.from({ length: maxElements }, (_, index) => fractions[index % fractions.length])

  it.each<[string, Fraction[]]>([
    ['valores máximos', [f(12, 1)]],
    ['numeradores máximos con denominadores grandes', [f(12, 11), f(12, 7), f(12, 9), f(12, 8), f(12, 5)]],
    ['denominadores 7, 11 y 12', [f(11, 7), f(12, 11), f(11, 12)]],
    ['todos los denominadores', Array.from({ length: 12 }, (_, index) => f(12, 12 - index))],
  ])('con %s', (_, fractions) => {
    checkSteps(repeat(fractions))
  })

  it('con muchas combinaciones deterministas', () => {
    let state = 7
    const next = (limit: number) => {
      state = (state * 48_271) % 2_147_483_647
      return (state % limit) + 1
    }
    for (let run = 0; run < 500; run++) {
      checkSteps(Array.from({ length: maxElements }, () => f(next(piece.maxNum), next(piece.maxDen))))
    }
  })
})
