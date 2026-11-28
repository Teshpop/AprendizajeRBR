import { LessonShell } from '@/components'
import { getLessonById } from '@/lessons'
import styles from './Lesson.module.css'

// PROVISIONAL: feature/home-summary-progress los conecta a useProgress.
// Mientras tanto, el avance de la lección no se guarda.
function ignoreChallengePassed() {}
function ignoreComplete() {}

interface LessonProps {
  lessonId: string
  onExit: () => void
}

function Lesson({ lessonId, onExit }: LessonProps) {
  const lesson = getLessonById(lessonId)

  if (!lesson) {
    return (
      <main className="page">
        <button type="button" onClick={onExit} className={`button ${styles.back}`}>
          ← Inicio
        </button>
        <p className={styles.notFound}>No encontramos esa lección.</p>
      </main>
    )
  }

  return (
    <LessonShell
      key={lesson.id}
      lesson={lesson}
      onChallengePassed={ignoreChallengePassed}
      onComplete={ignoreComplete}
      onExit={onExit}
    />
  )
}

export default Lesson
