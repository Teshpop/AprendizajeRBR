import { describe, expect, it } from 'vitest'
import {
  createBoard,
  firstZoneWithRoom,
  locate,
  movePiece,
  togglePiece,
  trayIds,
  type Board,
  type ZoneRef,
  type ZoneSpec,
} from './board'

const ids = ['a', 'b', 'c', 'd']
const slots: ZoneSpec[] = [{ capacity: 1 }, { capacity: 1 }, { capacity: 1 }]
const unlimited: ZoneSpec[] = [{ capacity: null }]

const boardOf = (...zones: string[][]): Board => ({ zones })

/** Congela el tablero: cualquier mutación del estado anterior lanza un error. */
function freeze(board: Board): Board {
  board.zones.forEach((zone) => Object.freeze(zone))
  Object.freeze(board.zones)
  return Object.freeze(board)
}

describe('createBoard', () => {
  it('crea tantas zonas vacías como especificaciones', () => {
    expect(createBoard(slots).zones).toEqual([[], [], []])
    expect(createBoard(unlimited).zones).toEqual([[]])
    expect(trayIds(ids, createBoard(slots))).toEqual(ids)
  })
})

describe('locate y trayIds', () => {
  const board = boardOf(['b'], [], ['d'])

  it('ubican cada pieza', () => {
    expect(locate(board, 'b')).toBe(0)
    expect(locate(board, 'd')).toBe(2)
    expect(locate(board, 'a')).toBe('tray')
  })

  it('la bandeja se deriva y conserva el orden original', () => {
    expect(trayIds(ids, board)).toEqual(['a', 'c'])
  })

  it('encuentran la primera zona con hueco', () => {
    expect(firstZoneWithRoom(board, slots)).toBe(1)
    expect(firstZoneWithRoom(boardOf(['a'], ['b'], ['c']), slots)).toBeNull()
    expect(firstZoneWithRoom(boardOf(['a', 'b', 'c']), unlimited)).toBe(0)
  })
})

describe('movePiece en zonas de capacidad uno', () => {
  it('coloca desde la bandeja en una zona vacía', () => {
    const move = movePiece(freeze(createBoard(slots)), slots, ids, 'a', 1)
    expect(move).toEqual({ board: boardOf([], ['a'], []), kind: 'placed' })
  })

  it('devuelve a la bandeja', () => {
    const move = movePiece(freeze(boardOf(['a'], ['b'], [])), slots, ids, 'a', 'tray')
    expect(move).toEqual({ board: boardOf([], ['b'], []), kind: 'returned' })
  })

  it('mueve entre zonas hacia un hueco', () => {
    const move = movePiece(freeze(boardOf(['a'], [], [])), slots, ids, 'a', 2)
    expect(move).toEqual({ board: boardOf([], [], ['a']), kind: 'moved' })
  })

  it('intercambia dos piezas colocadas', () => {
    const move = movePiece(freeze(boardOf(['a'], ['b'], [])), slots, ids, 'a', 1)
    expect(move).toEqual({ board: boardOf(['b'], ['a'], []), kind: 'swapped', other: 'b' })
  })

  it('desplaza a la ocupante cuando la pieza llega de la bandeja', () => {
    const move = movePiece(freeze(boardOf(['a'], [], [])), slots, ids, 'c', 0)
    expect(move).toEqual({ board: boardOf(['c'], [], []), kind: 'displaced', other: 'a' })
    expect(locate(move.board, 'a')).toBe('tray')
  })
})

describe('movePiece en zonas de capacidad ilimitada y mixtas', () => {
  it('acumula en el orden de colocación', () => {
    const first = movePiece(createBoard(unlimited), unlimited, ids, 'c', 0)
    const second = movePiece(first.board, unlimited, ids, 'a', 0)
    expect(second).toEqual({ board: boardOf(['c', 'a']), kind: 'placed' })
  })

  it('quita una pieza sin alterar el orden del resto', () => {
    const move = movePiece(boardOf(['c', 'a', 'b']), unlimited, ids, 'a', 'tray')
    expect(move.board).toEqual(boardOf(['c', 'b']))
  })

  it('intercambia conservando la posición en la zona de origen', () => {
    const specs: ZoneSpec[] = [{ capacity: null }, { capacity: 1 }]
    const move = movePiece(freeze(boardOf(['a', 'b', 'c'], ['d'])), specs, ids, 'b', 1)
    expect(move).toEqual({ board: boardOf(['a', 'd', 'c'], ['b']), kind: 'swapped', other: 'd' })
  })

  it('una zona llena de capacidad mayor que uno no admite más piezas', () => {
    const specs: ZoneSpec[] = [{ capacity: 2 }]
    const board = boardOf(['a', 'b'])
    const move = movePiece(board, specs, ids, 'c', 0)
    expect(move.kind).toBe('none')
    expect(move.board).toBe(board)
  })
})

