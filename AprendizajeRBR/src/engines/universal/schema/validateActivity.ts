// Validación en tiempo de ejecución de una actividad del motor universal.
// TypeScript no comprueba los JSON: `validateActivity` recibe `unknown` y nunca lanza.
//
// - Estructural: forma, tipos, campos obligatorios y claves conocidas.
// - Semántica: coherencia entre campos, límites aritméticos y existencia de solución.
// La semántica solo se evalúa si la estructura es correcta. Las reglas pedagógicas
// se comprueban en las pruebas de las lecciones, no aquí.
import { equals, format, sum } from '@/engines/fractions/fractionMath'
import type { ActivityElement, ActivityType, Fraction, UniversalActivity } from '@/types'

export const SUPPORTED_SCHEMA_VERSION = 1

/**
 * Restricciones del esquema experimental v1 (no son límites permanentes de Conceptia).
 *
 * Mantienen la aritmética de `fractionMath` dentro de los enteros seguros: todo
 * denominador de una suma parcial divide a mcm(1..12) = 27 720 y su valor no pasa
 * de 12 × 12 = 144, así que el mayor producto intermedio es 48 232 800. Si cambian
 * estos límites, hay que recalcular la cota (ver la prueba).
 */
export const SCHEMA_V1_LIMITS = {
  maxElements: 12,
  piece: { maxNum: 12, maxDen: 12 },
  target: { maxNum: 24, maxDen: 12 },
} as const

export interface ConfigIssue {
  level: 'structural' | 'semantic'
  /** Ubicación en el JSON, p. ej. `elements[2].id`. Vacía para la actividad entera. */
  path: string
  message: string
}

export type ActivityValidation = { ok: true; activity: UniversalActivity } | { ok: false; issues: ConfigIssue[] }

export interface ValidationOptions {
  /** En un reto debe existir al menos una respuesta correcta. */
  requireSolution?: boolean
}

type Rule = UniversalActivity['validation']['rule']

/** Qué admite cada tipo de actividad. `Record` obliga a cubrir los tipos nuevos. */
const activityTypes: Record<ActivityType, { kind: ActivityElement['kind']; rule: Rule; keys: string[] }> = {
  ordering: {
    kind: 'text',
    rule: 'ordered-match',
    keys: ['schemaVersion', 'type', 'lang', 'elements', 'layout', 'validation'],
  },
  'fraction-composition': {
    kind: 'fraction',
    rule: 'fraction-sum-equals',
    keys: ['schemaVersion', 'type', 'elements', 'validation'],
  },
}

const elementKeys: Record<ActivityElement['kind'], string[]> = {
  text: ['id', 'kind', 'text'],
  fraction: ['id', 'kind', 'fraction'],
}

const ruleKeys: Record<Rule, string[]> = {
  'ordered-match': ['rule', 'answer'],
  'fraction-sum-equals': ['rule', 'target'],
}

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/
/** Forma de una etiqueta BCP 47 habitual: `en`, `en-GB`, `zh-Hant-TW`. */
const LANG_PATTERN = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/

type JsonObject = Record<string, unknown>
type Report = (path: string, message: string) => void

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

const isOneOf = <T extends string>(table: Record<T, unknown>, value: unknown): value is T =>
  typeof value === 'string' && Object.hasOwn(table, value)

const join = (path: string, key: string) => (path === '' ? key : `${path}.${key}`)

function checkKeys(value: JsonObject, allowed: string[], path: string, report: Report) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) report(join(path, key), 'clave desconocida')
  }
}

// --- Estructura -------------------------------------------------------------

function checkFractionShape(value: unknown, path: string, report: Report) {
  if (!isObject(value)) {
    report(path, 'debe ser una fracción { "num", "den" }')
    return
  }
  checkKeys(value, ['num', 'den'], path, report)
  for (const key of ['num', 'den']) {
    if (typeof value[key] !== 'number') report(join(path, key), 'debe ser un número')
  }
}

function checkElementShape(value: unknown, path: string, report: Report) {
  if (!isObject(value)) {
    report(path, 'debe ser un objeto')
    return
  }
  if (typeof value.id !== 'string' || !ID_PATTERN.test(value.id)) {
    report(join(path, 'id'), 'id obligatorio: minúsculas, dígitos y guiones')
  }
  if (!isOneOf(elementKeys, value.kind)) {
    report(join(path, 'kind'), `tipo de elemento no reconocido (${JSON.stringify(value.kind)})`)
    return
  }
  checkKeys(value, elementKeys[value.kind], path, report)
  if (value.kind === 'text') {
    if (!isText(value.text)) report(join(path, 'text'), 'falta el texto')
  } else {
    checkFractionShape(value.fraction, join(path, 'fraction'), report)
  }
}

function checkLayoutShape(value: unknown, report: Report) {
  if (!isObject(value)) {
    report('layout', 'debe ser un objeto')
    return
  }
  checkKeys(value, ['direction', 'answerLabel'], 'layout', report)
  if (value.direction !== undefined && value.direction !== 'inline' && value.direction !== 'stacked') {
    report('layout.direction', 'debe ser "inline" o "stacked"')
  }
  if (value.answerLabel !== undefined && !isText(value.answerLabel)) {
    report('layout.answerLabel', 'debe ser un texto no vacío')
  }
}

