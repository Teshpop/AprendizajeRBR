// Paridad del motor universal con los motores originales: las mismas acciones deben
// dejar las mismas piezas en los mismos sitios y producir el mismo `EngineState`.
// Los adaptadores de formato existen solo aquí.
//
// Diferencias deliberadas del diseño, que esta prueba no compara:
// - Cada pieza declara su id; los motores originales lo derivan de la posición.
// - Textos de anuncios, restauración del foco y detección de colisiones.
// - Las listas apiladas se recorren con ↑ y ↓ (el original solo tiene ranuras en fila).
import { describe, expect, it } from 'vitest'
import { equals, sum } from '@/engines/fractions/fractionMath'
import { checkSentence } from '@/engines/sentences/sentenceCheck'
import { nextZone as sentenceNextZone } from '@/engines/sentences/sentenceDrag'
import {
  buildSentence,
  createPieces,
  createSlots,
  firstFreeSlot,
  getTrayPieces,
  movePiece as moveSentence,
  togglePiece as toggleSentence,
  type Slots,
  type Zone,
} from '@/engines/sentences/sentenceSlots'
import fractionsLesson from '@/engines/fixtures/legacy-fractions.json'
import sentencesLesson from '@/engines/fixtures/legacy-first-conditional.json'
import type {
  EngineState,
  FractionBarsData,
  FractionCompositionActivity,
  OrderingActivity,
  SentenceBuilderData,
} from '@/types'
import { fractionCompositionModel, placedFractions } from './activities/fractionComposition'
import { buildSequence, orderingModel } from './activities/ordering'
import { createBoard, movePiece, togglePiece, trayIds, type Board, type ZoneRef } from './board/board'
import { nextZone } from './interaction/zoneNavigator'
import { validateActivity } from './schema/validateActivity'

// --- Adaptadores -------------------------------------------------------------

function toOrdering({ pieces, answer }: SentenceBuilderData): OrderingActivity {
  const unused = new Set(pieces.keys())
  return {
    schemaVersion: 1,
    type: 'ordering',
    elements: pieces.map((text, index) => ({ id: `p${index}`, kind: 'text', text })),
    validation: {
      rule: 'ordered-match',
      // Cada texto de la respuesta toma una pieza distinta con ese texto.
      answer: answer.map((text) => {
        const index = [...unused].find((candidate) => pieces[candidate] === text)
        if (index === undefined) throw new Error(`Falta una pieza para «${text}»`)
        unused.delete(index)
        return `p${index}`
      }),
    },
  }
}

function toComposition({ pieces, target }: FractionBarsData): FractionCompositionActivity {
  return {
    schemaVersion: 1,
    type: 'fraction-composition',
    elements: pieces.map((fraction, index) => ({ id: `p${index}`, kind: 'fraction', fraction })),
    validation: { rule: 'fraction-sum-equals', target },
  }
}

/** Generador con semilla: las secuencias de la prueba siempre son las mismas. */
function createRandom(seed: number) {
  let state = seed
  return <T>(items: readonly T[]): T => {
    state = (state * 48_271) % 2_147_483_647
    return items[state % items.length]
  }
}

// --- Ordenamiento frente a sentence-builder -----------------------------------

const sentenceCases: [string, SentenceBuilderData][] = [
  ['exploración de First conditional', sentencesLesson.explore.data],
  ...sentencesLesson.challenges.map(
    (challenge): [string, SentenceBuilderData] => [`reto ${challenge.id} de First conditional`, challenge.data],
  ),
  ['textos repetidos', { pieces: ['very', 'very', 'good', 'we', 'good'], answer: ['very', 'very', 'good'] }],
  ['una sola ranura', { pieces: ['yes', 'no'], answer: ['yes'] }],
]

