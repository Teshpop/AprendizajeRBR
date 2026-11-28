import type { Fraction } from '@/types'
import { format, toRatio } from './fractionMath'
import styles from './FractionBarsEngine.module.css'

const fillByDenominator: Record<number, string | undefined> = {
  2: styles.frac2,
  3: styles.frac3,
  4: styles.frac4,
  6: styles.frac6,
  8: styles.frac8,
  12: styles.frac12,
}

// Por debajo de este ancho (px) la etiqueta no cabe y se oculta.
const MIN_LABEL_WIDTH = 20
const STROKE = 2

interface FractionShapeProps {
  fraction: Fraction
  /** Píxeles que ocupa una unidad (1/1). */
  widthPerUnit: number
  height: number
  label?: boolean
}

/** Barra de una fracción: ancho proporcional a su valor, color por denominador. */
function FractionShape({ fraction, widthPerUnit, height, label = true }: FractionShapeProps) {
  const width = toRatio(fraction) * widthPerUnit
  if (width <= 0) return null

  const unitWidth = widthPerUnit / fraction.den
  // Divisiones internas: 2/4 se ve como dos cuartos.
  const dividers = Array.from({ length: fraction.num - 1 }, (_, index) => (index + 1) * unitWidth)
  const text = format(fraction)

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      role="img"
      aria-label={text}
      className={styles.shape}
    >
      <rect
        x={STROKE / 2}
        y={STROKE / 2}
        width={Math.max(width - STROKE, 0)}
        height={height - STROKE}
        rx={Math.min(10, width / 4)}
        strokeWidth={STROKE}
        className={`${styles.shapeRect} ${fillByDenominator[fraction.den] ?? styles.fracFallback}`}
      />
      {dividers.map((x) => (
        <line key={x} x1={x} x2={x} y1={STROKE} y2={height - STROKE} className={styles.shapeDivider} />
      ))}
      {label && width >= MIN_LABEL_WIDTH && (
        <text x={width / 2} y={height / 2} className={styles.shapeLabel}>
          {text}
        </text>
      )}
    </svg>
  )
}

export default FractionShape
