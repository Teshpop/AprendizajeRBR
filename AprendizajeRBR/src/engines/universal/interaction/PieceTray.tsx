import type { ReactElement } from 'react'
import styles from '@/engines/universal/UniversalLearningEngine.module.css'
import DropZone from './DropZone'

interface PieceTrayProps {
  /** Piezas que están en la bandeja. */
  pieces: ReactElement[]
  emptyMessage: string
}

/** Bandeja de piezas disponibles, común a todas las actividades. */
function PieceTray({ pieces, emptyMessage }: PieceTrayProps) {
  return (
    <>
      <p className={styles.caption}>Piezas</p>
      <DropZone zone="tray" label="Bandeja de piezas" className={styles.tray} overClassName={styles.trayOver}>
        {pieces.length > 0 ? pieces : <p className={styles.trayEmpty}>{emptyMessage}</p>}
      </DropZone>
    </>
  )
}

export default PieceTray
