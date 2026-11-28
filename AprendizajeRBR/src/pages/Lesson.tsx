import { EngineView } from '@/engines'
import { getLessonById } from '@/lessons'
import styles from './Lesson.module.css'

// Vista mínima del setup: muestra el engine en modo exploración.
// feature/lesson-shell la sustituye por LessonShell y feature/home-summary-progress
// conecta el progreso.
interface LessonProps {
  lessonId: string
  onExit: () => void
}

function Lesson({ lessonId, onExit }: LessonProps) {
  const lesson = getLessonById(lessonId)

  return (
    <main className="page">
      <button type="button" onClick={onExit} className={`button ${styles.back}`}>
        ← Inicio
      </button>
      {lesson ? (
        <>
          <h1 className={styles.title}>{lesson.title}</h1>
          <p className={styles.hook}>{lesson.hook}</p>
          <p className={styles.instructions}>{lesson.explore.instructions}</p>
          <EngineView
            key={lesson.id}
            lesson={lesson}
            mode="explore"
            challengeIndex={0}
            locked={false}
            onChange={() => {}}
          />
        </>
      ) : (
        <p className={styles.notFound}>No encontramos esa lección.</p>
      )}
    </main>
  )
}

export default Lesson
