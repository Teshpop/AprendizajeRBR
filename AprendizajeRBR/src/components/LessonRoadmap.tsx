import Icon, { type IconName } from './Icon'
import styles from './LessonRoadmap.module.css'

interface LessonRoadmapProps {
  challengeCount: number
  /** Título visible de la lista; se usa también como nombre accesible. */
  title: string
}

/** Lo que el alumno hará en la lección, en tres pasos. */
function LessonRoadmap({ challengeCount, title }: LessonRoadmapProps) {
  const items: { icon: IconName; text: string }[] = [
    { icon: 'explore', text: 'Explora las piezas sin presión' },
    {
      icon: 'target',
      text: `Supera ${challengeCount} ${challengeCount === 1 ? 'reto' : 'retos'} con pista`,
    },
    { icon: 'star', text: 'Llévate la regla y cómo usarla' },
  ]

  return (
    <div className={styles.roadmap}>
      <p className={styles.title}>{title}</p>
      <ol className={styles.list}>
        {items.map((item) => (
          <li key={item.icon} className={styles.item}>
            <span className={styles.icon}>
              <Icon name={item.icon} size={18} />
            </span>
            {item.text}
          </li>
        ))}
      </ol>
    </div>
  )
}

export default LessonRoadmap
