import { useRef, type Ref } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { MOTION_OK } from '@/hooks'
import type { Lesson } from '@/types'
import Icon from './Icon'
import Illustration from './Illustration'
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
  const medalRef = useRef<SVGSVGElement>(null)

  // La medalla entra girando con un rebote elástico.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.from(medalRef.current, {
        scale: 0.3,
        rotation: -25,
        transformOrigin: '50% 50%',
        duration: 1,
        delay: 0.15,
        ease: 'elastic.out(1, 0.45)',
        clearProps: 'transform',
      })
    })
    return () => mm.revert()
  })

  return (
    <section className={styles.summary}>
      <div data-reveal className={`${styles.card} ${styles.result}`}>
        <div className={styles.hero}>
          <Illustration ref={medalRef} name="medal" className={styles.medal} />
        </div>
        <div className={styles.body}>
          <p className={styles.badge}>
            <Icon name="check" size={16} />
            Completada
          </p>
          <h2 ref={headingRef} tabIndex={-1} className={styles.title}>
            ¡Lección completada!
          </h2>
          <dl className={styles.results}>
            <div className={styles.stat}>
              <dt>Retos superados</dt>
              <dd className={styles.value}>
                {passed} de {total}
              </dd>
            </div>
            <div className={styles.stat}>
              <dt>Comprobaciones</dt>
              <dd className={styles.value}>{checks}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div data-reveal className={`${styles.card} ${styles.body} ${styles.rule}`}>
        <h3 className={styles.heading}>
          <Icon name="star" size={18} />
          La regla
        </h3>
        <p className={styles.ruleText}>{summary.rule}</p>
      </div>

      <div data-reveal className={`${styles.card} ${styles.body} ${styles.tomorrow}`}>
        <h3 className={styles.heading}>
          <Icon name="target" size={18} />
          Cómo lo uso mañana
        </h3>
        <ul className={styles.list}>
          {summary.tomorrow.map((use, index) => (
            <li key={index}>
              <Icon name="chevronRight" size={18} className={styles.bullet} />
              {use}
            </li>
          ))}
        </ul>
      </div>

      <div data-reveal className={styles.controls}>
        <button type="button" onClick={onRestart} className={`button ${styles.action}`}>
          <Icon name="restart" />
          Repetir
        </button>
        <button type="button" onClick={onExit} className={`button buttonPrimary ${styles.action}`}>
          <Icon name="home" />
          Inicio
        </button>
      </div>
    </section>
  )
}

export default LessonSummary
