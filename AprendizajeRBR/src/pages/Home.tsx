import { useEffect, useId, useRef, useState } from 'react'
import { Icon, Illustration, LessonCard, SubjectCard, subjectInfo, subjectOrder } from '@/components'
import { useReveal } from '@/hooks'
import type { Lesson, ProgressMap, Subject } from '@/types'
import styles from './Home.module.css'

const subjectClasses: Record<Subject, string> = {
  matematicas: styles.math,
  ingles: styles.english,
  ciencias: styles.science,
  programacion: styles.programming,
}

const countCompleted = (list: Lesson[], progress: ProgressMap) =>
  list.filter((lesson) => progress[lesson.id]?.completed).length

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

interface HomeProps {
  /** Lecciones del repositorio y las que creó el usuario. */
  lessons: Lesson[]
  /** Ids de las lecciones creadas por el usuario. */
  customIds: ReadonlySet<string>
  progress: ProgressMap
  /** Materia abierta; `null` muestra la lista de materias. */
  subject: Subject | null
  onSelectSubject: (subject: Subject | null) => void
  onSelectLesson: (lessonId: string) => void
  onCreate: () => void
}

function Home({ lessons, customIds, progress, subject, onSelectSubject, onSelectLesson, onCreate }: HomeProps) {
  const homeRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  // `undefined` hasta el primer efecto: distingue el montaje inicial de un cambio de vista.
  const previousSubjectRef = useRef<Subject | null | undefined>(undefined)
  const progressId = useId()
  // Una lección abierta a la vez. Se guarda con su materia para que al cambiar de
  // materia todas aparezcan cerradas.
  const [openLesson, setOpenLesson] = useState<{ subject: Subject; id: string } | null>(null)
  const openLessonId = openLesson?.subject === subject ? openLesson.id : null

  const getLessonsBySubject = (item: Subject) => lessons.filter((lesson) => lesson.subject === item)
  const completed = countCompleted(lessons, progress)
  const subjects = subjectOrder.filter((item) => getLessonsBySubject(item).length > 0)

  useReveal(homeRef, [subject])

  // Al cambiar de vista, el botón pulsado desaparece: el foco pasa al nuevo título.
  useEffect(() => {
    const previous = previousSubjectRef.current
    previousSubjectRef.current = subject
    if (previous === subject || (previous === undefined && subject === null)) return
    headingRef.current?.focus()
  }, [subject])

  return (
    <main ref={homeRef} className={`page ${styles.home}`}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span aria-hidden="true" className={styles.brandMark}>
            <Icon name="book" size={26} />
          </span>
          <div>
            <h1 className={styles.title}>Conceptia</h1>
            <p className={styles.intro}>Aprende tocando, no leyendo.</p>
          </div>
        </div>
        <div className={styles.overall}>
          <label htmlFor={progressId} className={styles.overallLabel}>
            {completed} de {plural(lessons.length, 'lección completada', 'lecciones completadas')}
          </label>
          <progress id={progressId} value={completed} max={lessons.length} className={styles.bar} />
        </div>
      </header>

      {subject === null ? (
        <section className={styles.section}>
          <h2 ref={headingRef} tabIndex={-1} className={styles.sectionTitle}>
            Elige una materia
          </h2>
          <ul className={styles.subjectList}>
            {subjects.map((item) => {
              const subjectLessons = getLessonsBySubject(item)
              return (
                <li key={item} data-reveal className={styles.item}>
                  <SubjectCard
                    subject={item}
                    lessonCount={subjectLessons.length}
                    completedCount={countCompleted(subjectLessons, progress)}
                    onSelect={() => onSelectSubject(item)}
                  />
                </li>
              )
            })}
          </ul>
          <div data-reveal className={styles.create}>
            <span aria-hidden="true" className={styles.createIcon}>
              <Icon name="plus" size={26} />
            </span>
            <div className={styles.createText}>
              <p className={styles.createTitle}>¿Quieres enseñar algo?</p>
              <p className={styles.createLead}>Crea tu propia lección con nuestra guía y juégala aquí mismo.</p>
            </div>
            <button type="button" onClick={onCreate} className={`button buttonPrimary ${styles.createAction}`}>
              Crea tu lección
              <Icon name="arrowRight" />
            </button>
          </div>
        </section>
      ) : (
        <section className={`${styles.section} ${styles.subjectView} ${subjectClasses[subject]}`}>
          <div data-reveal className={styles.banner}>
            <button type="button" onClick={() => onSelectSubject(null)} className={`button ${styles.back}`}>
              <Icon name="arrowLeft" />
              Materias
            </button>
            <Illustration name={subjectInfo[subject].illustration} className={styles.bannerArt} />
            <div className={styles.bannerText}>
              <h2 ref={headingRef} tabIndex={-1} className={styles.bannerTitle}>
                {subjectInfo[subject].label}
              </h2>
              <p className={styles.bannerTagline}>{subjectInfo[subject].tagline}</p>
              <p className={styles.chip}>
                {plural(getLessonsBySubject(subject).length, 'lección disponible', 'lecciones disponibles')}
              </p>
            </div>
          </div>
          {/* En escritorio la lista se desplaza dentro de su contenedor: así no alarga
              la página ni estira el banner de la izquierda. */}
          <div className={styles.lessonPanel}>
            <ul aria-label={`Lecciones de ${subjectInfo[subject].label}`} className={styles.lessonList}>
              {getLessonsBySubject(subject).map((lesson) => (
                <li key={lesson.id} data-reveal className={styles.item}>
                  <LessonCard
                    lesson={lesson}
                    progress={progress[lesson.id]}
                    custom={customIds.has(lesson.id)}
                    expanded={openLessonId === lesson.id}
                    onToggle={() => setOpenLesson(openLessonId === lesson.id ? null : { subject, id: lesson.id })}
                    onSelect={() => onSelectLesson(lesson.id)}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <p className={styles.soon}>
        Próximamente: más materias y lecciones
      </p>
    </main>
  )
}

export default Home
