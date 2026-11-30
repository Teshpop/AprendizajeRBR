import { useMemo, useState } from 'react'
import { parseStoredCustomLessons } from '@/components'
import { useCustomLessons, useProgress } from '@/hooks'
import { lessons as builtInLessons } from '@/lessons'
import { CreateContent, Home, Lesson } from '@/pages'
import type { Subject } from '@/types'

// Navegación por estado: el MVP no usa router. La Home recuerda la materia abierta
// para volver a ella al salir de una lección; una lección abierta desde «Crea tu
// lección» vuelve a esa pantalla.
type HomeScreen = { name: 'home'; subject: Subject | null }
type CreateScreen = { name: 'create' }
type Screen = HomeScreen | CreateScreen | { name: 'lesson'; lessonId: string; returnTo: HomeScreen | CreateScreen }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home', subject: null })
  const { progress, recordChallenge, completeLesson } = useProgress()
  const { customLessons, saveCustomLesson, removeCustomLesson } = useCustomLessons(parseStoredCustomLessons)

  // Las lecciones propias se juegan igual que las del repositorio (motor universal).
  const lessons = useMemo(() => [...builtInLessons, ...customLessons], [customLessons])
  const customIds = useMemo(() => new Set(customLessons.map((lesson) => lesson.id)), [customLessons])

  if (screen.name === 'lesson') {
    return (
      <Lesson
        lesson={lessons.find((lesson) => lesson.id === screen.lessonId)}
        onChallengePassed={recordChallenge}
        onComplete={completeLesson}
        onExit={() => setScreen(screen.returnTo)}
      />
    )
  }

  if (screen.name === 'create') {
    return (
      <CreateContent
        customLessons={customLessons}
        onSave={saveCustomLesson}
        onRemove={removeCustomLesson}
        onOpen={(lessonId) => setScreen({ name: 'lesson', lessonId, returnTo: screen })}
        onExit={() => setScreen({ name: 'home', subject: null })}
      />
    )
  }

  return (
    <Home
      lessons={lessons}
      customIds={customIds}
      progress={progress}
      subject={screen.subject}
      onSelectSubject={(subject) => setScreen({ name: 'home', subject })}
      onSelectLesson={(lessonId) => setScreen({ name: 'lesson', lessonId, returnTo: screen })}
      onCreate={() => setScreen({ name: 'create' })}
    />
  )
}

export default App
