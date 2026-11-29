import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { MOTION_OK } from '@/hooks'
import Icon, { type IconName } from './Icon'
import type { FeedbackResult } from './lessonFlow'
import styles from './Feedback.module.css'

const results: Record<FeedbackResult, { icon: IconName; title: string; className: string }> = {
  correct: { icon: 'check', title: '¡Correcto!', className: styles.correct },
  wrong: { icon: 'question', title: 'Todavía no', className: styles.wrong },
}

interface FeedbackProps {
  /** `null`: no hay nada que mostrar. */
  result: FeedbackResult | null
  message: string
}

// La región existe siempre para que los lectores de pantalla anuncien sus cambios.
function Feedback({ result, message }: FeedbackProps) {
  const boxRef = useRef<HTMLDivElement>(null)

  // Acierto: la caja "rebota". Error: se sacude de lado a lado.
  useGSAP(
    () => {
      if (!result || !boxRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        if (result === 'correct') {
          gsap.from(boxRef.current, { scale: 0.85, opacity: 0, duration: 0.55, ease: 'back.out(2.2)', clearProps: 'all' })
        } else {
          gsap.fromTo(
            boxRef.current,
            { x: 0 },
            { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: 0.45, ease: 'power1.out', clearProps: 'transform' },
          )
        }
      })
      return () => mm.revert()
    },
    { dependencies: [result, message], revertOnUpdate: true },
  )

  return (
    <div role="status" aria-live="polite">
      {result && (
        <div ref={boxRef} className={`${styles.box} ${results[result].className}`}>
          <span className={styles.icon}>
            <Icon name={results[result].icon} size={22} />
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
