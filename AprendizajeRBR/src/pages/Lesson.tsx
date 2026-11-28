import { EngineView } from '@/engines'
import { lessons } from '@/lessons'

// Vista mínima del setup: muestra el engine en modo exploración.
// feature/lesson-shell la sustituye por LessonShell y feature/home-summary-progress
// conecta el progreso.
interface LessonProps {
  lessonId: string
  onExit: () => void
}

function Lesson({ lessonId, onExit }: LessonProps) {
  const lesson = lessons.find((item) => item.id === lessonId)

  return (
    <main className="mx-auto max-w-3xl p-4 md:p-8">
      <button type="button" onClick={onExit} className="min-h-11 rounded-lg border border-slate-400 bg-white px-4">
        ← Inicio
      </button>
      {lesson ? (
        <>
          <h1 className="mt-4 text-2xl font-bold">{lesson.title}</h1>
          <p className="mt-2">{lesson.hook}</p>
          <p className="mt-4 mb-2 font-semibold">{lesson.explore.instructions}</p>
          <EngineView
            key={lesson.id}
            lesson={lesson}
            mode="explore"
            challengeIndex={0}
            locked={false}
            onChange={() => {}}
          />
        </>
      ) : (
        <p className="mt-4">No encontramos esa lección.</p>
      )}
    </main>
  )
}

export default Lesson
