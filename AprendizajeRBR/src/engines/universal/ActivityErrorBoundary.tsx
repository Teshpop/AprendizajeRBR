import { Component, type ErrorInfo, type ReactNode } from 'react'
import type { EngineState } from '@/types'
import ConfigError from './ConfigError'

interface ActivityErrorBoundaryProps {
  onChange: (state: EngineState) => void
  children: ReactNode
}

/**
 * Aísla los errores inesperados al renderizar una actividad. Es la única clase del
 * proyecto: React no ofrece un hook equivalente.
 *
 * Al capturar un error invalida lo que la actividad hubiera comunicado, para que no
 * sobreviva un `ready` o `correct` anterior. Solo captura errores de renderizado y
 * de ciclo de vida: no los de manejadores de eventos ni los asíncronos.
 *
 * Se recupera al volver a montarse (el shell cambia la `key` al reiniciar o avanzar).
 */
class ActivityErrorBoundary extends Component<ActivityErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }
  private invalidated = false

  static getDerivedStateFromError() {
    return { failed: true }
  }

  // Se ejecuta al confirmar el cambio, no durante el renderizado.
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[universal] Error al mostrar la actividad:', error, info.componentStack)
    if (this.invalidated) return
    this.invalidated = true
    this.props.onChange({ ready: false, correct: false })
  }

  render() {
    return this.state.failed ? (
      <ConfigError message="Esta actividad se detuvo por un error inesperado." />
    ) : (
      this.props.children
    )
  }
}

export default ActivityErrorBoundary
