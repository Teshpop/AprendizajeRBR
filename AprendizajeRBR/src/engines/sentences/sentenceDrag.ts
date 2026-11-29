// Configuración de arrastre propia del engine: teclado, colisiones y anuncios.
import { KeyboardCode, pointerWithin, type CollisionDetection, type KeyboardCodes, type KeyboardCoordinateGetter } from '@dnd-kit/core'
import { firstFreeSlot, zoneId, zoneOf, type Slots, type Zone } from './sentenceSlots'

// Enter queda libre para el clic (mover la pieza); Espacio inicia el arrastre por teclado.
export const keyboardCodes: KeyboardCodes = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
}

const arrowCodes: string[] = [KeyboardCode.Up, KeyboardCode.Down, KeyboardCode.Left, KeyboardCode.Right]

/** Ampliación de la pieza mientras se arrastra. */
export const DRAG_SCALE = 1.05

export const screenReaderInstructions = {
  draggable:
    'Pulsa Enter para colocar la pieza en la primera ranura libre o devolverla a la bandeja. ' +
    'Para arrastrarla, pulsa Espacio, elige una ranura con las flechas izquierda y derecha, ' +
    'usa flecha abajo para la bandeja o flecha arriba para volver a las ranuras, ' +
    'y pulsa Espacio para soltarla. Escape cancela.',
}

/**
 * Zona a la que lleva una flecha: ← y → recorren las ranuras en orden de lectura
 * (aunque ocupen varias líneas), ↓ va a la bandeja y ↑ sube a las ranuras.
 */
export function nextZone(current: Zone, code: string, slots: Slots): Zone {
  const last = slots.length - 1
  if (last < 0) return 'tray'
  switch (code) {
    case KeyboardCode.Down:
      return 'tray'
    case KeyboardCode.Up:
      return current === 'tray' ? (firstFreeSlot(slots) ?? 0) : current
    case KeyboardCode.Right:
      return current === 'tray' ? 0 : Math.min(current + 1, last)
    case KeyboardCode.Left:
      return current === 'tray' ? last : Math.max(current - 1, 0)
    default:
      return current
  }
}

/**
 * Recuerda la zona elegida durante un arrastre por teclado. Esa zona decide dónde
 * se suelta la pieza, aunque dnd-kit desplace la página en vez de mover la pieza.
 * Con puntero solo cuenta la zona que está bajo él: fuera de todas no hay destino.
 */
export function createZoneNavigator() {
  let zone: Zone = 'tray'
  let slots: Slots = []

  const coordinateGetter: KeyboardCoordinateGetter = (event, { context }) => {
    if (!arrowCodes.includes(event.code)) return undefined
    event.preventDefault()
    const next = nextZone(zone, event.code, slots)
    const target = context.droppableRects.get(zoneId(next))
    const piece = context.collisionRect
    if (next === zone || !target || !piece) return undefined
    zone = next
    // Antes de mover, deja el destino a la vista. Centrarlo evita además que
    // KeyboardSensor desplace la página en lugar de mover la pieza.
    const middle = target.top + target.height / 2
    const hidden = target.top < 0 || target.bottom > window.innerHeight
    if (hidden || (event.code === KeyboardCode.Down && middle > window.innerHeight / 2)) {
      window.scrollBy({ top: middle - window.innerHeight / 2, behavior: 'instant' })
    }
    // Centra la pieza sobre la zona (`target` ya refleja el desplazamiento) sin que
    // una pieza larga se salga por los lados y ensanche la página.
    const centered = target.left + (target.width - piece.width) / 2
    const gap = Math.ceil((piece.width * (DRAG_SCALE - 1)) / 2) + 2 // lo que sobresale al ampliarse
    const maxX = document.documentElement.clientWidth - piece.width - gap
    return {
      x: Math.max(gap, Math.min(centered, maxX)),
      y: target.top + (target.height - piece.height) / 2,
    }
  }

  const collisionDetection: CollisionDetection = (args) =>
    args.pointerCoordinates ? pointerWithin(args) : [{ id: zoneId(zone) }]

  return {
    /** Se llama al empezar cada arrastre. */
    start(pieceId: string, currentSlots: Slots) {
      slots = currentSlots
      zone = zoneOf(currentSlots, pieceId)
    },
    coordinateGetter,
    collisionDetection,
  }
}
