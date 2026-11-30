import { useState } from 'react'
import type { Lesson } from '@/types'
import Icon from './Icon'
import { MAX_CUSTOM_LESSONS } from './customLessons'
import { subjectInfo } from './subjectInfo'
import styles from './CustomLessonList.module.css'

interface CustomLessonListProps {
  lessons: Lesson[]
  onOpen: (lessonId: string) => void
  onDownload: (lesson: Lesson) => void
  /** `false` si el navegador no permitió borrarla. */
  onRemove: (lessonId: string) => boolean
}

/** Lecciones que el usuario guardó en este navegador. */
function CustomLessonList({ lessons, onOpen, onDownload, onRemove }: CustomLessonListProps) {
  // Eliminar pide confirmación en la misma fila.
  const [confirming, setConfirming] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function remove(id: string) {
    setConfirming(null)
    setError(onRemove(id) ? null : 'El navegador no permitió eliminar la lección. Inténtalo de nuevo.')
  }

  return (
    <section className={styles.list} aria-labelledby="tus-lecciones">
      <h2 id="tus-lecciones" className={styles.title}>
        Tus lecciones{' '}
        <span className={styles.count}>
          {lessons.length} de {MAX_CUSTOM_LESSONS}
        </span>
      </h2>

      {lessons.length === 0 ? (
        <p className={styles.empty}>Todavía no has guardado ninguna lección. Empieza con una plantilla.</p>
      ) : (
        <ul className={styles.items}>
          {lessons.map((lesson) => (
            <li key={lesson.id} className={styles.item}>
              <div className={styles.info}>
                <p className={styles.name}>{lesson.title}</p>
                <p className={styles.meta}>
                  {subjectInfo[lesson.subject].label} · {lesson.challenges.length}{' '}
                  {lesson.challenges.length === 1 ? 'reto' : 'retos'} · <code>{lesson.id}</code>
                </p>
              </div>
              {confirming === lesson.id ? (
                <div className={styles.actions} role="group" aria-label={`¿Eliminar «${lesson.title}»?`}>
                  <span className={styles.question}>¿Eliminarla?</span>
                  <button type="button" className={`button ${styles.danger}`} onClick={() => remove(lesson.id)}>
                    Sí, eliminar
                  </button>
                  <button type="button" className="button" onClick={() => setConfirming(null)}>
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className={styles.actions}>
                  <button type="button" className="button buttonPrimary" onClick={() => onOpen(lesson.id)}>
                    Abrir<span className="srOnly"> {lesson.title}</span>
                  </button>
                  <button type="button" className="button" onClick={() => onDownload(lesson)}>
                    <Icon name="download" />
                    <span className="srOnly">Descargar {lesson.title}</span>
                  </button>
                  <button type="button" className="button" onClick={() => setConfirming(lesson.id)}>
                    <Icon name="trash" />
                    <span className="srOnly">Eliminar {lesson.title}</span>
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </section>
  )
}

export default CustomLessonList
