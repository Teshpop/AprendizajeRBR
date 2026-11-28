import { describe, expect, it } from 'vitest'
import { createBoard, type Board } from '@/engines/universal/board/board'
import type { OrderingActivity } from '@/types'
import { buildSequence, orderingModel, pieceLabels, textOf } from './ordering'

const activity = (
  texts: Record<string, string>,
  answer: string[],
  layout?: OrderingActivity['layout'],
): OrderingActivity => ({
  schemaVersion: 1,
  type: 'ordering',
  elements: Object.entries(texts).map(([id, text]) => ({ id, kind: 'text', text })),
  layout,
  validation: { rule: 'ordered-match', answer },
})

const cycle = activity(
  { evaporacion: 'Evaporación', condensacion: 'Condensación', lluvia: 'Precipitación', otra: 'Fotosíntesis' },
  ['evaporacion', 'condensacion', 'lluvia'],
)

const board = (...zones: (string | null)[]): Board => ({ zones: zones.map((id) => (id === null ? [] : [id])) })

const incomplete = { ready: false, correct: false }
const wrong = { ready: true, correct: false }
const right = { ready: true, correct: true }

describe('zonas', () => {
  it('crea una ranura de capacidad uno por cada posición de la respuesta', () => {
    expect(orderingModel.zones(cycle)).toEqual([{ capacity: 1 }, { capacity: 1 }, { capacity: 1 }])
  })
})

describe('evaluate', () => {
  const evaluate = (state: Board) => orderingModel.evaluate(cycle, state)

  it('sin piezas o con huecos no está lista, aunque lo colocado coincida', () => {
    expect(evaluate(createBoard(orderingModel.zones(cycle)))).toEqual(incomplete)
    expect(evaluate(board('evaporacion', 'condensacion', null))).toEqual(incomplete)
    expect(evaluate(board(null, 'condensacion', 'lluvia'))).toEqual(incomplete)
  })

  it('acepta el orden correcto', () => {
    expect(evaluate(board('evaporacion', 'condensacion', 'lluvia'))).toEqual(right)
  })

  it.each<[string, Board]>([
    ['orden cambiado', board('condensacion', 'evaporacion', 'lluvia')],
    ['pieza distractora', board('evaporacion', 'condensacion', 'otra')],
  ])('marca incorrecta una respuesta completa: %s', (_, state) => {
    expect(evaluate(state)).toEqual(wrong)
  })

  it('no está lista con un id que no existe ni con un tablero de otro tamaño', () => {
    expect(evaluate(board('evaporacion', 'condensacion', 'fantasma'))).toEqual(incomplete)
    expect(evaluate(board('evaporacion', 'condensacion'))).toEqual(incomplete)
  })

  it('compara textos: las piezas iguales son intercambiables', () => {
    const repeated = activity({ a1: 'very', b: 'good', a2: 'very' }, ['a1', 'a2', 'b'])
    expect(orderingModel.evaluate(repeated, board('a2', 'a1', 'b'))).toEqual(right)
    expect(orderingModel.evaluate(repeated, board('a1', 'b', 'a2'))).toEqual(wrong)
  })

  it('distingue mayúsculas, puntuación y espacios', () => {
    const exact = activity({ a: 'go', b: 'Go', c: 'go.', d: 'go ' }, ['a'])
    for (const id of ['b', 'c', 'd']) expect(orderingModel.evaluate(exact, board(id))).toEqual(wrong)
  })

  it('correct implica ready en todos los estados', () => {
    const ids = [...cycle.elements.map((element) => element.id), null]
    for (const a of ids) {
      for (const b of ids) {
        for (const c of ids) {
          const { ready, correct } = evaluate(board(a, b, c))
          expect(correct && !ready).toBe(false)
        }
      }
    }
  })
})

describe('textos de la secuencia', () => {
  it('muestra los huecos y separa según la distribución', () => {
    expect(buildSequence(cycle, board('evaporacion', null, 'lluvia'))).toBe('Evaporación … Precipitación')
    const stacked = activity({ a: 'Abrir', b: 'Cerrar' }, ['a', 'b'], { direction: 'stacked' })
    expect(buildSequence(stacked, board('a', 'b'))).toBe('Abrir → Cerrar')
  })

  it('nombra piezas y ranuras para los anuncios', () => {
    expect(textOf(cycle, 'lluvia')).toBe('Precipitación')
    expect(orderingModel.describePiece(cycle, 'lluvia')).toBe('«Precipitación»')
    expect(orderingModel.describePiece(cycle, 'fantasma')).toBe('la pieza')
    expect(orderingModel.zoneName(cycle, 1)).toBe('la ranura 2 de 3')
  })
})

describe('teclado según la distribución', () => {
  const inline = activity({ a: 'x', b: 'y' }, ['a', 'b'])
  const stacked = activity({ a: 'x', b: 'y' }, ['a', 'b'], { direction: 'stacked' })

  it('la lista apilada se recorre en vertical y el resto en horizontal', () => {
    expect(orderingModel.orientation(inline)).toBe('horizontal')
    expect(orderingModel.orientation(cycle)).toBe('horizontal')
    expect(orderingModel.orientation(stacked)).toBe('vertical')
  })

  it('las instrucciones describen las flechas que funcionan', () => {
    expect(orderingModel.instructions(inline)).toContain('flechas izquierda y derecha')
    expect(orderingModel.instructions(stacked)).toContain('flechas arriba y abajo')
    expect(orderingModel.instructions(stacked)).not.toContain('izquierda')
    for (const instructions of [orderingModel.instructions(inline), orderingModel.instructions(stacked)]) {
      expect(instructions).toContain('Enter')
      expect(instructions).toContain('Escape cancela')
    }
  })
})

describe('pieceLabels', () => {
  const base = { slot: null, freeSlot: 0, total: 2, locked: false }

  it('describe la acción disponible', () => {
    expect(pieceLabels(base)).toEqual({ labelBefore: 'Colocar', labelAfter: 'en la ranura 1 de 2' })
    expect(pieceLabels({ ...base, slot: 1 })).toEqual({ labelBefore: 'Quitar', labelAfter: 'de la ranura 2 de 2' })
    expect(pieceLabels({ ...base, freeSlot: null }).labelAfter).toContain('sin ranuras libres')
  })

  it('no ofrece acciones cuando está bloqueada', () => {
    expect(pieceLabels({ ...base, locked: true }).labelBefore).toBe('Pieza')
    expect(pieceLabels({ ...base, slot: 0, locked: true })).toEqual({
      labelBefore: 'Pieza',
      labelAfter: 'en la ranura 1 de 2, bloqueada',
    })
  })
})
