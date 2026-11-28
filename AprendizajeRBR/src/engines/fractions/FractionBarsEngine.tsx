import { useCallback, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  KeyboardCode,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type KeyboardCodes,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import type { EngineProps, Fraction, FractionBarsData } from '@/types'
import { equals, format, sum, toRatio } from './fractionMath'
import DropArea from './DropArea'
import FractionPiece from './FractionPiece'
import TargetBar from './TargetBar'
import styles from './FractionBarsEngine.module.css'

const ZONE_ID = 'zone'
const TRAY_ID = 'tray'
const PIECE_HEIGHT = 48
const TARGET_HEIGHT = 56

// Enter queda libre para el clic (mover la pieza); Espacio inicia el arrastre por teclado.
const keyboardCodes: KeyboardCodes = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
}

// Con la pieza tomada por teclado, ↑ la lleva sobre tu barra y ↓ sobre la bandeja,
// en vez de moverla 25 px por pulsación.
const coordinateGetter: KeyboardCoordinateGetter = (event, { context }) => {
  const destination = event.code === KeyboardCode.Up ? ZONE_ID : event.code === KeyboardCode.Down ? TRAY_ID : null
  const rect = destination ? context.droppableRects.get(destination) : undefined
  if (!rect) return undefined
  event.preventDefault()
  return { x: rect.left + 8, y: rect.top + 8 }
}

const screenReaderInstructions = {
  draggable:
    'Pulsa Enter para mover la pieza entre la bandeja y tu barra. Para arrastrarla, pulsa Espacio, ' +
    'usa flecha arriba para ir a tu barra o flecha abajo para la bandeja, y pulsa Espacio para soltarla. ' +
    'Escape cancela.',
}

interface Piece {
  id: string
  fraction: Fraction
}

/** Mide el ancho de un elemento y lo actualiza al cambiar el tamaño de la pantalla. */
function useElementWidth() {
  const [width, setWidth] = useState(0)
  const ref = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

function FractionBarsEngine({ data, mode, locked, onChange }: EngineProps<FractionBarsData>) {
  const pieces = useMemo<Piece[]>(
    () => data.pieces.map((fraction, index) => ({ id: `p${index}`, fraction })),
    [data.pieces],
  )
  const [placedIds, setPlacedIds] = useState<string[]>([])
  const [sceneRef, sceneWidth] = useElementWidth()
  // Evita que el clic que sigue a un arrastre mueva la pieza otra vez.
  const justDraggedRef = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { keyboardCodes, coordinateGetter }),
  )

  const fractionOf = (id: UniqueIdentifier) => pieces.find((piece) => piece.id === id)?.fraction
  const placed = placedIds.flatMap((id) => pieces.filter((piece) => piece.id === id))
  const tray = pieces.filter((piece) => !placedIds.includes(piece.id))
  const total = sum(placed.map((piece) => piece.fraction))
  const matchesTarget = placed.length > 0 && equals(total, data.target)

  // La escena cabe la meta y todas las piezas juntas, así nada se sale al pasarse.
  const scaleUnits = Math.max(1, toRatio(data.target), toRatio(sum(data.pieces)))
  const widthPerUnit = sceneWidth / scaleUnits

  function update(nextIds: string[]) {
    setPlacedIds(nextIds)
    const nextTotal = sum(nextIds.flatMap((id) => fractionOf(id) ?? []))
    onChange({ ready: nextIds.length > 0, correct: equals(nextTotal, data.target) })
  }

  function place(id: string) {
    if (!locked && !placedIds.includes(id)) update([...placedIds, id])
  }

  function unplace(id: string) {
    if (!locked && placedIds.includes(id)) update(placedIds.filter((placedId) => placedId !== id))
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    justDraggedRef.current = true
    window.setTimeout(() => {
      justDraggedRef.current = false
    }, 0)
    const id = String(active.id)
    if (over?.id === ZONE_ID) place(id)
    else if (over?.id === TRAY_ID) unplace(id)
  }

  function handleClick(id: string, isPlaced: boolean) {
    if (justDraggedRef.current) return
    if (isPlaced) unplace(id)
    else place(id)
  }

  const describe = (id: UniqueIdentifier) => {
    const fraction = fractionOf(id)
    return fraction ? `la pieza ${format(fraction)}` : 'la pieza'
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Tomaste ${describe(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over?.id === ZONE_ID
        ? `${describe(active.id)} está sobre tu barra.`
        : over?.id === TRAY_ID
          ? `${describe(active.id)} está sobre la bandeja.`
          : undefined,
    onDragEnd: ({ active, over }) =>
      over?.id === ZONE_ID
        ? `Colocaste ${describe(active.id)}.`
        : over?.id === TRAY_ID
          ? `Devolviste ${describe(active.id)} a la bandeja.`
          : `Soltaste ${describe(active.id)} fuera de las zonas.`,
    onDragCancel: ({ active }) => `Cancelaste el movimiento de ${describe(active.id)}.`,
  }

  const renderPiece = (piece: Piece, isPlaced: boolean) => (
    <FractionPiece
      key={piece.id}
      id={piece.id}
      fraction={piece.fraction}
      widthPerUnit={widthPerUnit}
      height={PIECE_HEIGHT}
      disabled={locked}
      actionLabel={isPlaced ? 'Quitar' : 'Colocar'}
      onActivate={() => handleClick(piece.id, isPlaced)}
    />
  )

  return (
    <DndContext
      sensors={sensors}
      accessibility={{ announcements, screenReaderInstructions }}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.engine} data-engine="fraction-bars">
        <div ref={sceneRef} className={styles.scene}>
          <p className={styles.caption}>Meta</p>
          <TargetBar target={data.target} widthPerUnit={widthPerUnit} width={sceneWidth} height={TARGET_HEIGHT} />

          <p className={styles.caption}>Tu barra</p>
          <DropArea id={ZONE_ID} label="Tu barra" className={styles.zone} overClassName={styles.zoneOver}>
            {sceneWidth > 0 && (
              <svg className={styles.zoneGuide} width="100%" height="100%" aria-hidden="true">
                <rect x={1} y={0} width={Math.max(widthPerUnit - 2, 0)} height="100%" rx={6} className={styles.guideWhole} />
                <line
                  x1={toRatio(data.target) * widthPerUnit}
                  x2={toRatio(data.target) * widthPerUnit}
                  y1={0}
                  y2="100%"
                  className={styles.guideTarget}
                />
              </svg>
            )}
            <div className={styles.zoneRow}>{placed.map((piece) => renderPiece(piece, true))}</div>
            {placed.length === 0 && <p className={styles.zoneHint}>Arrastra o toca una pieza</p>}
          </DropArea>
        </div>

        <p className={styles.status} aria-live="polite">
          Llevas: <strong>{format(total)}</strong>
          {mode === 'explore' && matchesTarget && <span className={styles.statusMatch}> ¡Igualaste la meta!</span>}
        </p>

        <p className={styles.caption}>Piezas</p>
        <DropArea id={TRAY_ID} label="Bandeja de piezas" className={styles.tray} overClassName={styles.trayOver}>
          {tray.length > 0 ? (
            tray.map((piece) => renderPiece(piece, false))
          ) : (
            <p className={styles.trayEmpty}>Todas las piezas están en tu barra.</p>
          )}
        </DropArea>
      </div>
    </DndContext>
  )
}

export default FractionBarsEngine
