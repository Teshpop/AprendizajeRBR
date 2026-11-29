import { useEffect, useId, useRef, useState } from 'react'
import { EngineView } from '@/engines'
import { useReveal } from '@/hooks'
import type { LessonShellProps, Subject } from '@/types'
import Feedback from './Feedback'
import Icon from './Icon'
import Illustration from './Illustration'
import {
  canCheck,
  createLessonFlow,
  getActivityKey,
  getFlowEvents,
  isLastChallenge,
  isLocked,
  lessonFlowReducer,
  type LessonFlowAction,
  type LessonStep,
} from './lessonFlow'
import LessonRoadmap from './LessonRoadmap'
import LessonSummary from './LessonSummary'
import ProgressBar from './ProgressBar'
import { subjectInfo } from './subjectInfo'
import styles from './LessonShell.module.css'

const subjectClasses: Record<Subject, string> = {
  matematicas: styles.math,
  ingles: styles.english,
  ciencias: styles.science,
  programacion: styles.programming,
}

// Cada paso tiene su propia distribución en escritorio.
const stepClasses: Record<LessonStep, string> = {
  hook: styles.hookLayout,
  explore: styles.splitLayout,
  challenges: styles.splitLayout,
  summary: styles.summaryLayout,
}

/** El estado pertenece a una lección: quien lo monte debe usar `key={lesson.id}`. */
function LessonShell({ lesson, onChallengePassed, onComplete, onExit }: LessonShellProps) {
  const [state, setState] = useState(() => createLessonFlow(lesson.id, lesson.challenges.length))
  // La ref se actualiza al instante: dos eventos antes de volver a renderizar no duplican callbacks.
  const stateRef = useRef(state)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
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
  const subject = subjectInfo[lesson.subject]

  useReveal(mainRef, [state.step, state.challengeIndex])

  // El botón pulsado desaparece o se deshabilita: se lleva el foco a lo que sigue.
  useEffect(() => {
    headingRef.current?.focus()
  }, [state.step, state.challengeIndex])

  useEffect(() => {
    if (locked) nextRef.current?.focus()
  }, [locked])

  const engine = (
    <div data-reveal className={styles.stage}>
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

  // Fuera del Gancho el título de la lección queda como antetítulo discreto.
  const eyebrow = (
    <h1 className={styles.eyebrow}>
      {subject.label} · {lesson.title}
    </h1>
  )

  // Tarjeta de fondo de la columna izquierda en escritorio; en móvil no se muestra.
  const backdrop = <div aria-hidden="true" className={styles.backdrop} />

  return (
    <div className={`${styles.shell} ${subjectClasses[lesson.subject]}`}>
      <aside className={styles.sidebar}>
        <p className={styles.brand}>
          <span aria-hidden="true" className={styles.brandMark}>
            <Icon name="book" size={20} />
          </span>
          Conceptia
        </p>
        <button type="button" onClick={onExit} className={`button ${styles.exit}`}>
          <Icon name="close" />
          <span className={styles.exitText}>Salir al inicio</span>
        </button>
        <ProgressBar current={state.step} passed={state.passedChallenges.length} total={state.totalChallenges} />
      </aside>

      <main ref={mainRef} className={`${styles.activity} ${stepClasses[state.step]}`}>
        {state.step === 'hook' && (
          <>
            {backdrop}
            <div data-reveal className={styles.intro}>
              <p className={styles.tag}>
                <Icon name={subject.icon} size={16} />
                {subject.label}
              </p>
              <h1 className={styles.title}>{lesson.title}</h1>
              <h2 ref={headingRef} tabIndex={-1} className={styles.label}>
                Para empezar
              </h2>
              <p className={styles.hook}>{lesson.hook}</p>
              <div className={styles.roadmap}>
                <LessonRoadmap challengeCount={state.totalChallenges} title="Lo que harás" />
              </div>
            </div>
            <div data-reveal className={styles.art}>
              <Illustration name={subject.illustration} className={styles.artImage} />
            </div>
            <div data-reveal className={styles.controls}>
              <button
                type="button"
                onClick={() => dispatch({ type: 'start' })}
                className={`button buttonPrimary ${styles.primary}`}
              >
                Empezar
                <Icon name="arrowRight" />
              </button>
            </div>
          </>
        )}

        {state.step === 'explore' && (
          <>
            {backdrop}
            <div data-reveal className={styles.intro}>
              {eyebrow}
              <p className={styles.tag}>
                <Icon name="explore" size={16} />
                Modo libre · sin calificación
              </p>
              <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
                Juega con las piezas
              </h2>
              <p className={styles.prompt}>{lesson.explore.instructions}</p>
            </div>
            {engine}
            <div data-reveal className={styles.controls}>
              <button
                type="button"
                onClick={() => dispatch({ type: 'startChallenges' })}
                className={`button buttonPrimary ${styles.primary}`}
              >
                Ir a los retos
                <Icon name="arrowRight" />
              </button>
            </div>
          </>
        )}

        {state.step === 'challenges' && (
          <>
            {backdrop}
            <div data-reveal className={styles.intro}>
              {eyebrow}
              <h2 ref={headingRef} tabIndex={-1} className={styles.challengeHeading}>
                <span className={styles.tag}>
                  <Icon name="target" size={16} />
                  Reto {state.challengeIndex + 1} de {state.totalChallenges}
                </span>
                <span className="srOnly">: </span>
                <span className={styles.stepTitle}>{challenge.prompt}</span>
              </h2>
            </div>
            {engine}
            <div className={styles.messages}>
              <div id={hintId} aria-live="polite">
                {state.hintVisible && (
                  <p className={styles.hint}>
                    <span className={styles.hintIcon}>
                      <Icon name="hint" size={20} />
                    </span>
                    <span>
                      <strong>Pista:</strong> {challenge.hint}
                    </span>
                  </p>
                )}
              </div>
              <Feedback
                result={state.feedback}
                message={state.feedback === 'correct' ? challenge.feedback_correct : challenge.feedback_wrong}
              />
            </div>
            <div data-reveal className={styles.controls}>
              <button
                type="button"
                aria-expanded={state.hintVisible}
                aria-controls={hintId}
                onClick={() => dispatch({ type: 'toggleHint' })}
                className="button"
              >
                <Icon name="hint" />
                {state.hintVisible ? 'Ocultar pista' : 'Pista'}
              </button>
              <button
                type="button"
                disabled={locked}
                onClick={() => dispatch({ type: 'reset' })}
                aria-label="Reiniciar reto"
                title="Reiniciar reto"
                className={`button ${styles.iconButton}`}
              >
                <Icon name="restart" />
              </button>
              {locked ? (
                <button
                  key="next"
                  ref={nextRef}
                  type="button"
                  onClick={() => dispatch({ type: 'next' })}
                  className={`button buttonPrimary ${styles.primary}`}
                >
                  {isLastChallenge(state) ? 'Ver resumen' : 'Siguiente'}
                  <Icon name="arrowRight" />
                </button>
              ) : (
                <button
                  key="check"
                  type="button"
                  disabled={!canCheck(state)}
                  onClick={() => dispatch({ type: 'check' })}
                  className={`button buttonPrimary ${styles.primary}`}
                >
                  Comprobar
                </button>
              )}
            </div>
          </>
        )}

        {state.step === 'summary' && (
          <>
            {eyebrow}
            <LessonSummary
              summary={lesson.summary}
              passed={state.passedChallenges.length}
              total={state.totalChallenges}
              checks={state.checkCount}
              headingRef={headingRef}
              onRestart={() => dispatch({ type: 'restart' })}
              onExit={onExit}
            />
          </>
        )}
      </main>
    </div>
  )
}

export default LessonShell
