import { useEffect, useId, useRef } from 'react'
import type { Lesson, LessonProgress, Subject } from '@/types'
import Icon, { type IconName } from './Icon'
import LessonRoadmap from './LessonRoadmap'
import { subjectInfo } from './subjectInfo'
import styles from './LessonCard.module.css'

const subjectClasses: Record<Subject, string> = {
  matematicas: styles.math,
  ingles: styles.english,
  ciencias: styles.science,
  programacion: styles.programming,
}

type Status = 'completed' | 'started' | 'new'

const statuses: Record<Status, { action: string; actionIcon: IconName; className: string }> = {
  completed: { action: 'Repetir', actionIcon: 'restart', className: styles.completed },
  started: { action: 'Empezar', actionIcon: 'arrowRight', className: styles.started },
  new: { action: 'Empezar', actionIcon: 'arrowRight', className: styles.new },
}

interface LessonCardProps {
  lesson: Lesson
  /** `undefined`: la lección nunca se ha abierto. */
  progress: LessonProgress | undefined
  /** Cerrada solo muestra el título; abierta, todo lo necesario para empezar. */
  expanded: boolean
  /** Lección creada por el usuario: se marca con una etiqueta. */
  custom?: boolean
  onToggle: () => void
  onSelect: () => void
}

function LessonCard({ lesson, progress, expanded, custom = false, onToggle, onSelect }: LessonCardProps) {
  const detailsId = useId()
  const cardRef = useRef<HTMLElement>(null)

  // Al abrirse, la tarjeta entra entera en la vista (también dentro de la lista desplazable).
  useEffect(() => {
    if (!expanded) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    cardRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [expanded])

  const total = lesson.challenges.length
  const best = Math.min(progress?.bestChallenge ?? 0, total)
  const status: Status = progress?.completed ? 'completed' : best > 0 ? 'started' : 'new'
  const badge = status === 'completed' ? 'Completada' : status === 'started' ? 'En progreso' : 'Sin empezar'

  return (
    <article
      ref={cardRef}
      className={[styles.card, subjectClasses[lesson.subject], expanded && styles.expanded].filter(Boolean).join(' ')}
    >
      <h3 className={styles.heading}>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={onToggle}
          className={styles.toggle}
        >
          <span className={styles.titleGroup}>
            <span className={styles.title}>{lesson.title}</span>
            {custom && <span className={styles.customTag}>Creada por ti</span>}
          </span>
          <span aria-hidden="true" className={styles.chevron}>
            <Icon name="chevronRight" size={22} />
          </span>
        </button>
      </h3>

      <div id={detailsId} hidden={!expanded} className={styles.details}>
        <div className={styles.top}>
          <span aria-hidden="true" className={styles.icon}>
            <Icon name={subjectInfo[lesson.subject].icon} size={26} />
          </span>
          <p className={`${styles.badge} ${statuses[status].className}`}>
            {status === 'completed' && <Icon name="check" size={14} />}
            {badge}
          </p>
        </div>
        <p className={styles.hook}>{lesson.hook}</p>
        <LessonRoadmap challengeCount={total} title="En esta lección" />
        <div className={styles.meter}>
          <span className={styles.meterLabel}>
            Mejor intento: {best} de {total} {total === 1 ? 'reto' : 'retos'}
          </span>
          <span aria-hidden="true" className={styles.meterTrack}>
            <span className={styles.meterFill} style={{ width: `${(best / total) * 100}%` }} />
          </span>
        </div>
        <button type="button" onClick={onSelect} className={`button buttonPrimary ${styles.action}`}>
          {statuses[status].action}
          <span className="srOnly"> {lesson.title}</span>
          <Icon name={statuses[status].actionIcon} />
        </button>
      </div>
    </article>
  )
}

export default LessonCard
