import { useEffect, useRef } from 'react'
import type { ConfigIssue } from './schema/validateActivity'
import styles from './UniversalLearningEngine.module.css'

interface ConfigErrorProps {
  message?: string
  /** Errores de configuración. El detalle solo se muestra en desarrollo. */
  issues?: ConfigIssue[]
}

const describe = ({ level, path, message }: ConfigIssue) => `${path || '(actividad)'}: ${message} [${level}]`

/**
 * Sustituye a una actividad que no se puede mostrar. Nunca llama a `onChange`, así
 * que el reto no puede comprobarse; el resto de la lección sigue funcionando.
 */
function ConfigError({
  message = 'Esta actividad no se puede mostrar por un error de configuración.',
  issues = [],
}: ConfigErrorProps) {
  const reportedRef = useRef(false)

  useEffect(() => {
    if (reportedRef.current || issues.length === 0) return
    reportedRef.current = true
    console.error(`[universal] Configuración inválida:\n${issues.map(describe).join('\n')}`)
  }, [issues])

  return (
    <div className={styles.error} role="alert" data-engine="universal" data-state="error">
      <p>
        <strong>{message}</strong>
      </p>
      <p>Puedes volver al inicio y elegir otra lección.</p>
      {import.meta.env.DEV && issues.length > 0 && (
        <ul className={styles.errorList}>
          {issues.map((issue, index) => (
            <li key={index}>{describe(issue)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ConfigError
