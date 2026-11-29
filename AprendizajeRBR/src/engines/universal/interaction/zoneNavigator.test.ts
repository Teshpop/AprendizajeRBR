import { describe, expect, it } from 'vitest'
import type { Board, ZoneSpec } from '@/engines/universal/board/board'
import { createZoneNavigator, dragTransform, nextZone, parseZoneId, zoneId } from './zoneNavigator'

describe('nextZone con varias ranuras', () => {
  it('recorre las ranuras en orden sin salirse', () => {
    expect(nextZone(0, 'ArrowRight', 3, 1)).toBe(1)
    expect(nextZone(2, 'ArrowRight', 3, 1)).toBe(2)
    expect(nextZone(2, 'ArrowLeft', 3, 1)).toBe(1)
    expect(nextZone(0, 'ArrowLeft', 3, 1)).toBe(0)
  })

  it('entra a las ranuras desde la bandeja', () => {
    expect(nextZone('tray', 'ArrowRight', 3, 1)).toBe(0)
    expect(nextZone('tray', 'ArrowLeft', 3, 1)).toBe(2)
    expect(nextZone('tray', 'ArrowUp', 3, 1)).toBe(1)
    expect(nextZone('tray', 'ArrowUp', 1, null)).toBe(0)
  })

  it('baja a la bandeja desde cualquier ranura y ↑ no sale de las ranuras', () => {
    expect(nextZone(2, 'ArrowDown', 3, null)).toBe('tray')
    expect(nextZone(2, 'ArrowUp', 3, 0)).toBe(2)
  })

  it('ignora otras teclas y no inventa zonas', () => {
    expect(nextZone(1, 'KeyA', 3, 0)).toBe(1)
    expect(nextZone('tray', 'ArrowRight', 0, null)).toBe('tray')
  })
})

describe('nextZone con ranuras apiladas', () => {
  const next = (current: number | 'tray', code: string) => nextZone(current, code, 3, 1, 'vertical')

  it('↑ y ↓ recorren las ranuras en orden', () => {
    expect(next(0, 'ArrowDown')).toBe(1)
    expect(next(1, 'ArrowDown')).toBe(2)
    expect(next(2, 'ArrowUp')).toBe(1)
    expect(next(0, 'ArrowUp')).toBe(0)
  })

  it('la bandeja está debajo de la última ranura y ↑ vuelve de ella', () => {
    expect(next(2, 'ArrowDown')).toBe('tray')
    expect(next('tray', 'ArrowDown')).toBe('tray')
    expect(next('tray', 'ArrowUp')).toBe(2)
  })

  it('← y → no mueven y no se inventan zonas', () => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyA']) {
      expect(next(1, code)).toBe(1)
      expect(next('tray', code)).toBe('tray')
    }
    expect(nextZone('tray', 'ArrowUp', 0, null, 'vertical')).toBe('tray')
  })

  it('desde la bandeja se alcanza cada ranura y se puede volver', () => {
    let current: number | 'tray' = 'tray'
    const visited: (number | 'tray')[] = []
    for (const code of ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowDown']) {
      current = next(current, code)
      visited.push(current)
    }
    expect(visited).toEqual([2, 1, 0, 1, 2, 'tray'])
  })
})

describe('nextZone con una sola zona', () => {
  it('↑ lleva a la zona y ↓ a la bandeja', () => {
    expect(nextZone('tray', 'ArrowUp', 1, 0)).toBe(0)
    expect(nextZone(0, 'ArrowDown', 1, 0)).toBe('tray')
    expect(nextZone(0, 'ArrowRight', 1, 0)).toBe(0)
    expect(nextZone(0, 'ArrowLeft', 1, 0)).toBe(0)
  })
})

describe('ids de zona', () => {
  it('son reversibles', () => {
    for (const zone of ['tray', 0, 1, 11] as const) expect(parseZoneId(zoneId(zone), 12)).toBe(zone)
  })

  it('rechazan ids ajenos o fuera de rango', () => {
    expect(parseZoneId(zoneId(3), 3)).toBeNull()
    expect(parseZoneId('zone-', 3)).toBeNull()
    expect(parseZoneId('zone-01', 3)).toBeNull()
    expect(parseZoneId('p0', 3)).toBeNull()
    expect(parseZoneId(0, 3)).toBeNull()
  })
})

describe('dragTransform', () => {
  it('desplaza primero y escala después, sin escalar la distancia', () => {
    expect(dragTransform({ x: 10, y: -4 })).toBe('translate3d(10px, -4px, 0) scale(1.05)')
    expect(dragTransform(null)).toBeUndefined()
  })
})

describe('detección de colisiones', () => {
  const specs: ZoneSpec[] = [{ capacity: 1 }, { capacity: 1 }]
  const board: Board = { zones: [[], ['b']] }
  type Args = Parameters<ReturnType<typeof createZoneNavigator>['collisionDetection']>[0]

  it('con teclado suelta en la zona elegida, que empieza donde está la pieza', () => {
    const navigator = createZoneNavigator()
    const keyboard = { pointerCoordinates: null } as Args
    navigator.start('b', board, specs)
    expect(navigator.collisionDetection(keyboard)).toEqual([{ id: zoneId(1) }])
    navigator.start('a', board, specs)
    expect(navigator.collisionDetection(keyboard)).toEqual([{ id: 'tray' }])
  })

  it('con puntero solo cuenta lo que está bajo él', () => {
    const rect = { top: 0, left: 0, right: 100, bottom: 50, width: 100, height: 50 }
    const args = (x: number) =>
      ({
        pointerCoordinates: { x, y: 10 },
        droppableContainers: [{ id: zoneId(0) }],
        droppableRects: new Map([[zoneId(0), rect]]),
      }) as unknown as Args
    const navigator = createZoneNavigator()
    navigator.start('a', board, specs)
    expect(navigator.collisionDetection(args(50)).map((collision) => collision.id)).toEqual([zoneId(0)])
    expect(navigator.collisionDetection(args(500))).toEqual([])
  })
})
