import { lessons } from '@/lessons'
import type { Subject } from '@/types'

// Vista mínima del setup: la pantalla definitiva se hace en feature/home-summary-progress.
const subjects: Record<Subject, { label: string; className: string }> = {
  matematicas: { label: 'Matemáticas', className: 'border-math bg-math-soft text-math' },
  ingles: { label: 'Inglés', className: 'border-english bg-english-soft text-english' },
}

interface HomeProps {
  onSelectLesson: (lessonId: string) => void
}

function Home({ onSelectLesson }: HomeProps) {
  return (
    <main className="mx-auto max-w-3xl p-4 md:p-8">
      <h1 className="text-3xl font-bold">Conceptia</h1>
      <p className="mt-2">Elige una lección.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <button
              type="button"
              onClick={() => onSelectLesson(lesson.id)}
              className={`h-full min-h-24 w-full rounded-xl border-2 p-4 text-left ${subjects[lesson.subject].className}`}
            >
              <span className="block text-sm font-semibold">{subjects[lesson.subject].label}</span>
              <span className="block text-xl font-bold text-slate-900">{lesson.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default Home
