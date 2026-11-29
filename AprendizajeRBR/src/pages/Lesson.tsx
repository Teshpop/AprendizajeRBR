import { Icon, LessonShell } from '@/components'
import { getLessonById } from '@/lessons'
import type { UseProgressResult } from '@/types'
import styles from './Lesson.module.css'

interface LessonProps {
  lessonId: string
  onChallengePassed: UseProgressResult['recordChallenge']
  onComplete: UseProgressResult['completeLesson']
  onExit: () => void
}

function Lesson({ lessonId, onChallengePassed, onComplete, onExit }: LessonProps) {
  const lesson = getLessonById(lessonId)

  if (!lesson) {
    return (
      <main className={`page ${styles.notFound}`}>
        <span className={styles.icon}>
          <Icon name="question" size={48} />
        </span>
        <h1 className={styles.title}>No encontramos esa lección</h1>
        <button type="button" onClick={onExit} className="button buttonPrimary">
          Volver al inicio
        </button>
      </main>
    )
  }

  return (
    <LessonShell
      key={lesson.id}
      lesson={lesson}
      onChallengePassed={(passed) => onChallengePassed(lesson.id, passed)}
      onComplete={() => onComplete(lesson.id)}
      onExit={onExit}
    />
  )
}

export default Lesson
