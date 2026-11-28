import { useId } from 'react'
import { getStepStatus, lessonSteps, type LessonStep, type StepStatus } from './lessonFlow'
import styles from './ProgressBar.module.css'

const stepLabels: Record<LessonStep, string> = {
  hook: 'Gancho',
  explore: 'Exploración',
  challenges: 'Retos',
  summary: 'Resumen',
}

const statuses: Record<StepStatus, { label: string; className: string }> = {
  completed: { label: 'Completado', className: styles.completed },
  current: { label: 'En curso', className: styles.current },
  pending: { label: 'Pendiente', className: styles.pending },
}

interface ProgressBarProps {
  current: LessonStep
  /** Retos superados en el intento actual. */
  passed: number
  total: number
}

/** Estado de los cuatro pasos y avance de los retos. Es informativo: no permite saltar pasos. */
function ProgressBar({ current, passed, total }: ProgressBarProps) {
  const progressId = useId()

  return (
    <nav aria-label="Progreso de la lección" className={styles.root}>
      <ol className={styles.steps}>
        {lessonSteps.map((step, index) => {
          const status = getStepStatus(step, current)
          return (
            <li
              key={step}
              aria-current={status === 'current' ? 'step' : undefined}
              className={`${styles.step} ${statuses[status].className}`}
            >
              <span aria-hidden="true" className={styles.marker}>
                {status === 'completed' ? '✓' : index + 1}
              </span>
              <span className={styles.label}>{stepLabels[step]}</span>
              <span className={styles.status}>{statuses[status].label}</span>
            </li>
          )
        })}
      </ol>
      <div className={styles.challenges}>
        <label htmlFor={progressId}>
          Retos superados: {passed} de {total}
        </label>
        <progress id={progressId} value={passed} max={total} className={styles.bar} />
      </div>
    </nav>
  )
}

export default ProgressBar
