import { useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { MOTION_OK } from '@/hooks'
import Icon from './Icon'
import { getStepStatus, lessonSteps, type LessonStep, type StepStatus } from './lessonFlow'
import styles from './ProgressBar.module.css'

const stepLabels: Record<LessonStep, string> = {
  hook: 'Gancho',
  explore: 'Explorar',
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

/** Cuánto se rellena el segmento del paso en curso (de 0 a 1). */
function currentFill(current: LessonStep, passed: number, total: number): number {
  if (current === 'summary') return 1
  // En Retos avanza con cada reto superado; nunca se ve vacío para distinguirlo de un paso pendiente.
  if (current === 'challenges') return Math.max(passed / Math.max(total, 1), 0.15)
  return 0.5
}

/**
 * Estado de los cuatro pasos y avance de los retos. Es informativo: no permite saltar pasos.
 * Móvil: segmentos horizontales. Escritorio: lista vertical con marcadores y textos.
 */
function ProgressBar({ current, passed, total }: ProgressBarProps) {
  const rootRef = useRef<HTMLElement>(null)
  const currentIndex = lessonSteps.indexOf(current)
  const fill = currentFill(current, passed, total)

  // El marcador del paso en curso "salta" al cambiar de paso.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[aria-current="step"] [data-marker]', {
          scale: 0.4,
          duration: 0.6,
          ease: 'elastic.out(1, 0.5)',
          clearProps: 'transform',
        })
      })
      return () => mm.revert()
    },
    { scope: rootRef, dependencies: [current], revertOnUpdate: true },
  )

  return (
    <nav ref={rootRef} aria-label="Progreso de la lección" className={styles.root}>
      <p aria-hidden="true" className={styles.compactLabel}>
        Paso {currentIndex + 1} de {lessonSteps.length} · {stepLabels[current]}
      </p>
      <ol className={styles.steps}>
        {lessonSteps.map((step, index) => {
          const status = getStepStatus(step, current)
          return (
            <li
              key={step}
              aria-current={status === 'current' ? 'step' : undefined}
              className={`${styles.step} ${statuses[status].className}`}
              style={status === 'current' ? ({ '--fill': fill } as CSSProperties) : undefined}
            >
              <span data-marker aria-hidden="true" className={styles.marker}>
                {status === 'completed' ? <Icon name="check" size={18} /> : index + 1}
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{stepLabels[step]}</span>
                <span className={styles.status}>{statuses[status].label}</span>
                {step === 'challenges' && status !== 'pending' && (
                  <span className={styles.meter}>
                    <span className={styles.meterTrack}>
                      <span className={styles.meterFill} style={{ width: `${(passed / Math.max(total, 1)) * 100}%` }} />
                    </span>
                    <span className={styles.meterText}>
                      {passed} de {total} retos
                    </span>
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default ProgressBar
