// Estado del engine y sus transiciones, como funciones puras. El único estado son
// las ranuras: la bandeja, la oración y la validación se derivan de ellas.

export interface Piece {
  /** `p0`, `p1`, ...: posición en `data.pieces`, así los textos repetidos son distintos. */
  id: string
  text: string
}

/** Id de la pieza que ocupa cada ranura, o `null` si está vacía. */
export type Slots = readonly (string | null)[]

/** Destino de una pieza: el índice de una ranura o la bandeja. */
export type Zone = number | 'tray'

const SLOT_PREFIX = 'slot-'

export function createPieces(texts: readonly string[]): Piece[] {
  return texts.map((text, index) => ({ id: `p${index}`, text }))
}

export function createSlots(count: number): Slots {
  return Array.from({ length: count }, () => null)
}

const isSlotIndex = (slots: Slots, index: number) => Number.isInteger(index) && index >= 0 && index < slots.length

/** Id de la zona de suelta para dnd-kit. */
export function zoneId(zone: Zone): string {
  return zone === 'tray' ? 'tray' : `${SLOT_PREFIX}${zone}`
}

/** Inverso de `zoneId`; `null` si el id no corresponde a ninguna zona. */
export function parseZone(id: string | number, slotCount: number): Zone | null {
  if (id === 'tray') return 'tray'
  for (let index = 0; index < slotCount; index++) {
    if (id === zoneId(index)) return index
  }
  return null
}

/** Dónde está una pieza. */
export function zoneOf(slots: Slots, pieceId: string): Zone {
  const index = slots.indexOf(pieceId)
  return index === -1 ? 'tray' : index
}

/** Índice de la primera ranura vacía, o `null` si están todas ocupadas. */
export function firstFreeSlot(slots: Slots): number | null {
  const index = slots.indexOf(null)
  return index === -1 ? null : index
}

export function getTrayPieces(pieces: readonly Piece[], slots: Slots): Piece[] {
  return pieces.filter((piece) => !slots.includes(piece.id))
}

/**
 * Mueve una pieza a una ranura o a la bandeja.
 * - Desde la bandeja a una ranura ocupada: la ocupante vuelve a la bandeja.
 * - Entre ranuras: se intercambian (si el destino está vacío, el origen queda vacío).
 * Si el movimiento no cambia nada o no es válido, devuelve el mismo arreglo.
 */
export function movePiece(slots: Slots, pieces: readonly Piece[], pieceId: string, target: Zone): Slots {
  if (!pieces.some((piece) => piece.id === pieceId)) return slots
  const from = zoneOf(slots, pieceId)
  if (from === target) return slots
  if (target !== 'tray' && !isSlotIndex(slots, target)) return slots

  const next = [...slots]
  // `target` desde la bandeja: `from` no es una ranura y la ocupante queda libre.
  if (from !== 'tray') next[from] = target === 'tray' ? null : slots[target]
  if (target !== 'tray') next[target] = pieceId
  return next
}

/**
 * Clic, toque o Enter: una pieza de la bandeja va a la primera ranura libre (si no
 * hay, no pasa nada) y una pieza colocada vuelve a la bandeja.
 */
export function togglePiece(slots: Slots, pieces: readonly Piece[], pieceId: string): Slots {
  if (zoneOf(slots, pieceId) !== 'tray') return movePiece(slots, pieces, pieceId, 'tray')
  const free = firstFreeSlot(slots)
  return free === null ? slots : movePiece(slots, pieces, pieceId, free)
}

/** Texto de la oración tal como va; cada ranura vacía se muestra como «…». */
export function buildSentence(pieces: readonly Piece[], slots: Slots): string {
  return slots.map((id) => pieces.find((piece) => piece.id === id)?.text ?? '…').join(' ')
}
