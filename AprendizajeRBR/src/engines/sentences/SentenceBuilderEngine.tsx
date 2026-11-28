import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import type { EngineProps, SentenceBuilderData } from '@/types'
import DropArea from './DropArea'
import { checkSentence } from './sentenceCheck'
import { createZoneNavigator, keyboardCodes, screenReaderInstructions } from './sentenceDrag'
import SentencePiece from './SentencePiece'
import {
  buildSentence,
  createPieces,
  createSlots,
  firstFreeSlot,
  getTrayPieces,
  movePiece,
  parseZone,
  togglePiece,
  zoneId,
  zoneOf,
  type Piece,
  type Slots,
} from './sentenceSlots'
import styles from './SentenceBuilderEngine.module.css'

interface PendingFocus {
  id: string
  preventScroll: boolean
}

function SentenceBuilderEngine({ data, mode, locked, onChange }: EngineProps<SentenceBuilderData>) {
  const pieces = useMemo(() => createPieces(data.pieces), [data.pieces])
  const [slots, setSlots] = useState(() => createSlots(data.answer.length))
  const [zoneNavigator] = useState(createZoneNavigator)
  const engineRef = useRef<HTMLDivElement>(null)
  // Pieza que debe recuperar el foco cuando se vuelva a montar en su nueva zona.
  const pendingFocusRef = useRef<PendingFocus | null>(null)
  // Evita que el clic que sigue a un arrastre mueva la pieza otra vez.
  const justDraggedRef = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { keyboardCodes, coordinateGetter: zoneNavigator.coordinateGetter }),
  )

  useLayoutEffect(() => {
    const pending = pendingFocusRef.current
    if (!pending) return
    pendingFocusRef.current = null
    const button = engineRef.current?.querySelector<HTMLElement>(`[data-piece="${pending.id}"]`)
    button?.focus({ preventScroll: pending.preventScroll })
  }, [slots])

  const tray = getTrayPieces(pieces, slots)
  const freeSlot = firstFreeSlot(slots)
  const placedCount = slots.filter((id) => id !== null).length
  const findPiece = (id: UniqueIdentifier | null) => pieces.find((piece) => piece.id === id)

  /** Único punto que cambia el estado y avisa al componente padre. */
  function update(next: Slots, focus: PendingFocus | null) {
    if (locked || next === slots) return
    pendingFocusRef.current = focus
    setSlots(next)
    onChange(checkSentence(pieces, data.answer, next))
  }

  function ignoreNextClick() {
    justDraggedRef.current = true
    window.setTimeout(() => {
      justDraggedRef.current = false
    }, 0)
  }

  function handleDragEnd({ active, over, activatorEvent }: DragEndEvent) {
    ignoreNextClick()
    const target = over ? parseZone(over.id, slots.length) : null
    if (target === null) return
    const id = String(active.id)
    const focus = activatorEvent instanceof KeyboardEvent ? { id, preventScroll: false } : null
    update(movePiece(slots, pieces, id, target), focus)
  }

  function handleClick(id: string, fromKeyboard: boolean) {
    if (justDraggedRef.current) return
    // Con ratón o toque el foco también sigue a la pieza, pero sin desplazar la página.
    update(togglePiece(slots, pieces, id), { id, preventScroll: !fromKeyboard })
  }

  const describe = (id: UniqueIdentifier) => {
    const piece = findPiece(id)
    return piece ? `«${piece.text}»` : 'la pieza'
  }

  const describeZone = (id: UniqueIdentifier) => {
    const zone = parseZone(id, slots.length)
    if (zone === 'tray' || zone === null) return 'la bandeja'
    const occupant = findPiece(slots[zone])
    return `la ranura ${zone + 1} de ${slots.length}, ${occupant ? `ocupada por «${occupant.text}»` : 'vacía'}`
  }

  const describeDrop = (activeId: UniqueIdentifier, overId: UniqueIdentifier) => {
    const target = parseZone(overId, slots.length)
    const from = zoneOf(slots, String(activeId))
    const piece = describe(activeId)
    if (target === null || target === from) return `Dejaste ${piece} donde estaba.`
    if (target === 'tray') return `Devolviste ${piece} a la bandeja.`
    const occupant = findPiece(slots[target])
    if (!occupant) return `Colocaste ${piece} en la ranura ${target + 1}.`
    return from === 'tray'
      ? `Colocaste ${piece} en la ranura ${target + 1}. «${occupant.text}» volvió a la bandeja.`
      : `Intercambiaste ${piece} y «${occupant.text}».`
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Tomaste ${describe(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${describe(active.id)} está sobre ${describeZone(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? describeDrop(active.id, over.id) : `Soltaste ${describe(active.id)} fuera de las zonas.`,
    onDragCancel: ({ active }) => `Cancelaste el movimiento de ${describe(active.id)}.`,
  }

  const renderPiece = (piece: Piece, slotIndex: number | null) => {
    let labelBefore = 'Pieza'
    let labelAfter: string
    if (slotIndex === null) {
      if (locked) labelAfter = 'en la bandeja, bloqueada'
      else if (freeSlot === null) {
        labelAfter = 'en la bandeja, sin ranuras libres: arrástrala sobre una ranura para sustituir'
      } else {
        labelBefore = 'Colocar'
        labelAfter = `en la ranura ${freeSlot + 1} de ${slots.length}`
      }
    } else {
      if (!locked) labelBefore = 'Quitar'
      labelAfter = `${locked ? 'en' : 'de'} la ranura ${slotIndex + 1} de ${slots.length}${locked ? ', bloqueada' : ''}`
    }

    return (
      <SentencePiece
        key={piece.id}
        piece={piece}
        disabled={locked}
        labelBefore={labelBefore}
        labelAfter={labelAfter}
        onActivate={(fromKeyboard) => handleClick(piece.id, fromKeyboard)}
      />
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={zoneNavigator.collisionDetection}
      accessibility={{ announcements, screenReaderInstructions }}
      onDragStart={({ active }) => zoneNavigator.start(String(active.id), slots)}
      onDragEnd={handleDragEnd}
      onDragCancel={ignoreNextClick}
    >
      <div ref={engineRef} className={styles.engine} data-engine="sentence-builder">
        <p className={styles.caption}>Tu oración</p>
        <ol className={styles.slots}>
          {slots.map((id, index) => {
            const piece = findPiece(id)
            return (
              <li key={index} className={styles.slotItem}>
                <DropArea
                  id={zoneId(index)}
                  label={`Ranura ${index + 1} de ${slots.length}${piece ? '' : ', vacía'}`}
                  className={piece ? `${styles.slot} ${styles.slotFilled}` : styles.slot}
                  overClassName={styles.slotOver}
                >
                  {piece ? (
                    renderPiece(piece, index)
                  ) : (
                    <span className={styles.slotNumber} aria-hidden="true">
                      {index + 1}
                    </span>
                  )}
                </DropArea>
              </li>
            )
          })}
        </ol>

        <div className={styles.status} aria-live="polite">
          <p>
            Ranuras ocupadas:{' '}
            <strong>
              {placedCount} de {slots.length}
            </strong>
          </p>
          {mode === 'explore' && (
            <p>
              Llevas: <strong lang="en">{buildSentence(pieces, slots)}</strong>
            </p>
          )}
          {!locked && freeSlot === null && tray.length > 0 && (
            <p className={styles.note}>Para cambiar una pieza, quítala o arrastra otra encima.</p>
          )}
        </div>

        <p className={styles.caption}>Piezas</p>
        <DropArea
          id={zoneId('tray')}
          label="Bandeja de piezas"
          className={styles.tray}
          overClassName={styles.trayOver}
        >
          {tray.length > 0 ? (
            tray.map((piece) => renderPiece(piece, null))
          ) : (
            <p className={styles.trayEmpty}>Todas las piezas están en las ranuras.</p>
          )}
        </DropArea>
      </div>
    </DndContext>
  )
}

export default SentenceBuilderEngine
