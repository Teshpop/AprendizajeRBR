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
  onSelect: () => void
}

function LessonCard({ lesson, progress, onSelect }: LessonCardProps) {
  const total = lesson.challenges.length
  const best = Math.min(progress?.bestChallenge ?? 0, total)
  const status: Status = progress?.completed ? 'completed' : best > 0 ? 'started' : 'new'
  const badge = status === 'completed' ? 'Completada' : status === 'started' ? 'En progreso' : 'Sin empezar'

  return (
    <article className={`${styles.card} ${subjectClasses[lesson.subject]}`}>
      <div className={styles.top}>
        <span aria-hidden="true" className={styles.icon}>
          <Icon name={subjectInfo[lesson.subject].icon} size={26} />
        </span>
        <p className={`${styles.badge} ${statuses[status].className}`}>
          {status === 'completed' && <Icon name="check" size={14} />}
          {badge}
        </p>
      </div>
      <h3 className={styles.title}>{lesson.title}</h3>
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
    </article>
  )
}

export default LessonCard
