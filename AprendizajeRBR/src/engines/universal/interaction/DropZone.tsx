import type { ReactNode } from 'react'
import { useDroppable } from '@dnd-kit/core'
import type { ZoneRef } from '@/engines/universal/board/board'
import { zoneId } from './zoneNavigator'

interface DropZoneProps {
  zone: ZoneRef
  label: string
  className: string
  /** Clase extra mientras una pieza está encima. */
  overClassName: string
  children: ReactNode
}

/** Zona donde se pueden soltar piezas (una zona de respuesta o la bandeja). */
function DropZone({ zone, label, className, overClassName, children }: DropZoneProps) {
  const { setNodeRef, isOver } = useDroppable({ id: zoneId(zone) })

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

export default DropZone