describe('operaciones sin efecto', () => {
  const board = boardOf(['a'], [], [])

  it.each<[string, string, ZoneRef]>([
    ['id desconocido', 'z', 1],
    ['misma zona', 'a', 0],
    ['de la bandeja a la bandeja', 'b', 'tray'],
    ['zona fuera de rango', 'b', 3],
    ['zona negativa', 'b', -1],
    ['zona no entera', 'b', 1.5],
    ['zona que no es un número', 'b', Number.NaN],
  ])('%s', (_, id, to) => {
    const move = movePiece(board, slots, ids, id, to)
    expect(move.kind).toBe('none')
    expect(move.board).toBe(board)
  })

  it('no mueve a una zona sin especificación', () => {
    const move = movePiece(board, [{ capacity: 1 }], ids, 'b', 2)
    expect(move.board).toBe(board)
  })
})

describe('togglePiece', () => {
  it('lleva una pieza de la bandeja a la primera zona con hueco', () => {
    const move = togglePiece(boardOf(['a'], [], []), slots, ids, 'b')
    expect(move).toEqual({ board: boardOf(['a'], ['b'], []), kind: 'placed' })
  })

  it('devuelve una pieza colocada', () => {
    expect(togglePiece(boardOf(['a'], [], []), slots, ids, 'a').kind).toBe('returned')
  })

  it('no hace nada sin huecos ni con un id desconocido', () => {
    const full = boardOf(['a'], ['b'], ['c'])
    expect(togglePiece(full, slots, ids, 'd')).toEqual({ board: full, kind: 'none' })
    expect(togglePiece(full, slots, ids, 'd').board).toBe(full)
    expect(togglePiece(full, slots, ids, 'z').board).toBe(full)
  })
})

/** Generador pseudoaleatorio con semilla (mulberry32): las secuencias se repiten. */
function createRandom(seed: number) {
  let state = seed
  return (limit: number) => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return (((value ^ (value >>> 14)) >>> 0) % limit)
  }
}

function expectInvariants(board: Board, specs: readonly ZoneSpec[]) {
  const placed = board.zones.flat()
  expect(board.zones).toHaveLength(specs.length)
  expect(new Set(placed).size).toBe(placed.length)
  expect([...placed, ...trayIds(ids, board)].sort()).toEqual(ids)
  board.zones.forEach((zone, index) => {
    expect(zone.length).toBeLessThanOrEqual(specs[index].capacity ?? ids.length)
  })
}

describe('secuencias deterministas de movimientos', () => {
  const layouts: [string, ZoneSpec[]][] = [
    ['ranuras', slots],
    ['zona ilimitada', unlimited],
    ['mixta', [{ capacity: null }, { capacity: 1 }, { capacity: 2 }]],
  ]

  it.each(layouts)('conservan las invariantes: %s', (_, specs) => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 20; seed++) {
      const random = createRandom(seed)
      let board = createBoard(specs)
      for (let step = 0; step < 200; step++) {
        // Incluye a propósito un id y destinos inexistentes.
        const id = [...ids, 'z'][random(ids.length + 1)]
        const destinations: ZoneRef[] = ['tray', ...specs.map((_, index) => index), specs.length, -1]
        const previous = freeze(board)
        const move =
          random(2) === 0
            ? togglePiece(previous, specs, ids, id)
            : movePiece(previous, specs, ids, id, destinations[random(destinations.length)])
        expectInvariants(move.board, specs)
        expect(move.board === previous).toBe(move.kind === 'none')
        if (move.kind !== 'none') expect(move.board).not.toEqual(previous)
        seen.add(move.kind)
        board = move.board
      }
    }
    // Las secuencias ejercitan de verdad los movimientos posibles.
    expect(seen).toContain('none')
    expect(seen).toContain('placed')
    expect(seen).toContain('returned')
    if (specs.some((spec) => spec.capacity === 1)) {
      expect(seen).toContain('swapped')
      expect(seen).toContain('displaced')
    }
  })
})
