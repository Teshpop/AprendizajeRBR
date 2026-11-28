import type { FeedbackResult } from './lessonFlow'
import styles from './Feedback.module.css'

const results: Record<FeedbackResult, { icon: string; title: string; className: string }> = {
  correct: { icon: '✓', title: '¡Correcto!', className: styles.correct },
  wrong: { icon: '✗', title: 'Todavía no', className: styles.wrong },
}

interface FeedbackProps {
  /** `null`: no hay nada que mostrar. */
  result: FeedbackResult | null
  message: string
}

// La región existe siempre para que los lectores de pantalla anuncien sus cambios.
function Feedback({ result, message }: FeedbackProps) {
  return (
    <div role="status" aria-live="polite">
      {result && (
        <div className={`${styles.box} ${results[result].className}`}>
          <span aria-hidden="true" className={styles.icon}>
            {results[result].icon}
          </span>
          <div>
            <p className={styles.title}>{results[result].title}</p>
            <p>{message}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default Feedback
