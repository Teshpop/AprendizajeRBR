// Evita que el clic que sigue a un arrastre mueva la pieza otra vez.

/**
 * `target` recibe los eventos de puntero (en el navegador, `window`) y `defer`
 * ejecuta una tarea después del clic en curso.
 */
export function createClickGuard(target: EventTarget, defer: (task: () => void) => void) {
  let blocked: 'all' | 'pointer' | null = null
  let stopWaiting = () => {}

  const release = () => {
    stopWaiting()
    stopWaiting = () => {}
    blocked = null
  }

  return {
    /** Tras soltar la pieza, o al cancelar con el teclado: ignora el clic inmediato. */
    afterDrop() {
      release()
      blocked = 'all'
      defer(release)
    },
    /**
     * Tras cancelar un arrastre con el puntero todavía pulsado (p. ej. con Escape):
     * el clic llegará cuando se suelte, así que se ignora hasta entonces.
     */
    afterPointerCancel() {
      release()
      blocked = 'pointer'
      const onRelease = () => defer(release)
      // Una nueva pulsación también libera, por si la anterior acabó fuera de la ventana.
      target.addEventListener('pointerup', onRelease, true)
      target.addEventListener('pointercancel', onRelease, true)
      target.addEventListener('pointerdown', release, true)
      stopWaiting = () => {
        target.removeEventListener('pointerup', onRelease, true)
        target.removeEventListener('pointercancel', onRelease, true)
        target.removeEventListener('pointerdown', release, true)
      }
    },
    shouldIgnore(fromKeyboard: boolean): boolean {
      return blocked === 'all' || (blocked === 'pointer' && !fromKeyboard)
    },
    dispose: release,
  }
}
