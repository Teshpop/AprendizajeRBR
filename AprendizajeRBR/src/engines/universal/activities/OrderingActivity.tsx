import { DndContext } from '@dnd-kit/core'
import { firstZoneWithRoom } from '@/engines/universal/board/board'
import DropZone from '@/engines/universal/interaction/DropZone'
import PieceButton from '@/engines/universal/interaction/PieceButton'
import PieceTray from '@/engines/universal/interaction/PieceTray'
import { useBoardActivity } from '@/engines/universal/interaction/useBoardActivity'
import base from '@/engines/universal/UniversalLearningEngine.module.css'
import type { EngineProps, OrderingActivity as Ordering } from '@/types'
import { buildSequence, DEFAULT_ANSWER_LABEL, orderingModel, pieceLabels, textOf } from './ordering'
import styles from './OrderingActivity.module.css'

/** Ordenar piezas en ranuras. `data` debe estar ya validada. */
function OrderingActivity({ data, mode, locked, onChange }: EngineProps<Ordering>) {
  const { board, specs, tray, containerRef, dndContextProps, activate } = useBoardActivity({
    activity: data,
    model: orderingModel,
    locked,
    onChange,
  })
  const total = board.zones.length
  const filled = board.zones.filter((zone) => zone.length > 0).length
  const freeSlot = firstZoneWithRoom(board, specs)
  const stacked = data.layout?.direction === 'stacked'

  const renderPiece = (id: string, slot: number | null) => (
    <PieceButton
      key={id}
      id={id}
      disabled={locked}
      lang={data.lang}
      {...pieceLabels({ slot, freeSlot, total, locked })}
      onActivate={(fromKeyboard) => activate(id, fromKeyboard)}
    >
      {textOf(data, id)}
    </PieceButton>
  )

  const marker = (slot: number) => (
    <span className={styles.marker} aria-hidden="true">
      {slot + 1}
    </span>
  )

  return (
    <DndContext {...dndContextProps}>
      <div ref={containerRef} className={base.engine} data-engine="universal" data-activity="ordering">
        <p className={base.caption}>{data.layout?.answerLabel ?? DEFAULT_ANSWER_LABEL}</p>
        <ol className={stacked ? styles.stacked : styles.inline}>
          {board.zones.map((zone, slot) => {
            const id = zone.at(0)
            return (
              <li key={slot} className={styles.item}>
                {stacked && marker(slot)}
                <DropZone
                  zone={slot}
                  label={`Ranura ${slot + 1} de ${total}${id === undefined ? ', vacía' : ''}`}
                  className={id === undefined ? styles.slot : `${styles.slot} ${styles.slotFilled}`}
                  overClassName={styles.slotOver}
                >
                  {id === undefined ? !stacked && marker(slot) : renderPiece(id, slot)}
                </DropZone>
              </li>
            )
          })}
        </ol>

        <div className={base.status} aria-live="polite">
          <p>
            Ranuras ocupadas:{' '}
            <strong>
              {filled} de {total}
            </strong>
          </p>
          {mode === 'explore' && (
            <p>
              Llevas: <strong lang={data.lang}>{buildSequence(data, board)}</strong>
            </p>
          )}
          {!locked && freeSlot === null && tray.length > 0 && (
            <p className={base.note}>Para cambiar una pieza, quítala o arrastra otra encima.</p>
          )}
        </div>

        <PieceTray
          pieces={tray.map((id) => renderPiece(id, null))}
          emptyMessage="Todas las piezas están en las ranuras."
        />
      </div>
    </DndContext>
  )
}

export default OrderingActivity
