import type { Ref } from 'react'
import type { Lesson } from '@/types'
import styles from './LessonSummary.module.css'

interface LessonSummaryProps {
  summary: Lesson['summary']
  passed: number
  total: number
  /** Veces que se pulsó «Comprobar» en el intento. */
  checks: number
  /** Permite al shell llevar el foco al título. */
  headingRef: Ref<HTMLHeadingElement>
  onRestart: () => void
  onExit: () => void
}

function LessonSummary({ summary, passed, total, checks, headingRef, onRestart, onExit }: LessonSummaryProps) {
  return (
    <section className={styles.card}>
      <h2 ref={headingRef} tabIndex={-1} className={styles.title}>
        <span aria-hidden="true">🎉 </span>¡Lección completada!
      </h2>

      <dl className={styles.results}>
        <div className={styles.result}>
          <dt>Retos superados</dt>
          <dd className={styles.value}>
            {passed} de {total}
          </dd>
        </div>
        <div className={styles.result}>
          <dt>Comprobaciones</dt>
          <dd className={styles.value}>{checks}</dd>
        </div>
      </dl>

      <div className={styles.rule}>
        <h3 className={styles.heading}>La idea clave</h3>
        <p className={styles.ruleText}>{summary.rule}</p>
      </div>

      <div>
        <h3 className={styles.heading}>Cómo lo uso mañana</h3>
        <ul className={styles.list}>
          {summary.tomorrow.map((use, index) => (
            <li key={index}>{use}</li>
          ))}
        </ul>
      </div>

      <div className={styles.controls}>
        <button type="button" onClick={onExit} className="button">
          Volver al inicio
        </button>
        <button type="button" onClick={onRestart} className={`button ${styles.primary}`}>
          Repetir lección
        </button>
      </div>
    </section>
  )
}

export default LessonSummary
