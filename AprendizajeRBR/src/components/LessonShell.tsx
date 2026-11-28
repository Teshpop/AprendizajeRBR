import { useEffect, useId, useRef, useState } from 'react'
import { EngineView } from '@/engines'
import type { LessonShellProps, Subject } from '@/types'
import Feedback from './Feedback'
import {
  canCheck,
  createLessonFlow,
  getActivityKey,
  getFlowEvents,
  isLastChallenge,
  isLocked,
  lessonFlowReducer,
  type LessonFlowAction,
} from './lessonFlow'
import LessonSummary from './LessonSummary'
import ProgressBar from './ProgressBar'
import styles from './LessonShell.module.css'

const subjects: Record<Subject, { label: string; className: string }> = {
  matematicas: { label: 'Matemáticas', className: styles.math },
  ingles: { label: 'Inglés', className: styles.english },
  ciencias: { label: 'Ciencias', className: styles.science },
  programacion: { label: 'Programación', className: styles.programming },
}

/** El estado pertenece a una lección: quien lo monte debe usar `key={lesson.id}`. */
function LessonShell({ lesson, onChallengePassed, onComplete, onExit }: LessonShellProps) {
  const [state, setState] = useState(() => createLessonFlow(lesson.id, lesson.challenges.length))
  // La ref se actualiza al instante: dos eventos antes de volver a renderizar no duplican callbacks.
  const stateRef = useRef(state)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const hintId = useId()

  function dispatch(action: LessonFlowAction) {
    const previous = stateRef.current
    const next = lessonFlowReducer(previous, action)
    if (next === previous) return
    stateRef.current = next
    setState(next)
    for (const event of getFlowEvents(previous, next)) {
      if (event.type === 'challengePassed') onChallengePassed(event.passed)
      else onComplete()
    }
  }

  const locked = isLocked(state)
  const activityKey = getActivityKey(state)
  const challenge = lesson.challenges[state.challengeIndex]
  const subject = subjects[lesson.subject]

  // El botón pulsado desaparece o se deshabilita: se lleva el foco a lo que sigue.
  useEffect(() => {
    headingRef.current?.focus()
  }, [state.step, state.challengeIndex])

  useEffect(() => {
    if (locked) nextRef.current?.focus()
  }, [locked])

  const engine = (
    <div className={styles.stage}>
      <EngineView
        key={activityKey}
        lesson={lesson}
        mode={state.step === 'explore' ? 'explore' : 'challenge'}
        challengeIndex={state.challengeIndex}
        locked={locked}
        onChange={(engineState) => dispatch({ type: 'engineChanged', activityKey, engine: engineState })}
      />
    </div>
  )

  return (
    <div className={`${styles.shell} ${subject.className}`}>
      <header className={styles.topBar}>
        <p className={styles.brand}>Conceptia</p>
        <button type="button" onClick={onExit} className="button">
          <span aria-hidden="true">← </span>Inicio
        </button>
      </header>

      <div className={styles.body}>
        <ProgressBar current={state.step} passed={state.passedChallenges.length} total={state.totalChallenges} />

        <main className={styles.activity}>
          <p className={styles.subject}>{subject.label}</p>
          <h1 className={styles.title}>{lesson.title}</h1>

          {state.step === 'hook' && (
            <section className={styles.card}>
              <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
                Para empezar
              </h2>
              <p className={styles.hook}>{lesson.hook}</p>
              <div className={styles.controls}>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'start' })}
                  className={`button ${styles.primary}`}
                >
                  Empezar
                </button>
              </div>
            </section>
          )}

          {state.step === 'explore' && (
            <section className={styles.card}>
              <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
                Explora sin prisa
              </h2>
              <p className={styles.prompt}>{lesson.explore.instructions}</p>
              <p className={styles.note}>Aquí no se califica nada: prueba lo que quieras.</p>
              {engine}
              <div className={styles.controls}>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'startChallenges' })}
                  className={`button ${styles.primary}`}
                >
                  Ir a los retos
                </button>
              </div>
            </section>
          )}

          {state.step === 'challenges' && (
            <section className={styles.card}>
              <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
                Reto {state.challengeIndex + 1} de {state.totalChallenges}
              </h2>
              <p className={styles.prompt}>{challenge.prompt}</p>
              {engine}
              <div id={hintId} aria-live="polite">
                {state.hintVisible && (
                  <p className={styles.hint}>
                    <strong>Pista:</strong> {challenge.hint}
                  </p>
                )}
              </div>
              <Feedback
                result={state.feedback}
                message={state.feedback === 'correct' ? challenge.feedback_correct : challenge.feedback_wrong}
              />
              <div className={styles.controls}>
                <button
                  type="button"
                  aria-expanded={state.hintVisible}
                  aria-controls={hintId}
                  onClick={() => dispatch({ type: 'toggleHint' })}
                  className="button"
                >
                  {state.hintVisible ? 'Ocultar pista' : 'Pista'}
                </button>
                <button type="button" disabled={locked} onClick={() => dispatch({ type: 'reset' })} className="button">
                  Reiniciar
                </button>
                {locked ? (
                  <button
                    key="next"
                    ref={nextRef}
                    type="button"
                    onClick={() => dispatch({ type: 'next' })}
                    className={`button ${styles.primary}`}
                  >
                    {isLastChallenge(state) ? 'Ver resumen' : 'Siguiente reto'}
                  </button>
                ) : (
                  <button
                    key="check"
                    type="button"
                    disabled={!canCheck(state)}
                    onClick={() => dispatch({ type: 'check' })}
                    className={`button ${styles.primary}`}
                  >
                    Comprobar
                  </button>
                )}
              </div>
            </section>
          )}

          {state.step === 'summary' && (
            <LessonSummary
              summary={lesson.summary}
              passed={state.passedChallenges.length}
              total={state.totalChallenges}
              checks={state.checkCount}
              headingRef={headingRef}
              onRestart={() => dispatch({ type: 'restart' })}
              onExit={onExit}
            />
          )}
        </main>
      </div>
    </div>
  )
}

export default LessonShell
