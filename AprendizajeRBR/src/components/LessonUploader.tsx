import { useId, useState, type ChangeEvent, type DragEvent } from 'react'
import type { SaveCustomLessonResult } from '@/hooks'
import type { Lesson } from '@/types'
import Icon from './Icon'
import { checkLessonText, MAX_CUSTOM_LESSONS, MAX_FILE_BYTES, type CustomLessonCheck } from './customLessons'
import { subjectInfo } from './subjectInfo'
import styles from './LessonUploader.module.css'

const activityNames = { ordering: 'ordenar', 'fraction-composition': 'fracciones' } as const

type Saved = { lesson: Lesson; replaced: boolean }

interface LessonUploaderProps {
  /** Ids de las lecciones que el usuario ya guardó: subir una igual la reemplaza. */
  customIds: ReadonlySet<string>
  onSave: (lesson: Lesson) => SaveCustomLessonResult
  onOpen: (lessonId: string) => void
}

/** Sube una lección (archivo .json o texto pegado), la valida y la guarda en el navegador. */
function LessonUploader({ customIds, onSave, onOpen }: LessonUploaderProps) {
  const inputId = useId()
  const textId = useId()
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState<string | null>(null)
  const [check, setCheck] = useState<CustomLessonCheck | null>(null)
  const [saved, setSaved] = useState<Saved | null>(null)
  const [dragging, setDragging] = useState(false)

  function review(content: string) {
    setSaved(null)
    setCheck(checkLessonText(content))
  }

  async function loadFile(file: File) {
    setFileName(file.name)
    setSaved(null)
    if (!file.name.toLowerCase().endsWith('.json')) {
      setText('')
      setCheck({ ok: false, issues: [`«${file.name}» no es un archivo .json.`] })
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setText('')
      setCheck({ ok: false, issues: [`El archivo pesa más de ${MAX_FILE_BYTES / 1000} KB: una lección ocupa mucho menos.`] })
      return
    }
    const content = await file.text()
    setText(content)
    review(content)
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) void loadFile(file)
    // Permite volver a elegir el mismo archivo después de corregirlo.
    event.target.value = ''
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void loadFile(file)
  }

  function handleText(event: ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value)
    setFileName(null)
    setCheck(null)
    setSaved(null)
  }

  function save(lesson: Lesson) {
    const result = onSave(lesson)
    if (result.ok) {
      setSaved({ lesson, replaced: result.replaced })
      setCheck(null)
      setText('')
      setFileName(null)
    } else {
      setCheck({
        ok: false,
        issues: ['El navegador no permitió guardar (modo privado o almacenamiento lleno). Descarga tu archivo para no perderlo.'],
      })
    }
  }

  const reset = () => {
    setSaved(null)
    setCheck(null)
    setText('')
    setFileName(null)
  }

  const lesson = check?.ok ? check.lesson : null
  // Si la lección recién guardada se elimina desde la lista, su aviso ya no aplica.
  const savedLesson = saved && customIds.has(saved.lesson.id) ? saved : null
  const replaces = lesson !== null && customIds.has(lesson.id)
  const full = lesson !== null && !replaces && customIds.size >= MAX_CUSTOM_LESSONS

  return (
    <section className={styles.uploader} aria-labelledby={`${inputId}-titulo`}>
      <h2 id={`${inputId}-titulo`} className={styles.title}>
        Sube tu lección
      </h2>

      <label
        htmlFor={inputId}
        className={dragging ? `${styles.drop} ${styles.dropActive}` : styles.drop}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <Icon name="upload" size={28} />
        <span className={styles.dropText}>Elige un archivo .json o arrástralo aquí</span>
        {fileName && <span className={styles.fileName}>{fileName}</span>}
      </label>
      <input id={inputId} type="file" accept=".json,application/json" onChange={handleFile} className="srOnly" />

      <label htmlFor={textId} className={styles.label}>
        O pega el JSON de tu lección
      </label>
      <textarea
        id={textId}
        value={text}
        onChange={handleText}
        rows={8}
        spellCheck={false}
        placeholder='{ "id": "mi-leccion", "subject": "ciencias", … }'
        className={styles.textarea}
      />
      <button type="button" className="button buttonPrimary" onClick={() => review(text)}>
        <Icon name="check" />
        Revisar lección
      </button>

      <div aria-live="polite" className={styles.result}>
        {check && !check.ok && (
          <div className={`${styles.panel} ${styles.error}`}>
            <p className={styles.panelTitle}>
              {check.issues.length === 1 ? 'Hay 1 cosa por corregir' : `Hay ${check.issues.length} cosas por corregir`}
            </p>
            <ul className={styles.issues}>
              {check.issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        )}

        {lesson && (
          <div className={`${styles.panel} ${styles.ready}`}>
            <p className={styles.panelTitle}>Lista para guardar</p>
            <p className={styles.lessonName}>{lesson.title}</p>
            <p className={styles.meta}>
              {subjectInfo[lesson.subject].label} · {lesson.challenges.length}{' '}
              {lesson.challenges.length === 1 ? 'reto' : 'retos'}
              {lesson.engine === 'universal' && ` · actividad de ${activityNames[lesson.explore.data.type]}`}
            </p>
            {replaces && <p className={styles.warning}>Ya tienes una lección con el id «{lesson.id}»: se reemplazará.</p>}
            {full && (
              <p className={styles.warning}>
                Ya guardaste {MAX_CUSTOM_LESSONS} lecciones: elimina alguna para guardar esta.
              </p>
            )}
            <button type="button" className="button buttonPrimary" disabled={full} onClick={() => save(lesson)}>
              <Icon name="check" />
              {replaces ? 'Reemplazar en este navegador' : 'Guardar en este navegador'}
            </button>
          </div>
        )}

        {savedLesson && (
          <div className={`${styles.panel} ${styles.ready}`}>
            <p className={styles.panelTitle}>{savedLesson.replaced ? '¡Lección actualizada!' : '¡Lección guardada!'}</p>
            <p className={styles.meta}>
              «{savedLesson.lesson.title}» ya está en {subjectInfo[savedLesson.lesson.subject].label} con la etiqueta «Creada por
              ti».
            </p>
            <div className={styles.actions}>
              <button type="button" className="button buttonPrimary" onClick={() => onOpen(savedLesson.lesson.id)}>
                Abrir lección
                <Icon name="arrowRight" />
              </button>
              <button type="button" className="button" onClick={reset}>
                <Icon name="plus" />
                Subir otra
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default LessonUploader
