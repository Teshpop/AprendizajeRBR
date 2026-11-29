// Estado e interacción comunes a todas las actividades del motor universal.
// El único estado es el tablero. Solo cambia desde un manejador de eventos, y ahí
// mismo se avisa con `onChange`: nunca al montar ni dentro de un actualizador de
// estado, que StrictMode ejecuta dos veces.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DndContextProps,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { createBoard, locate, movePiece, togglePiece, trayIds, type Move } from '@/engines/universal/board/board'
import type { EngineProps, UniversalActivity } from '@/types'
import type { ActivityModel } from './activityModel'
import {
  cancelMessage,
  moveMessage,
  outsideMessage,
  overMessage,
  startMessage,
  type AnnouncementContext,
} from './announcements'
import { createClickGuard } from './clickGuard'
import { createZoneNavigator, keyboardCodes, parseZoneId } from './zoneNavigator'

interface Options<TActivity extends UniversalActivity> {
  activity: TActivity
  model: ActivityModel<TActivity>
  locked: boolean
  onChange: EngineProps<TActivity>['onChange']
}

interface PendingFocus {
  id: string
  preventScroll: boolean
}

/**
 * El estado pertenece a una actividad: quien cambie de actividad debe montar de
 * nuevo el componente (el shell lo hace cambiando la `key`).
 */
export function useBoardActivity<TActivity extends UniversalActivity>({
  activity,
  model,
  locked,
  onChange,
}: Options<TActivity>) {
  const pieceIds = useMemo(() => activity.elements.map((element) => element.id), [activity])
  const specs = useMemo(() => model.zones(activity), [model, activity])
  const [board, setBoard] = useState(() => createBoard(specs))
  // Se actualiza al instante: dos eventos antes de renderizar parten del tablero real.
  const boardRef = useRef(board)
  /** El componente la asigna a su raíz; ahí se busca la pieza que recupera el foco. */
  const containerRef = useRef<HTMLDivElement>(null)
  const pendingFocusRef = useRef<PendingFocus | null>(null)
  /** Texto del último soltado: dnd-kit lo anuncia justo después de `onDragEnd`. */
  const dropMessageRef = useRef<string | undefined>(undefined)
  /** Al empezar a arrastrar, la pieza está «sobre» su propio lugar. */
  const atStartRef = useRef(false)
  const [navigator] = useState(createZoneNavigator)
  const [clickGuard] = useState(() => createClickGuard(window, (task) => window.setTimeout(task, 0)))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { keyboardCodes, coordinateGetter: navigator.coordinateGetter }),
  )

  // La pieza movida se vuelve a montar en otra zona: se le devuelve el foco.
  useLayoutEffect(() => {
    const pending = pendingFocusRef.current
    if (!pending) return
    pendingFocusRef.current = null
    const piece = containerRef.current?.querySelector<HTMLElement>(`[data-piece="${pending.id}"]`)
    piece?.focus({ preventScroll: pending.preventScroll })
  }, [board])

  useEffect(() => clickGuard.dispose, [clickGuard])

  const context: AnnouncementContext = {
    specs,
    describePiece: (id) => model.describePiece(activity, id),
    zoneName: (zone) => model.zoneName(activity, zone),
  }

  /** Único punto que cambia el tablero y avisa al componente padre. */
  function apply(move: Move, id: string, fromKeyboard: boolean) {
    if (locked || move.kind === 'none') return
    // Se evalúa antes de mover: si fallara, el tablero no cambia y no diverge de
    // lo que el padre cree (un error boundary no captura errores de eventos).
    const state = model.evaluate(activity, move.board)
    boardRef.current = move.board
    // Con ratón o toque el foco también sigue a la pieza, pero sin desplazar la página.
    pendingFocusRef.current = { id, preventScroll: !fromKeyboard }
    setBoard(move.board)
    onChange(state)
  }

  /** Clic, toque o Enter sobre una pieza. */
  function activate(id: string, fromKeyboard: boolean) {
    if (clickGuard.shouldIgnore(fromKeyboard)) return
    apply(togglePiece(boardRef.current, specs, pieceIds, id), id, fromKeyboard)
  }

  function handleDragStart({ active }: DragStartEvent) {
    dropMessageRef.current = undefined
    atStartRef.current = true
    navigator.start(String(active.id), boardRef.current, specs, model.orientation(activity))
  }

  function handleDragEnd({ active, over, activatorEvent }: DragEndEvent) {
    clickGuard.afterDrop()
    const id = String(active.id)
    const target = over ? parseZoneId(over.id, specs.length) : null
    if (target === null) {
      dropMessageRef.current = outsideMessage(context, id)
      return
    }
    const move = movePiece(boardRef.current, specs, pieceIds, id, target)
    dropMessageRef.current = moveMessage(context, id, move)
    apply(move, id, activatorEvent instanceof KeyboardEvent)
  }

  /** Cancelar no toca el tablero. */
  function handleDragCancel({ activatorEvent }: DragCancelEvent) {
    if (activatorEvent instanceof KeyboardEvent) clickGuard.afterDrop()
    else clickGuard.afterPointerCancel()
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => startMessage(context, String(active.id)),
    onDragOver: ({ active, over }) => {
      const zone = over ? parseZoneId(over.id, specs.length) : null
      if (zone === null) return undefined
      const id = String(active.id)
      const first = atStartRef.current
      atStartRef.current = false
      // El primer aviso sobre el punto de partida taparía «Tomaste…».
      if (first && zone === locate(boardRef.current, id)) return undefined
      return overMessage(context, boardRef.current, id, zone)
    },
    onDragEnd: () => dropMessageRef.current,
    onDragCancel: ({ active }) => cancelMessage(context, String(active.id)),
  }

  const dndContextProps: DndContextProps = {
    sensors,
    collisionDetection: navigator.collisionDetection,
    accessibility: { announcements, screenReaderInstructions: { draggable: model.instructions(activity) } },
    onDragStart: handleDragStart,
    onDragEnd: handleDragEnd,
    onDragCancel: handleDragCancel,
  }

  return {
    board,
    specs,
    tray: trayIds(pieceIds, board),
    containerRef,
    dndContextProps,
    activate,
  }
}