describe.each(sentenceCases)('paridad de ordenamiento: %s', (_, data) => {
  const activity = toOrdering(data)
  const pieces = createPieces(data.pieces)
  const specs = orderingModel.zones(activity)
  const ids = pieces.map((piece) => piece.id)

  const asSlots = (board: Board): Slots => board.zones.map((zone) => zone[0] ?? null)

  function expectSameState(slots: Slots, board: Board) {
    expect(asSlots(board)).toEqual(slots)
    expect(trayIds(ids, board)).toEqual(getTrayPieces(pieces, slots).map((piece) => piece.id))
    expect(orderingModel.evaluate(activity, board)).toEqual(checkSentence(pieces, data.answer, slots))
    expect(buildSequence(activity, board)).toBe(buildSentence(pieces, slots))
  }

  it('el adaptador produce una configuración válida', () => {
    expect(validateActivity(activity, { requireSolution: true }).ok).toBe(true)
  })

  it('coinciden en secuencias de clics y arrastres, incluidas las acciones sin efecto', () => {
    // Incluye a propósito una pieza y una ranura que no existen.
    const targets: Zone[] = ['tray', ...specs.map((_, slot) => slot), specs.length]
    for (let seed = 1; seed <= 25; seed++) {
      const random = createRandom(seed)
      let slots = createSlots(data.answer.length)
      let board = createBoard(specs)
      for (let step = 0; step < 120; step++) {
        const id = random([...ids, 'p99'])
        const byClick = random([true, false])
        const target = random(targets)
        const nextSlots = byClick ? toggleSentence(slots, pieces, id) : moveSentence(slots, pieces, id, target)
        const move = byClick ? togglePiece(board, specs, ids, id) : movePiece(board, specs, ids, id, target)
        // El motor original solo avisa si cambia la referencia.
        expect(move.kind === 'none').toBe(nextSlots === slots)
        slots = nextSlots
        board = move.board
        expectSameState(slots, board)
      }
    }
  })

  it('coinciden en la navegación por teclado entre zonas', () => {
    const states: Slots[] = [createSlots(data.answer.length), toggleSentence(createSlots(data.answer.length), pieces, 'p0')]
    for (const slots of states) {
      for (const code of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyA']) {
        for (const current of ['tray', ...slots.keys()] as Zone[]) {
          expect(nextZone(current, code, slots.length, firstFreeSlot(slots))).toBe(
            sentenceNextZone(current, code, slots),
          )
        }
      }
    }
  })
})

describe('paridad de ordenamiento: casos con nombre', () => {
  const data: SentenceBuilderData = {
    pieces: ['we', 'can', 'we', 'go'],
    answer: ['we', 'can', 'go'],
  }
  const activity = toOrdering(data)
  const pieces = createPieces(data.pieces)
  const specs = orderingModel.zones(activity)
  const ids = pieces.map((piece) => piece.id)

  /** Aplica los mismos movimientos en ambos motores y devuelve los dos resultados. */
  function run(moves: [string, Zone][]) {
    let slots = createSlots(3)
    let board = createBoard(specs)
    let kind = 'none'
    for (const [id, target] of moves) {
      slots = moveSentence(slots, pieces, id, target)
      const move = movePiece(board, specs, ids, id, target as ZoneRef)
      board = move.board
      kind = move.kind
    }
    return {
      kind,
      original: { slots, state: checkSentence(pieces, data.answer, slots) },
      universal: { slots: board.zones.map((zone) => zone[0] ?? null), state: orderingModel.evaluate(activity, board) },
    }
  }

  const solved: [string, Zone][] = [
    ['p0', 0],
    ['p1', 1],
    ['p3', 2],
  ]

  it.each<[string, [string, Zone][], string, EngineState]>([
    ['colocación', [['p0', 0]], 'placed', { ready: false, correct: false }],
    [
      'devolución',
      [
        ['p0', 0],
        ['p0', 'tray'],
      ],
      'returned',
      { ready: false, correct: false },
    ],
    ['respuesta correcta', solved, 'placed', { ready: true, correct: true }],
    ['intercambio', [...solved, ['p0', 1]], 'swapped', { ready: true, correct: false }],
    ['sustitución', [...solved, ['p2', 0]], 'displaced', { ready: true, correct: true }],
    ['sin efecto', [...solved, ['p0', 0]], 'none', { ready: true, correct: true }],
    [
      'texto repetido intercambiable',
      [
        ['p2', 0],
        ['p1', 1],
        ['p3', 2],
      ],
      'placed',
      { ready: true, correct: true },
    ],
    [
      'respuesta incorrecta',
      [
        ['p1', 0],
        ['p0', 1],
        ['p3', 2],
      ],
      'placed',
      { ready: true, correct: false },
    ],
  ])('%s', (_, moves, kind, state) => {
    const result = run(moves)
    expect(result.universal).toEqual(result.original)
    expect(result.universal.state).toEqual(state)
    expect(result.kind).toBe(kind)
  })
})

