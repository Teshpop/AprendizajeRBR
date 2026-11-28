import { useDraggable } from '@dnd-kit/core'
import type { Fraction } from '@/types'
import { format, toRatio } from './fractionMath'
import FractionShape from './FractionShape'
import styles from './FractionBarsEngine.module.css'

interface FractionPieceProps {
  /** `p0`, `p1`, ...: posición en `data.pieces`, así las repetidas son distintas. */
  id: string
  fraction: Fraction
  widthPerUnit: number
  height: number
  disabled: boolean
  /** Texto para lectores de pantalla, p. ej. «Colocar 1/4». */
  actionLabel: string
  onActivate: () => void
}

/** Pieza arrastrable. Un clic o toque también la mueve (alternativa al arrastre). */
function FractionPiece({ id, fraction, widthPerUnit, height, disabled, actionLabel, onActivate }: FractionPieceProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, disabled })

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      disabled={disabled}
      aria-label={`${actionLabel} ${format(fraction)}`}
      onClick={onActivate}
      className={isDragging ? `${styles.piece} ${styles.pieceDragging}` : styles.piece}
      style={{
        width: toRatio(fraction) * widthPerUnit,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
    >
      <FractionShape fraction={fraction} widthPerUnit={widthPerUnit} height={height} />
    </button>
  )
}

export default FractionPiece
