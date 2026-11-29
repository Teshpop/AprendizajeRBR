// Tablero común del motor universal, como funciones puras. El único estado son las
// zonas: la bandeja se deriva (toda pieza que no está en una zona está en ella).
// No conoce materias ni reglas de validación.
//
// Invariantes que mantienen todas las transiciones:
// - Cada pieza está en una sola zona o en la bandeja; ninguna se pierde ni se duplica.
// - Ninguna zona supera su capacidad.
// - Un movimiento sin efecto devuelve el mismo tablero (misma referencia).
// - El tablero recibido nunca se modifica.

/** Destino de una pieza: el índice de una zona o la bandeja. */
export type ZoneRef = number | 'tray'

export interface ZoneSpec {
  /** Piezas que admite la zona (entero ≥ 1), o `null` si no tiene límite. */
  capacity: number | null
}

export interface Board {
  /** Ids de las piezas de cada zona, en el orden en que quedaron. */
  readonly zones: readonly (readonly string[])[]
}

export type MoveKind =
  /** No cambió nada. */
  | 'none'
  /** De la bandeja a una zona con hueco. */
  | 'placed'
  /** De una zona a la bandeja. */
  | 'returned'
  /** De una zona a otra con hueco. */
  | 'moved'
  /** Entre zonas: la ocupante pasa al lugar que dejó la pieza. */
  | 'swapped'
  /** Desde la bandeja a una zona de una pieza ocupada: la ocupante vuelve a la bandeja. */
  | 'displaced'

export interface Move {
  board: Board
  kind: MoveKind
  /** Pieza ocupante afectada en `swapped` y `displaced`. */
  other?: string
}

export function createBoard(specs: readonly ZoneSpec[]): Board {
  return { zones: specs.map(() => []) }
}

/** Dónde está una pieza. */
export function locate(board: Board, id: string): ZoneRef {
  const index = board.zones.findIndex((zone) => zone.includes(id))
  return index === -1 ? 'tray' : index
}

/** Piezas de la bandeja, en el orden de `ids`. */
export function trayIds(ids: readonly string[], board: Board): string[] {
  return ids.filter((id) => locate(board, id) === 'tray')
}

function hasRoom(board: Board, specs: readonly ZoneSpec[], index: number): boolean {
  const capacity = specs[index]?.capacity
  if (capacity === undefined) return false
  return capacity === null || board.zones[index].length < capacity
}

/** Índice de la primera zona que admite otra pieza, o `null` si todas están llenas. */
export function firstZoneWithRoom(board: Board, specs: readonly ZoneSpec[]): number | null {
  const index = board.zones.findIndex((_, zone) => hasRoom(board, specs, zone))
  return index === -1 ? null : index
}

const isZone = (board: Board, to: ZoneRef) =>
  to === 'tray' || (Number.isInteger(to) && to >= 0 && to < board.zones.length)

/**
 * Mueve una pieza a una zona o a la bandeja. Una zona llena de capacidad 1 cede su
 * sitio (`displaced` o `swapped`); una zona llena de mayor capacidad no admite la
 * pieza. Un id o un destino desconocido no mueve nada.
 */
export function movePiece(
  board: Board,
  specs: readonly ZoneSpec[],
  ids: readonly string[],
  id: string,
  to: ZoneRef,
): Move {
  const unchanged: Move = { board, kind: 'none' }
  if (!ids.includes(id) || !isZone(board, to)) return unchanged
  const from = locate(board, id)
  if (from === to) return unchanged

  const zones = board.zones.map((zone) => [...zone])

  if (to === 'tray') {
    // `from` es una zona, porque es distinto de `to`.
    const origin = from as number
    zones[origin] = zones[origin].filter((placed) => placed !== id)
    return { board: { zones }, kind: 'returned' }
  }

  if (hasRoom(board, specs, to)) {
    if (from !== 'tray') zones[from] = zones[from].filter((placed) => placed !== id)
    zones[to].push(id)
    return { board: { zones }, kind: from === 'tray' ? 'placed' : 'moved' }
  }

  if (specs[to]?.capacity !== 1) return unchanged
  const other = zones[to][0]
  zones[to] = [id]
  if (from === 'tray') return { board: { zones }, kind: 'displaced', other }
  zones[from] = zones[from].map((placed) => (placed === id ? other : placed))
  return { board: { zones }, kind: 'swapped', other }
}

/**
 * Clic, toque o Enter: una pieza de la bandeja va a la primera zona con hueco (si no
 * hay, no pasa nada) y una pieza colocada vuelve a la bandeja.
 */
export function togglePiece(board: Board, specs: readonly ZoneSpec[], ids: readonly string[], id: string): Move {
  if (locate(board, id) !== 'tray') return movePiece(board, specs, ids, id, 'tray')
  const free = firstZoneWithRoom(board, specs)
  return free === null ? { board, kind: 'none' } : movePiece(board, specs, ids, id, free)
}
