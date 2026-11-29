// Actividad de composición: una barra sin límite de piezas cuya suma debe igualar
// la meta. Funciones puras; la validación usa la aritmética exacta de fractionMath.
import { equals, format, sum, toRatio } from '@/engines/fractions/fractionMath'
import type { Board } from '@/engines/universal/board/board'
import type { ActivityModel } from '@/engines/universal/interaction/activityModel'
import type { EngineMode, Fraction, FractionCompositionActivity } from '@/types'

export function fractionOf(activity: FractionCompositionActivity, id: string): Fraction | undefined {
  return activity.elements.find((element) => element.id === id)?.fraction
}

/** Fracciones colocadas en la barra, en el orden en que quedaron. */
export function placedFractions(activity: FractionCompositionActivity, board: Board): Fraction[] {
  return (board.zones[0] ?? []).flatMap((id) => fractionOf(activity, id) ?? [])
}

/**
 * Unidades que ocupa el ancho de la escena: caben el entero, la meta y todas las
 * piezas juntas, así nada se sale al pasarse. Solo sirve para dibujar.
 */
export function scaleUnits(activity: FractionCompositionActivity): number {
  const everything = sum(activity.elements.map((element) => element.fraction))
  return Math.max(1, toRatio(activity.validation.target), toRatio(everything))
}

/** Descripción del dibujo de la barra para lectores de pantalla. */
export function describeBar(activity: FractionCompositionActivity, board: Board): string {
  const placed = placedFractions(activity, board)
  return placed.length === 0 ? 'Tu barra está vacía' : `Tu barra: ${placed.map(format).join(' + ')}`
}

/** Texto para lectores de pantalla antes y después de la pieza. */
export function pieceLabels(placed: boolean, locked: boolean): { labelBefore: string; labelAfter: string } {
  if (locked) {
    return { labelBefore: 'Pieza', labelAfter: `en ${placed ? 'tu barra' : 'la bandeja'}, bloqueada` }
  }
  return placed
    ? { labelBefore: 'Quitar', labelAfter: 'de tu barra' }
    : { labelBefore: 'Colocar', labelAfter: 'en tu barra' }
}

export const fractionCompositionModel: ActivityModel<FractionCompositionActivity> = {
  zones: () => [{ capacity: null }],

  /** `ready`: al menos una pieza. `correct`: además, la suma equivale a la meta. */
  evaluate: (activity, board) => {
    const placed = placedFractions(activity, board)
    const ready = placed.length > 0 && placed.length === board.zones[0].length
    return { ready, correct: ready && equals(sum(placed), activity.validation.target) }
  },

  describePiece: (activity, id) => {
    const fraction = fractionOf(activity, id)
    return fraction ? `la pieza ${format(fraction)}` : 'la pieza'
  },

  zoneName: () => 'tu barra',

  // Una sola zona encima de la bandeja: ↑ lleva a ella y ↓ vuelve.
  orientation: () => 'horizontal',

  instructions: () =>
    'Pulsa Enter para mover la pieza entre la bandeja y tu barra. Para arrastrarla, pulsa Espacio, ' +
    'usa flecha arriba para ir a tu barra o flecha abajo para la bandeja, y pulsa Espacio para soltarla. ' +
    'Escape cancela.',
}

/**
 * La exploración celebra que se iguale la meta. En los retos nunca: no se revela el
 * resultado antes de «Comprobar».
 */
export function reachedTargetInExplore(activity: FractionCompositionActivity, board: Board, mode: EngineMode): boolean {
  return mode === 'explore' && fractionCompositionModel.evaluate(activity, board).correct
}
