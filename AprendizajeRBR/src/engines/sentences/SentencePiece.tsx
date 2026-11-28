import { useDraggable } from '@dnd-kit/core'
import { DRAG_SCALE } from './sentenceDrag'
import type { Piece } from './sentenceSlots'
import styles from './SentenceBuilderEngine.module.css'

interface SentencePieceProps {
  piece: Piece
  disabled: boolean
  /** Texto en español para lectores de pantalla, antes y después de la pieza. */
  labelBefore: string
  labelAfter: string
  /** `fromKeyboard`: se activó sin puntero (Enter o lector de pantalla). */
  onActivate: (fromKeyboard: boolean) => void
}

/** Pieza arrastrable. Un clic o toque también la mueve (alternativa al arrastre). */
function SentencePiece({ piece, disabled, labelBefore, labelAfter, onActivate }: SentencePieceProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: piece.id,
    disabled,
    attributes: { roleDescription: 'pieza arrastrable' },
  })

  // El nombre accesible sale del contenido y no de `aria-label`, para que solo la
  // frase en inglés lleve `lang="en"`.
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      data-piece={piece.id}
      disabled={disabled}
      onClick={(event) => onActivate(event.detail === 0)}
      onKeyDown={(event) => {
        // Mantener Enter pulsado no debe mover la pieza una y otra vez.
        if (event.repeat && event.key === 'Enter') event.preventDefault()
        else listeners?.onKeyDown?.(event)
      }}
      // Espacio solo arrastra: algunos navegadores hacen clic al soltar la tecla.
      onKeyUp={(event) => {
        if (event.key === ' ') event.preventDefault()
      }}
      className={isDragging ? `${styles.piece} ${styles.pieceDragging}` : styles.piece}
      // La ampliación va dentro de `transform`, después del desplazamiento: la propiedad
      // CSS `scale` multiplicaría también la distancia y la pieza se separaría del puntero.
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${DRAG_SCALE})` : undefined,
      }}
    >
      <span className={styles.srOnly}>{labelBefore} </span>
      <span lang="en">{piece.text}</span>
      <span className={styles.srOnly}> {labelAfter}</span>
    </button>
  )
}

export default SentencePiece
