import { useEffect, useRef } from 'react'
import { CreatorGuide, CustomLessonList, downloadJson, Icon, LessonUploader, lessonFileName } from '@/components'
import type { SaveCustomLessonResult } from '@/hooks'
import { fractionTemplate, orderingTemplate } from '@/lessons'
import type { Lesson } from '@/types'
import styles from './CreateContent.module.css'

const templates = { ordering: orderingTemplate, fraction: fractionTemplate }

interface CreateContentProps {
  customLessons: Lesson[]
  onSave: (lesson: Lesson) => SaveCustomLessonResult
  onRemove: (lessonId: string) => boolean
  onOpen: (lessonId: string) => void
  onExit: () => void
}

/** Guía para crear lecciones propias, subida del JSON y lista de lo guardado. */
function CreateContent({ customLessons, onSave, onRemove, onOpen, onExit }: CreateContentProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const customIds = new Set(customLessons.map((lesson) => lesson.id))

  // La navegación es por estado: al entrar se empieza arriba y el foco va al título.
  useEffect(() => {
    window.scrollTo(0, 0)
    headingRef.current?.focus()
  }, [])

  return (
    <main className={`page ${styles.page}`}>
      <header className={styles.header}>
        <button type="button" onClick={onExit} className={`button ${styles.back}`}>
          <Icon name="arrowLeft" />
          Inicio
        </button>
        <div className={styles.intro}>
          <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
            Crea tu lección
          </h1>
          <p className={styles.lead}>
            Escribe tu propio contenido con el mismo formato que usan las lecciones de Conceptia y juégalo con sus
            piezas interactivas.
          </p>
          <a href="#subir" className={styles.skip}>
            <Icon name="upload" size={18} />
            Ir a «Sube tu lección»
          </a>
        </div>
      </header>

      <div className={styles.layout}>
        <CreatorGuide onDownloadTemplate={(kind) => downloadJson(lessonFileName(templates[kind]), templates[kind])} />
        <div id="subir" className={styles.side}>
          <LessonUploader customIds={customIds} onSave={onSave} onOpen={onOpen} />
          <CustomLessonList
            lessons={customLessons}
            onOpen={onOpen}
            onDownload={(lesson) => downloadJson(lessonFileName(lesson), lesson)}
            onRemove={onRemove}
          />
        </div>
      </div>
    </main>
  )
}

export default CreateContent
