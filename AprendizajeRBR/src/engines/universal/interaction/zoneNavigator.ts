// Arrastre compartido: teclado, destinos, colisiones y transformación visual.
// Generaliza `sentences/sentenceDrag.ts` a cualquier número de zonas.
import { KeyboardCode, pointerWithin, type CollisionDetection, type KeyboardCodes, type KeyboardCoordinateGetter } from '@dnd-kit/core'
import { firstZoneWithRoom, locate, type Board, type ZoneRef, type ZoneSpec } from '@/engines/universal/board/board'

// Enter queda libre para el clic (mover la pieza); Espacio inicia el arrastre por teclado.
export const keyboardCodes: KeyboardCodes = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
}

const arrowCodes: string[] = [KeyboardCode.Up, KeyboardCode.Down, KeyboardCode.Left, KeyboardCode.Right]

/** Ampliación de la pieza mientras se arrastra. */
export const DRAG_SCALE = 1.05

const ZONE_PREFIX = 'zone-'

/** Id de la zona de suelta para dnd-kit. */
export function zoneId(zone: ZoneRef): string {
  return zone === 'tray' ? 'tray' : `${ZONE_PREFIX}${zone}`
}

/** Inverso de `zoneId`; `null` si el id no corresponde a ninguna zona. */
export function parseZoneId(id: string | number, zoneCount: number): ZoneRef | null {
  if (id === 'tray') return 'tray'
  for (let zone = 0; zone < zoneCount; zone++) {
    if (id === zoneId(zone)) return zone
  }
  return null
}

/**
 * La ampliación va dentro de `transform`, después del desplazamiento: la propiedad
 * CSS `scale` multiplicaría también la distancia y la pieza se separaría del puntero.
 */
export function dragTransform(transform: { x: number; y: number } | null): string | undefined {
  return transform ? `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${DRAG_SCALE})` : undefined
}

/** Cómo están dispuestas las zonas: en fila (que puede partirse) o una bajo otra. */
export type ZoneOrientation = 'horizontal' | 'vertical'

/**
 * Zona a la que lleva una flecha. La bandeja está debajo de las zonas.
 * - En horizontal, ← y → recorren las zonas en orden de lectura (aunque ocupen
 *   varias líneas), ↓ va a la bandeja y ↑ sube a la primera zona con hueco.
 * - En vertical, ↑ y ↓ recorren las zonas; ↓ desde la última lleva a la bandeja y
 *   ↑ desde la bandeja vuelve a la última.
 */
export function nextZone(
  current: ZoneRef,
  code: string,
  zoneCount: number,
  firstFree: number | null,
  orientation: ZoneOrientation = 'horizontal',
): ZoneRef {
  const last = zoneCount - 1
  if (last < 0) return 'tray'
  if (orientation === 'vertical') {
    if (code === KeyboardCode.Down) return current === 'tray' || current === last ? 'tray' : current + 1
    if (code === KeyboardCode.Up) return current === 'tray' ? last : Math.max(current - 1, 0)
    return current
  }
  switch (code) {
    case KeyboardCode.Down:
      return 'tray'
    case KeyboardCode.Up:
      return current === 'tray' ? (firstFree ?? 0) : current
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
  let zone: ZoneRef = 'tray'
  let zoneCount = 0
  let firstFree: number | null = null
  let orientation: ZoneOrientation = 'horizontal'

  const coordinateGetter: KeyboardCoordinateGetter = (event, { context }) => {
    if (!arrowCodes.includes(event.code)) return undefined
    event.preventDefault()
    const next = nextZone(zone, event.code, zoneCount, firstFree, orientation)
    const target = context.droppableRects.get(zoneId(next))
    const piece = context.collisionRect
    if (next === zone || !target || !piece) return undefined
    zone = next
    // Antes de mover, deja el destino a la vista. Centrarlo evita además que
    // KeyboardSensor desplace la página en lugar de mover la pieza.
    const middle = target.top + target.height / 2
    const hidden = target.top < 0 || target.bottom > window.innerHeight
    const beyondMiddle =
      (event.code === KeyboardCode.Down && middle > window.innerHeight / 2) ||
      (event.code === KeyboardCode.Up && middle < window.innerHeight / 2)
    if (hidden || beyondMiddle) {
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
    start(pieceId: string, board: Board, specs: readonly ZoneSpec[], zoneOrientation: ZoneOrientation = 'horizontal') {
      orientation = zoneOrientation
      zone = locate(board, pieceId)
      zoneCount = specs.length
      firstFree = firstZoneWithRoom(board, specs)
    },
    coordinateGetter,
    collisionDetection,
  }
}