function checkValidationShape(value: unknown, report: Report) {
  if (!isObject(value)) {
    report('validation', 'falta la regla de validación')
    return
  }
  if (!isOneOf(ruleKeys, value.rule)) {
    report('validation.rule', `regla no reconocida (${JSON.stringify(value.rule)})`)
    return
  }
  checkKeys(value, ruleKeys[value.rule], 'validation', report)
  if (value.rule === 'fraction-sum-equals') {
    checkFractionShape(value.target, 'validation.target', report)
  } else if (!Array.isArray(value.answer) || !value.answer.every(isText)) {
    report('validation.answer', 'debe ser una lista de ids')
  }
}

function checkStructure(value: unknown, report: Report) {
  if (!isObject(value)) {
    report('', 'la actividad debe ser un objeto')
    return
  }
  // Con otra versión o un tipo desconocido, el resto de las reglas no se aplica.
  if (value.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    report(
      'schemaVersion',
      value.schemaVersion === undefined
        ? 'falta la versión del esquema'
        : `versión no soportada (${JSON.stringify(value.schemaVersion)}); se admite la ${SUPPORTED_SCHEMA_VERSION}`,
    )
    return
  }
  if (!isOneOf(activityTypes, value.type)) {
    report('type', `tipo de actividad no soportado (${JSON.stringify(value.type)})`)
    return
  }
  checkKeys(value, activityTypes[value.type].keys, '', report)

  const { elements } = value
  if (!Array.isArray(elements) || elements.length === 0) {
    report('elements', 'debe ser una lista con al menos un elemento')
  } else if (elements.length > SCHEMA_V1_LIMITS.maxElements) {
    report('elements', `admite como máximo ${SCHEMA_V1_LIMITS.maxElements} elementos`)
  } else {
    elements.forEach((element, index) => checkElementShape(element, `elements[${index}]`, report))
  }

  if (value.type === 'ordering') {
    if (value.lang !== undefined && (typeof value.lang !== 'string' || !LANG_PATTERN.test(value.lang))) {
      report('lang', 'debe ser un código de idioma como "en" o "en-GB"')
    }
    if (value.layout !== undefined) checkLayoutShape(value.layout, report)
  }

  checkValidationShape(value.validation, report)
}

// --- Semántica ---------------------------------------------------------------

function checkFractionLimits(
  fraction: Fraction,
  limits: { maxNum: number; maxDen: number },
  path: string,
  report: Report,
) {
  const parts = [
    ['num', limits.maxNum],
    ['den', limits.maxDen],
  ] as const
  for (const [key, max] of parts) {
    const value = fraction[key]
    if (!Number.isSafeInteger(value) || value < 1 || value > max) {
      report(join(path, key), `debe ser un entero de 1 a ${max}`)
    }
  }
}

/** Busca entre todos los subconjuntos no vacíos (como mucho 2¹² − 1) uno que sume `target`. */
function hasSubsetWithSum(fractions: readonly Fraction[], target: Fraction): boolean {
  for (let mask = 1; mask < 2 ** fractions.length; mask++) {
    const subset = fractions.filter((_, index) => (mask & (1 << index)) !== 0)
    if (equals(sum(subset), target)) return true
  }
  return false
}

function checkSemantics(activity: UniversalActivity, report: Report) {
  const expected = activityTypes[activity.type]
  const elements: readonly ActivityElement[] = activity.elements

  const ids = new Set<string>()
  elements.forEach((element, index) => {
    if (ids.has(element.id)) report(`elements[${index}].id`, `id repetido (${element.id})`)
    ids.add(element.id)
    if (element.kind !== expected.kind) {
      report(`elements[${index}].kind`, `"${activity.type}" solo admite elementos "${expected.kind}"`)
    }
    if (element.kind === 'fraction') {
      checkFractionLimits(element.fraction, SCHEMA_V1_LIMITS.piece, `elements[${index}].fraction`, report)
    }
  })

  // Los datos pueden traer una regla que no corresponde al tipo.
  const { validation } = activity as { validation: UniversalActivity['validation'] }
  if (validation.rule !== expected.rule) {
    report('validation.rule', `"${activity.type}" usa la regla "${expected.rule}"`)
  }

  if (validation.rule === 'fraction-sum-equals') {
    checkFractionLimits(validation.target, SCHEMA_V1_LIMITS.target, 'validation.target', report)
    return
  }

  if (validation.answer.length === 0) report('validation.answer', 'la respuesta no puede estar vacía')
  const used = new Set<string>()
  validation.answer.forEach((id, index) => {
    const path = `validation.answer[${index}]`
    if (!ids.has(id)) report(path, `no existe un elemento con id "${id}"`)
    else if (used.has(id)) report(path, `el elemento "${id}" está repetido en la respuesta`)
    used.add(id)
  })
}

export function validateActivity(value: unknown, options: ValidationOptions = {}): ActivityValidation {
  const issues: ConfigIssue[] = []
  const reportAs =
    (level: ConfigIssue['level']): Report =>
    (path, message) =>
      issues.push({ level, path, message })

  checkStructure(value, reportAs('structural'))
  if (issues.length > 0) return { ok: false, issues }

  const activity = value as UniversalActivity
  checkSemantics(activity, reportAs('semantic'))
  if (issues.length > 0) return { ok: false, issues }

  // Solo con límites ya comprobados. En el ordenamiento, una respuesta con ids
  // válidos y sin repetir ya es una solución.
  if (options.requireSolution && activity.type === 'fraction-composition') {
    const { target } = activity.validation
    if (!hasSubsetWithSum(activity.elements.map((element) => element.fraction), target)) {
      reportAs('semantic')('validation.target', `ninguna combinación de piezas suma ${format(target)}`)
      return { ok: false, issues }
    }
  }

  return { ok: true, activity }
}
