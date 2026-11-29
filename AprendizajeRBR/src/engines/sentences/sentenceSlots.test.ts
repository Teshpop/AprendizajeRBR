import { describe, expect, it } from 'vitest'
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
  type Slots,
  type Zone,
} from './sentenceSlots'

// p0 y p2 tienen el mismo texto.
const pieces = createPieces(['we', 'can', 'we', 'go'])
const move = (slots: Slots, id: string, target: Zone) => movePiece(slots, pieces, id, target)
const trayIds = (slots: Slots) => getTrayPieces(pieces, slots).map((piece) => piece.id)

describe('estado inicial', () => {
  it('tiene las ranuras vacías y todas las piezas en la bandeja', () => {
    const slots = createSlots(3)
    expect(slots).toEqual([null, null, null])
    expect(trayIds(slots)).toEqual(['p0', 'p1', 'p2', 'p3'])
  })

  it('identifica cada pieza por su posición, aunque repita texto', () => {
    expect(pieces.map((piece) => piece.id)).toEqual(['p0', 'p1', 'p2', 'p3'])
    expect(trayIds(['p0', null])).toEqual(['p1', 'p2', 'p3'])
  })
})

describe('movePiece', () => {
  it('coloca una pieza de la bandeja en una ranura libre', () => {
    expect(move([null, null], 'p1', 1)).toEqual([null, 'p1'])
  })

  it('sustituye a la ocupante, que vuelve a la bandeja', () => {
    const next = move(['p0', null], 'p1', 0)
    expect(next).toEqual(['p1', null])
    expect(trayIds(next)).toContain('p0')
  })

  it('intercambia dos ranuras ocupadas', () => {
    expect(move(['p0', 'p1', null], 'p0', 1)).toEqual(['p1', 'p0', null])
  })

  it('mueve entre ranuras y deja libre el origen', () => {
    expect(move(['p0', null], 'p0', 1)).toEqual([null, 'p0'])
  })

  it('devuelve una pieza a la bandeja', () => {
    expect(move(['p0', 'p1'], 'p0', 'tray')).toEqual([null, 'p1'])
  })

  it('no modifica el arreglo recibido', () => {
    const slots: Slots = Object.freeze(['p0', 'p1'])
    expect(move(slots, 'p0', 1)).toEqual(['p1', 'p0'])
    expect(slots).toEqual(['p0', 'p1'])
  })

  it.each<[string, string, Zone]>([
    ['sobre su propia ranura', 'p0', 0],
    ['de la bandeja a la bandeja', 'p1', 'tray'],
    ['id inexistente', 'p99', 1],
    ['índice negativo', 'p1', -1],
    ['índice fuera de rango', 'p1', 2],
    ['índice no entero', 'p1', 0.5],
    ['índice NaN', 'p1', Number.NaN],
    ['pieza colocada hacia un índice inválido', 'p0', 5],
  ])('devuelve el mismo arreglo: %s', (_, id, target) => {
    const slots: Slots = ['p0', null]
    expect(move(slots, id, target)).toBe(slots)
  })

  it('nunca duplica ni pierde piezas, en cualquier secuencia', () => {
    const targets: Zone[] = [0, 1, 2, 'tray']
    let states: Slots[] = [createSlots(3)]
    for (let depth = 0; depth < 3; depth++) {
      states = states.flatMap((slots) =>
        pieces.flatMap((piece) => targets.map((target) => move(slots, piece.id, target))),
      )
      for (const slots of states) {
        const placed = slots.filter((id) => id !== null)
        expect(slots).toHaveLength(3)
        expect([...placed, ...trayIds(slots)].sort()).toEqual(['p0', 'p1', 'p2', 'p3'])
      }
    }
  })
})

describe('togglePiece', () => {
  it('coloca en la primera ranura libre', () => {
    expect(togglePiece(['p0', null, null], pieces, 'p3')).toEqual(['p0', 'p3', null])
    expect(togglePiece([null, 'p0'], pieces, 'p2')).toEqual(['p2', 'p0'])
  })

  it('devuelve a la bandeja una pieza colocada', () => {
    expect(togglePiece(['p0', 'p1'], pieces, 'p1')).toEqual(['p0', null])
  })

  it('no sustituye nada si no quedan ranuras libres', () => {
    const slots: Slots = ['p0', 'p1']
    expect(togglePiece(slots, pieces, 'p2')).toBe(slots)
  })

  it('ignora ids inexistentes', () => {
    const slots = createSlots(2)
    expect(togglePiece(slots, pieces, 'p99')).toBe(slots)
  })
})

describe('zonas y oración', () => {
  it('convierte zonas en ids de dnd-kit y viceversa', () => {
    for (const zone of [0, 11, 'tray'] as const) expect(parseZone(zoneId(zone), 12)).toBe(zone)
  })

  it('rechaza ids que no son zonas', () => {
    for (const id of ['slot-2', 'slot--1', 'slot-01', 'slot-', 'p0', 7]) expect(parseZone(id, 2)).toBeNull()
  })

  it('encuentra la primera ranura libre', () => {
    expect(firstFreeSlot(['p0', null, null])).toBe(1)
    expect(firstFreeSlot(['p0'])).toBeNull()
  })

  it('forma la oración y marca los huecos', () => {
    expect(buildSentence(pieces, ['p0', null, 'p3'])).toBe('we … go')
  })
})
