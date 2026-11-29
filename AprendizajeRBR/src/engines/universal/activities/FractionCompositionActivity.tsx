import { DndContext } from '@dnd-kit/core'
import { format, sum, toRatio } from '@/engines/fractions/fractionMath'
import FractionShape from '@/engines/fractions/FractionShape'
import TargetBar from '@/engines/fractions/TargetBar'
import DropZone from '@/engines/universal/interaction/DropZone'
import PieceButton from '@/engines/universal/interaction/PieceButton'
import PieceTray from '@/engines/universal/interaction/PieceTray'
import { useBoardActivity } from '@/engines/universal/interaction/useBoardActivity'
import base from '@/engines/universal/UniversalLearningEngine.module.css'
import type { EngineProps, FractionCompositionActivity as Composition } from '@/types'
import {
  describeBar,
  fractionCompositionModel,
  fractionOf,
  pieceLabels,
  placedFractions,
  reachedTargetInExplore,
  scaleUnits,
} from './fractionComposition'
import { useElementWidth } from './useElementWidth'
import styles from './FractionCompositionActivity.module.css'

const TARGET_HEIGHT = 56
const BAR_HEIGHT = 48
const PIECE_SHAPE_HEIGHT = 28
/** Margen para que la pieza más ancha quepa en la bandeja sin deformarse. */
const TRAY_INSET = 40

/** Componer una barra que iguale la meta. `data` debe estar ya validada. */
function FractionCompositionActivity({ data, mode, locked, onChange }: EngineProps<Composition>) {
  const { board, tray, containerRef, dndContextProps, activate } = useBoardActivity({
    activity: data,
    model: fractionCompositionModel,
    locked,
    onChange,
  })
  const [sceneRef, sceneWidth] = useElementWidth()
  const widthPerUnit = Math.max(sceneWidth - TRAY_INSET, 0) / scaleUnits(data)
  const { target } = data.validation
  const placedIds = board.zones[0]
  const total = sum(placedFractions(data, board))

  // La pieza dibuja su tamaño proporcional; el botón nunca baja del tamaño táctil.
  const renderPiece = (id: string, placed: boolean) => {
    const fraction = fractionOf(data, id)
    if (!fraction) return null
    return (
      <PieceButton
        key={id}
        id={id}
        disabled={locked}
        className={styles.piece}
        {...pieceLabels(placed, locked)}
        onActivate={(fromKeyboard) => activate(id, fromKeyboard)}
      >
        <span className={styles.pieceContent}>
          <span
            className={styles.pieceShape}
            style={{ width: toRatio(fraction) * widthPerUnit }}
            aria-hidden="true"
          >
            <FractionShape fraction={fraction} widthPerUnit={widthPerUnit} height={PIECE_SHAPE_HEIGHT} label={false} />
          </span>
          {format(fraction)}
        </span>
      </PieceButton>
    )
  }

  return (
    <DndContext {...dndContextProps}>
      <div ref={containerRef} className={base.engine} data-engine="universal" data-activity="fraction-composition">
        <div ref={sceneRef} className={styles.scene}>
          <p className={base.caption}>Meta</p>
          <TargetBar target={target} widthPerUnit={widthPerUnit} width={sceneWidth} height={TARGET_HEIGHT} />

          <p className={base.caption}>Tu barra</p>
          <DropZone zone={0} label="Tu barra" className={styles.zone} overClassName={styles.zoneOver}>
            {/* Representación proporcional: solo dibujo, sin controles. */}
            <div className={styles.bar} role="img" aria-label={describeBar(data, board)}>
              {sceneWidth > 0 && (
                <svg className={styles.guide} width="100%" height="100%" aria-hidden="true">
                  <rect x={1} y={0} width={Math.max(widthPerUnit - 2, 0)} height="100%" rx={6} className={styles.guideWhole} />
                  <line
                    x1={toRatio(target) * widthPerUnit}
                    x2={toRatio(target) * widthPerUnit}
                    y1={0}
                    y2="100%"
                    className={styles.guideTarget}
                  />
                </svg>
              )}
              <div className={styles.barRow}>
                {placedIds.map((id) => {
                  const fraction = fractionOf(data, id)
                  return (
                    fraction && (
                      <span key={id} className={styles.segment} style={{ width: toRatio(fraction) * widthPerUnit }}>
                        <FractionShape fraction={fraction} widthPerUnit={widthPerUnit} height={BAR_HEIGHT} />
                      </span>
                    )
                  )
                })}
              </div>
            </div>
            {/* Área interactiva: una pieza por cada segmento colocado. */}
            {placedIds.length > 0 ? (
              <div className={styles.placed}>{placedIds.map((id) => renderPiece(id, true))}</div>
            ) : (
              <p className={styles.hint}>Arrastra o toca una pieza</p>
            )}
          </DropZone>
        </div>

        <p className={`${base.status} ${styles.total}`} aria-live="polite">
          Llevas: <strong>{format(total)}</strong>
          {reachedTargetInExplore(data, board, mode) && <span className={styles.match}> ¡Igualaste la meta!</span>}
        </p>

        <PieceTray
          pieces={tray.flatMap((id) => renderPiece(id, false) ?? [])}
          emptyMessage="Todas las piezas están en tu barra."
        />
      </div>
    </DndContext>
  )
}

export default FractionCompositionActivity
