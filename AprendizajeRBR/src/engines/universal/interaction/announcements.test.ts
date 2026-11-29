import { describe, expect, it } from 'vitest'
import { movePiece, type Board, type ZoneRef, type ZoneSpec } from '@/engines/universal/board/board'
import {
  cancelMessage,
  describeZone,
  moveMessage,
  outsideMessage,
  overMessage,
  startMessage,
  type AnnouncementContext,
} from './announcements'

const ids = ['a', 'b', 'c']
const specs: ZoneSpec[] = [{ capacity: 1 }, { capacity: 1 }]
const context: AnnouncementContext = {
  specs,
  describePiece: (id) => `«${id.toUpperCase()}»`,
  zoneName: (zone) => `la ranura ${zone + 1} de 2`,
}
const board: Board = { zones: [['a'], []] }

const messageFor = (id: string, to: ZoneRef, from: Board = board) =>
  moveMessage(context, id, movePiece(from, specs, ids, id, to))

describe('anuncios de un movimiento', () => {
  it('colocar', () => {
    expect(messageFor('b', 1)).toBe('Colocaste «B» en la ranura 2 de 2.')
  })

  it('devolver', () => {
    expect(messageFor('a', 'tray')).toBe('Devolviste «A» a la bandeja.')
  })

  it('mover entre zonas', () => {
    expect(messageFor('a', 1)).toBe('Moviste «A» a la ranura 2 de 2.')
  })

  it('intercambiar', () => {
    expect(messageFor('a', 1, { zones: [['a'], ['b']] })).toBe('Intercambiaste «A» y «B».')
  })

  it('desplazar a la ocupante', () => {
    expect(messageFor('c', 0)).toBe('Colocaste «C» en la ranura 1 de 2. «A» volvió a la bandeja.')
  })

  it('sin cambios', () => {
    expect(messageFor('a', 0)).toBe('Dejaste «A» donde estaba.')
  })
})

describe('anuncios durante el arrastre', () => {
  it('indican si la ranura está libre u ocupada', () => {
    expect(describeZone(context, board, 'b', 0)).toBe('la ranura 1 de 2, ocupada por «A»')
    expect(describeZone(context, board, 'b', 1)).toBe('la ranura 2 de 2, vacía')
    expect(describeZone(context, board, 'b', 'tray')).toBe('la bandeja')
  })

  it('no dicen que la ranura está ocupada por la propia pieza', () => {
    expect(describeZone(context, board, 'a', 0)).toBe('la ranura 1 de 2, su posición actual')
  })

  it('en una zona sin límite solo la nombran y empiezan con mayúscula', () => {
    const bar: AnnouncementContext = {
      specs: [{ capacity: null }],
      describePiece: () => 'la pieza 1/4',
      zoneName: () => 'tu barra',
    }
    expect(overMessage(bar, { zones: [['a']] }, 'b', 0)).toBe('La pieza 1/4 está sobre tu barra.')
  })

  it('cubren tomar, soltar fuera y cancelar', () => {
    expect(startMessage(context, 'a')).toBe('Tomaste «A».')
    expect(outsideMessage(context, 'a')).toBe('Soltaste «A» fuera de las zonas.')
    expect(cancelMessage(context, 'a')).toBe('Cancelaste el movimiento de «A».')
  })
})
