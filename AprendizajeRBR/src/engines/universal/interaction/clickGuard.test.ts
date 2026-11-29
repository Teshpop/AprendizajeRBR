import { describe, expect, it } from 'vitest'
import { createClickGuard } from './clickGuard'

function setup() {
  const target = new EventTarget()
  const tasks: (() => void)[] = []
  const guard = createClickGuard(target, (task) => tasks.push(task))
  return {
    guard,
    emit: (type: string) => target.dispatchEvent(new Event(type)),
    /** Ejecuta las tareas aplazadas. */
    flush: () => tasks.splice(0).forEach((task) => task()),
  }
}

describe('createClickGuard', () => {
  it('no ignora nada sin arrastres', () => {
    const { guard } = setup()
    expect(guard.shouldIgnore(false)).toBe(false)
    expect(guard.shouldIgnore(true)).toBe(false)
  })

  it('tras soltar ignora solo el clic inmediato', () => {
    const { guard, flush } = setup()
    guard.afterDrop()
    expect(guard.shouldIgnore(false)).toBe(true)
    expect(guard.shouldIgnore(true)).toBe(true)
    flush()
    expect(guard.shouldIgnore(false)).toBe(false)
  })

  it.each(['pointerup', 'pointercancel'])('tras cancelar con el puntero espera a %s y al clic', (type) => {
    const { guard, emit, flush } = setup()
    guard.afterPointerCancel()
    flush()
    expect(guard.shouldIgnore(false)).toBe(true)
    emit(type)
    // El clic llega justo después de soltar, antes de la tarea aplazada.
    expect(guard.shouldIgnore(false)).toBe(true)
    flush()
    expect(guard.shouldIgnore(false)).toBe(false)
  })

  it('no bloquea el teclado mientras espera al puntero', () => {
    const { guard } = setup()
    guard.afterPointerCancel()
    expect(guard.shouldIgnore(true)).toBe(false)
  })

  it('una nueva pulsación libera aunque no llegara la anterior', () => {
    const { guard, emit } = setup()
    guard.afterPointerCancel()
    emit('pointerdown')
    expect(guard.shouldIgnore(false)).toBe(false)
  })

  it('dispose retira la espera', () => {
    const { guard, emit, flush } = setup()
    guard.afterPointerCancel()
    guard.dispose()
    guard.afterPointerCancel()
    emit('pointerup')
    flush()
    expect(guard.shouldIgnore(false)).toBe(false)
  })
})
