import { useState } from 'react'
import { EngineView } from '@/engines'
import { getLessonById } from '@/lessons'
import type { EngineMode, EngineState } from '@/types'
import styles from './Lesson.module.css'

// Vista mínima del setup: muestra el engine en modo exploración.
// feature/lesson-shell la sustituye por LessonShell y feature/home-summary-progress
// conecta el progreso.
interface LessonProps {
  lessonId: string
  onExit: () => void
}

// TEMP: estado inicial del arnés de prueba de engines. Quitar al integrar LessonShell.
const initialEngineState: EngineState = { ready: false, correct: false }

function Lesson({ lessonId, onExit }: LessonProps) {
  const lesson = getLessonById(lessonId)

  // TEMP: arnés para probar engines hasta que exista LessonShell (feature/lesson-shell).
  // Simula lo que hará el shell: modo, reto, «Comprobar», feedback y reinicio por `key`.
  const [mode, setMode] = useState<EngineMode>('explore')
  const [challengeIndex, setChallengeIndex] = useState(0)
  const [resetCount, setResetCount] = useState(0)
  const [engineState, setEngineState] = useState(initialEngineState)
  const [message, setMessage] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)

  // TEMP
  function restart(nextMode: EngineMode, nextIndex: number) {
    setMode(nextMode)
    setChallengeIndex(nextIndex)
    setResetCount((count) => count + 1)
    setEngineState(initialEngineState)
    setMessage(null)
    setLocked(false)
  }

  // TEMP
  function handleChange(state: EngineState) {
    setEngineState(state)
    setMessage(null)
  }

  // TEMP
  function check() {
    if (!lesson) return
    if (!engineState.ready) {
      setMessage('Arrastra al menos una pieza.')
      return
    }
    const challenge = lesson.challenges[challengeIndex]
    const result = {
      correct: engineState.correct,
      feedback: engineState.correct ? challenge.feedback_correct : challenge.feedback_wrong,
    }
    console.log('[TEMP] onResult', result)
    setMessage(result.feedback)
    setLocked(result.correct)
  }

  return (
    <main className="page">
      <button type="button" onClick={onExit} className={`button ${styles.back}`}>
        ← Inicio
      </button>
      {lesson ? (
        <>
          <h1 className={styles.title}>{lesson.title}</h1>
          <p className={styles.hook}>{lesson.hook}</p>

          {/* TEMP: selector de modo y reto */}
          <div className={styles.tempControls}>
            <button
              type="button"
              className="button"
              aria-pressed={mode === 'explore'}
              onClick={() => restart('explore', 0)}
            >
              Explorar
            </button>
            {lesson.challenges.map((challenge, index) => (
              <button
                key={challenge.id}
                type="button"
                className="button"
                aria-pressed={mode === 'challenge' && challengeIndex === index}
                onClick={() => restart('challenge', index)}
              >
                Reto {index + 1}
              </button>
            ))}
          </div>

          <p className={styles.instructions}>
            {mode === 'explore' ? lesson.explore.instructions : lesson.challenges[challengeIndex].prompt}
          </p>
          <EngineView
            key={`${lesson.id}-${mode}-${challengeIndex}-${resetCount}`}
            lesson={lesson}
            mode={mode}
            challengeIndex={challengeIndex}
            locked={locked}
            onChange={handleChange}
          />

          {/* TEMP: acciones que hará LessonShell */}
          <div className={styles.tempControls}>
            {mode === 'challenge' && (
              <button type="button" className="button" disabled={locked} onClick={check}>
                Comprobar
              </button>
            )}
            <button type="button" className="button" onClick={() => restart(mode, challengeIndex)}>
              Reiniciar
            </button>
          </div>
          <p className={styles.tempMessage} aria-live="polite">
            {message}
          </p>
        </>
      ) : (
        <p className={styles.notFound}>No encontramos esa lección.</p>
      )}
    </main>
  )
}

export default Lesson
