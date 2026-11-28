import { describe, expect, it } from 'vitest'
import { nextZone } from './sentenceDrag'

const slots = ['p0', null, null]

describe('nextZone', () => {
  it('recorre las ranuras en orden sin salirse', () => {
    expect(nextZone(0, 'ArrowRight', slots)).toBe(1)
    expect(nextZone(2, 'ArrowRight', slots)).toBe(2)
    expect(nextZone(2, 'ArrowLeft', slots)).toBe(1)
    expect(nextZone(0, 'ArrowLeft', slots)).toBe(0)
  })

  it('entra a las ranuras desde la bandeja', () => {
    expect(nextZone('tray', 'ArrowRight', slots)).toBe(0)
    expect(nextZone('tray', 'ArrowLeft', slots)).toBe(2)
    expect(nextZone('tray', 'ArrowUp', slots)).toBe(1)
    expect(nextZone('tray', 'ArrowUp', ['p0'])).toBe(0)
  })

  it('baja a la bandeja desde cualquier ranura', () => {
    expect(nextZone(2, 'ArrowDown', slots)).toBe('tray')
  })

  it('ignora otras teclas y no inventa ranuras', () => {
    expect(nextZone(1, 'KeyA', slots)).toBe(1)
    expect(nextZone('tray', 'ArrowRight', [])).toBe('tray')
  })
})
