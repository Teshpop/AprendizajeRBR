import type { CSSProperties, ReactNode } from 'react'
import { useDraggable } from '@dnd-kit/core'
import styles from '@/engines/universal/UniversalLearningEngine.module.css'
import { dragTransform } from './zoneNavigator'

interface PieceButtonProps {
  /** Id del elemento en la actividad. */
  id: string
  disabled: boolean
  /** Contexto en español para lectores de pantalla, antes y después del contenido. */
  labelBefore?: string
  labelAfter?: string
  /** Idioma del contenido si no es español. */
  lang?: string
  className?: string
  style?: CSSProperties
  /** Contenido visible; de él sale el nombre accesible. */
  children: ReactNode
  /** `fromKeyboard`: se activó sin puntero (Enter o lector de pantalla). */
  onActivate: (fromKeyboard: boolean) => void
}

/** Pieza arrastrable. Un clic o toque también la mueve (alternativa al arrastre). */
function PieceButton({
  id,
  disabled,
  labelBefore,
  labelAfter,
  lang,
  className,
  style,
  children,
  onActivate,
}: PieceButtonProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    disabled,
    attributes: { roleDescription: 'pieza arrastrable' },
  })

  // El nombre accesible sale del contenido y no de `aria-label`, para que solo el
  // contenido lleve `lang`.
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      data-piece={id}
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
      className={[styles.piece, isDragging && styles.pieceDragging, className].filter(Boolean).join(' ')}
      style={{ ...style, transform: dragTransform(transform) }}
    >
      {labelBefore && <span className={styles.srOnly}>{labelBefore} </span>}
      <span lang={lang}>{children}</span>
      {labelAfter && <span className={styles.srOnly}> {labelAfter}</span>}
    </button>
  )
}

export default PieceButton
