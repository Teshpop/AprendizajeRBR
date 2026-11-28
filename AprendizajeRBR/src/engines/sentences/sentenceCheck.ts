import type { EngineState } from '@/types'
import type { Piece, Slots } from './sentenceSlots'

/**
 * Valida las ranuras contra `answer`.
 * - `ready`: todas las ranuras tienen una pieza existente y distinta.
 * - `correct`: además, el texto de cada posición es exactamente el de `answer`
 *   (mayúsculas y puntuación incluidas). Se comparan textos, no ids, para que las
 *   piezas repetidas sean intercambiables.
 */
export function checkSentence(pieces: readonly Piece[], answer: readonly string[], slots: Slots): EngineState {
  const texts = slots.map((id) => pieces.find((piece) => piece.id === id)?.text)
  const ready =
    answer.length > 0 &&
    slots.length === answer.length &&
    texts.every((text) => text !== undefined) &&
    new Set(slots).size === slots.length
  return { ready, correct: ready && answer.every((text, index) => texts[index] === text) }
}
