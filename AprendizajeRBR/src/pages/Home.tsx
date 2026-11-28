import { lessons } from '@/lessons'
import type { Subject } from '@/types'
import styles from './Home.module.css'

// Vista mínima del setup: la pantalla definitiva se hace en feature/home-summary-progress.
const subjects: Record<Subject, { label: string; className: string }> = {
  matematicas: { label: 'Matemáticas', className: styles.math },
  ingles: { label: 'Inglés', className: styles.english },
  ciencias: { label: 'Ciencias', className: styles.science },
  programacion: { label: 'Programación', className: styles.programming },
}

interface HomeProps {
  onSelectLesson: (lessonId: string) => void
}

function Home({ onSelectLesson }: HomeProps) {
  return (
    <main className="page">
      <h1 className={styles.title}>Conceptia</h1>
      <p className={styles.intro}>Elige una lección.</p>
      <ul className={styles.list}>
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <button
              type="button"
              onClick={() => onSelectLesson(lesson.id)}
              className={`${styles.card} ${subjects[lesson.subject].className}`}
            >
              <span className={styles.subject}>{subjects[lesson.subject].label}</span>
              <span className={styles.lessonTitle}>{lesson.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default Home
