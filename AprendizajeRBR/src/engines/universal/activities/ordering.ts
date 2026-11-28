// Actividad de ordenamiento: ranuras de una pieza en orden. Funciones puras, sin
// reglas de ninguna materia.
import type { Board } from '@/engines/universal/board/board'
import type { ActivityModel } from '@/engines/universal/interaction/activityModel'
import type { OrderingActivity } from '@/types'

export const DEFAULT_ANSWER_LABEL = 'Tu secuencia'

export function textOf(activity: OrderingActivity, id: string | undefined): string | undefined {
  return activity.elements.find((element) => element.id === id)?.text
}

/** La secuencia tal como va; cada ranura vacía se muestra como «…». */
export function buildSequence(activity: OrderingActivity, board: Board): string {
  const separator = activity.layout?.direction === 'stacked' ? ' → ' : ' '
  return board.zones.map(([id]) => textOf(activity, id) ?? '…').join(separator)
}

/** Texto para lectores de pantalla antes y después de la pieza. */
export function pieceLabels({
  slot,
  freeSlot,
  total,
  locked,
}: {
  /** Ranura que ocupa la pieza, o `null` si está en la bandeja. */
  slot: number | null
  /** Primera ranura libre, o `null` si no queda ninguna. */
  freeSlot: number | null
  total: number
  locked: boolean
}): { labelBefore: string; labelAfter: string } {
  if (slot !== null) {
    return locked
      ? { labelBefore: 'Pieza', labelAfter: `en la ranura ${slot + 1} de ${total}, bloqueada` }
      : { labelBefore: 'Quitar', labelAfter: `de la ranura ${slot + 1} de ${total}` }
  }
  if (locked) return { labelBefore: 'Pieza', labelAfter: 'en la bandeja, bloqueada' }
  if (freeSlot === null) {
    return {
      labelBefore: 'Pieza',
      labelAfter: 'en la bandeja, sin ranuras libres: arrástrala sobre una ranura para sustituir',
    }
  }
  return { labelBefore: 'Colocar', labelAfter: `en la ranura ${freeSlot + 1} de ${total}` }
}

export const orderingModel: ActivityModel<OrderingActivity> = {
  zones: (activity) => activity.validation.answer.map(() => ({ capacity: 1 })),

  /**
   * `ready`: todas las ranuras ocupadas. `correct`: además, el texto de cada ranura
   * es el de la respuesta. Se comparan textos, así las piezas iguales son
   * intercambiables.
   */
  evaluate: (activity, board) => {
    const expected = activity.validation.answer.map((id) => textOf(activity, id))
    const placed = board.zones.map(([id]) => textOf(activity, id))
    const ready =
      expected.length > 0 && placed.length === expected.length && placed.every((text) => text !== undefined)
    return { ready, correct: ready && placed.every((text, slot) => text === expected[slot]) }
  },

  describePiece: (activity, id) => {
    const text = textOf(activity, id)
    return text === undefined ? 'la pieza' : `«${text}»`
  },

  zoneName: (activity, zone) => `la ranura ${zone + 1} de ${activity.validation.answer.length}`,

  orientation: (activity) => (activity.layout?.direction === 'stacked' ? 'vertical' : 'horizontal'),

  instructions: (activity) =>
    'Pulsa Enter para colocar la pieza en la primera ranura libre o devolverla a la bandeja. ' +
    'Para arrastrarla, pulsa Espacio, ' +
    (activity.layout?.direction === 'stacked'
      ? 'recorre las ranuras con las flechas arriba y abajo. La bandeja está debajo de la última ranura: ' +
        'la flecha abajo lleva a ella y la flecha arriba vuelve a las ranuras. '
      : 'elige una ranura con las flechas izquierda y derecha, ' +
        'usa flecha abajo para la bandeja o flecha arriba para volver a las ranuras. ') +
    'Pulsa Espacio para soltarla. Escape cancela.',
}
