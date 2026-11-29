import type { Subject } from '@/types'
import Icon from './Icon'
import Illustration from './Illustration'
import { subjectInfo } from './subjectInfo'
import styles from './SubjectCard.module.css'

const subjectClasses: Record<Subject, string> = {
  matematicas: styles.math,
  ingles: styles.english,
  ciencias: styles.science,
  programacion: styles.programming,
}

interface SubjectCardProps {
  subject: Subject
  lessonCount: number
  completedCount: number
  onSelect: () => void
}

/** Tarjeta de una materia en la Home. Toda la tarjeta es el botón. */
function SubjectCard({ subject, lessonCount, completedCount, onSelect }: SubjectCardProps) {
  const info = subjectInfo[subject]

  return (
    <button type="button" onClick={onSelect} className={`${styles.card} ${subjectClasses[subject]}`}>
      <span className={styles.art}>
        <Illustration name={info.illustration} className={styles.artImage} />
      </span>
      <span className={styles.body}>
        <span className={styles.name}>{info.label}</span>
        <span className={styles.tagline}>{info.tagline}</span>
        <span className={styles.meta}>
          <span className={styles.chip}>
            {lessonCount} {lessonCount === 1 ? 'lección' : 'lecciones'}
          </span>
          <span className={styles.chip}>
            {completedCount} {completedCount === 1 ? 'completada' : 'completadas'}
          </span>
        </span>
      </span>
      <span aria-hidden="true" className={styles.go}>
        <Icon name="arrowRight" size={22} />
      </span>
    </button>
  )
}

export default SubjectCard
