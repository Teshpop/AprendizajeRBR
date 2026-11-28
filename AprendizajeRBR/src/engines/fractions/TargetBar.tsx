import type { Fraction } from '@/types'
import { format, toRatio } from './fractionMath'
import styles from './FractionBarsEngine.module.css'

interface TargetBarProps {
  target: Fraction
  /** Píxeles que ocupa una unidad (1/1). */
  widthPerUnit: number
  /** Ancho total de la escena en píxeles. */
  width: number
  height: number
}

/**
 * Barra meta: el entero en gris, el segmento `target` resaltado y una marca
 * en cada 1/den para ver las divisiones.
 */
function TargetBar({ target, widthPerUnit, width, height }: TargetBarProps) {
  if (width <= 0) return null

  const wholeWidth = widthPerUnit
  const targetWidth = toRatio(target) * widthPerUnit
  // Marcas hasta cubrir el entero o la meta, lo que sea mayor: max(1, num/den)·den.
  const tickCount = Math.max(target.den, target.num) - 1
  const ticks = Array.from({ length: tickCount }, (_, index) => ((index + 1) / target.den) * widthPerUnit)
  const text = format(target)

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      role="img"
      aria-label={`Meta: ${text}`}
      className={styles.shape}
    >
      <rect x={1.5} y={1.5} width={wholeWidth - 3} height={height - 3} rx={14} className={styles.targetWhole} />
      <rect x={1.5} y={1.5} width={targetWidth - 3} height={height - 3} rx={14} className={styles.targetSegment} />
      {ticks.map((x) => (
        <line key={x} x1={x} x2={x} y1={4} y2={height - 4} className={styles.targetTick} />
      ))}
      <text x={targetWidth / 2} y={height / 2} className={`${styles.shapeLabel} ${styles.targetLabel}`}>
        {text}
      </text>
    </svg>
  )
}

export default TargetBar