// --- Composición frente a fraction-bars ---------------------------------------

// Réplica de `FractionBarsEngine.tsx` (`place`, `unplace` y `update`): esa lógica
// vive dentro del componente y no se puede importar sin modificarlo.
const originalFractions = {
  place: (placed: string[], id: string) => (placed.includes(id) ? placed : [...placed, id]),
  unplace: (placed: string[], id: string) =>
    placed.includes(id) ? placed.filter((placedId) => placedId !== id) : placed,
  evaluate(data: FractionBarsData, placed: string[]): EngineState {
    const total = sum(placed.flatMap((id) => data.pieces[Number(id.slice(1))] ?? []))
    return { ready: placed.length > 0, correct: equals(total, data.target) }
  },
}

const fractionCases: [string, FractionBarsData][] = [
  ['exploración de Fracciones equivalentes', fractionsLesson.explore.data],
  ...fractionsLesson.challenges.map(
    (challenge): [string, FractionBarsData] => [`reto ${challenge.id} de Fracciones equivalentes`, challenge.data],
  ),
  [
    'denominadores sin color propio',
    { target: { num: 1, den: 1 }, pieces: [5, 5, 5, 5, 5, 7].map((den) => ({ num: 1, den })) },
  ],
]

describe.each(fractionCases)('paridad de composición: %s', (_, data) => {
  const activity = toComposition(data)
  const specs = fractionCompositionModel.zones(activity)
  const ids = activity.elements.map((element) => element.id)

  it('el adaptador produce una configuración válida y con solución', () => {
    expect(validateActivity(activity, { requireSolution: true }).ok).toBe(true)
  })

  it('evalúan igual todas las combinaciones de piezas', () => {
    let solutions = 0
    for (let mask = 0; mask < 2 ** ids.length; mask++) {
      const placed = ids.filter((_, index) => (mask & (1 << index)) !== 0)
      const state = fractionCompositionModel.evaluate(activity, { zones: [placed] })
      expect(state).toEqual(originalFractions.evaluate(data, placed))
      if (state.correct) solutions++
    }
    expect(solutions).toBeGreaterThan(0)
  })

  it('coinciden en secuencias de colocar y devolver, incluidas las acciones sin efecto', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const random = createRandom(seed)
      let placed: string[] = []
      let board = createBoard(specs)
      for (let step = 0; step < 120; step++) {
        const id = random(ids)
        const action = random(['click', 'to-bar', 'to-tray'] as const)
        const toBar = action === 'to-bar' || (action === 'click' && !placed.includes(id))
        const next = toBar ? originalFractions.place(placed, id) : originalFractions.unplace(placed, id)
        const move =
          action === 'click'
            ? togglePiece(board, specs, ids, id)
            : movePiece(board, specs, ids, id, action === 'to-bar' ? 0 : 'tray')
        expect(move.kind === 'none').toBe(next === placed)
        placed = next
        board = move.board
        // Mismo orden de colocación, misma bandeja y mismo resultado.
        expect(board.zones[0]).toEqual(placed)
        expect(trayIds(ids, board)).toEqual(ids.filter((pieceId) => !placed.includes(pieceId)))
        expect(placedFractions(activity, board)).toHaveLength(placed.length)
        if (move.kind !== 'none') {
          expect(fractionCompositionModel.evaluate(activity, board)).toEqual(originalFractions.evaluate(data, placed))
        }
      }
    }
  })
})
