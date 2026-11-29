// Textos para lectores de pantalla, derivados del movimiento del tablero.
import { locate, type Board, type Move, type ZoneRef, type ZoneSpec } from '@/engines/universal/board/board'

export interface AnnouncementContext {
  specs: readonly ZoneSpec[]
  describePiece: (id: string) => string
  zoneName: (zone: number) => string
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * Nombre del destino de la pieza `id`; en las zonas de una sola pieza indica si
 * está libre, si la ocupa otra pieza o si es donde ya está.
 */
export function describeZone(context: AnnouncementContext, board: Board, id: string, zone: ZoneRef): string {
  if (zone === 'tray') return 'la bandeja'
  const name = context.zoneName(zone)
  if (context.specs[zone]?.capacity !== 1) return name
  const occupant = board.zones[zone]?.[0]
  if (occupant === undefined) return `${name}, vacía`
  return occupant === id ? `${name}, su posición actual` : `${name}, ocupada por ${context.describePiece(occupant)}`
}

export function startMessage(context: AnnouncementContext, id: string): string {
  return `Tomaste ${context.describePiece(id)}.`
}

export function overMessage(context: AnnouncementContext, board: Board, id: string, zone: ZoneRef): string {
  return `${capitalize(context.describePiece(id))} está sobre ${describeZone(context, board, id, zone)}.`
}

/** `move` es el resultado de mover `id`; su tablero ya refleja el movimiento. */
export function moveMessage(context: AnnouncementContext, id: string, move: Move): string {
  const piece = context.describePiece(id)
  const other = move.other === undefined ? '' : context.describePiece(move.other)
  const destination = locate(move.board, id)
  const zone = destination === 'tray' ? 'la bandeja' : context.zoneName(destination)

  switch (move.kind) {
    case 'none':
      return `Dejaste ${piece} donde estaba.`
    case 'placed':
      return `Colocaste ${piece} en ${zone}.`
    case 'returned':
      return `Devolviste ${piece} a la bandeja.`
    case 'moved':
      return `Moviste ${piece} a ${zone}.`
    case 'swapped':
      return `Intercambiaste ${piece} y ${other}.`
    case 'displaced':
      return `Colocaste ${piece} en ${zone}. ${capitalize(other)} volvió a la bandeja.`
  }
}

export function outsideMessage(context: AnnouncementContext, id: string): string {
  return `Soltaste ${context.describePiece(id)} fuera de las zonas.`
}

export function cancelMessage(context: AnnouncementContext, id: string): string {
  return `Cancelaste el movimiento de ${context.describePiece(id)}.`
}
