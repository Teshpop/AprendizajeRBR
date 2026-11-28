import type { ReactNode } from 'react'
import { useDroppable } from '@dnd-kit/core'

interface DropAreaProps {
  id: string
  label: string
  className: string
  /** Clase extra mientras una pieza está encima. */
  overClassName: string
  children: ReactNode
}

/** Zona donde se pueden soltar piezas (la barra de respuesta o la bandeja). */
function DropArea({ id, label, className, overClassName, children }: DropAreaProps) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      role="group"
      aria-label={label}
      className={isOver ? `${className} ${overClassName}` : className}
    >
      {children}
    </div>
  )
}

export default DropArea
