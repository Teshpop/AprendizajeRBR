// Contrato de las actividades del motor universal (experimental).
//
// Cada `explore.data` y cada `challenges[i].data` de una lección universal es una
// actividad autocontenida. Los tipos de actividad son cerrados: cada uno fija su
// distribución y su regla de validación. La interacción (arrastre, clic, toque y
// teclado) es estándar y no se configura. El JSON solo contiene datos.
//
// Restricciones del esquema experimental v1 (no son límites permanentes de
// Conceptia). Las aplica `validateActivity`, porque TypeScript no valida JSON:
// - Todos los números son enteros seguros (`Number.isSafeInteger`).
// - De 1 a 12 elementos por actividad.
// - Fracciones de las piezas: `num` de 1 a 12 y `den` de 1 a 12.
// - Fracción meta: `num` de 1 a 24 y `den` de 1 a 12.
import type { Fraction } from './lesson'

interface ElementBase {
  /** Único en la actividad: minúsculas, dígitos y guiones (p. ej. `cuarto-1`). */
  id: string
}

export interface TextElement extends ElementBase {
  kind: 'text'
  /** Texto visible y valor que se compara: textos iguales son intercambiables. */
  text: string
}

export interface FractionElement extends ElementBase {
  kind: 'fraction'
  fraction: Fraction
}

export type ActivityElement = TextElement | FractionElement

interface ActivityBase<TType extends string> {
  schemaVersion: 1
  type: TType
}

/** Ordenar piezas de texto en ranuras. */
export interface OrderingActivity extends ActivityBase<'ordering'> {
  /** Idioma (BCP 47) del texto de las piezas si no es español, p. ej. `en`. */
  lang?: string
  elements: TextElement[]
  layout?: {
    /** `inline` (por defecto) fluye como una frase; `stacked` es una lista vertical. */
    direction?: 'inline' | 'stacked'
    /** Rótulo del área de respuesta. */
    answerLabel?: string
  }
  /** `answer` son ids de `elements`, en orden; su longitud es el número de ranuras. */
  validation: { rule: 'ordered-match'; answer: string[] }
}

/** Componer una barra cuya suma de fracciones iguale a la meta. */
export interface FractionCompositionActivity extends ActivityBase<'fraction-composition'> {
  elements: FractionElement[]
  validation: { rule: 'fraction-sum-equals'; target: Fraction }
}

export type UniversalActivity = OrderingActivity | FractionCompositionActivity

export type ActivityType = UniversalActivity['type']
