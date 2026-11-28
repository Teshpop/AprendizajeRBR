import { useState } from 'react'
import { useProgress } from '@/hooks'
import { Home, Lesson } from '@/pages'
import type { Subject } from '@/types'

// Navegación por estado: el MVP no usa router. La Home recuerda la materia abierta
// para volver a ella al salir de una lección.
type Screen = { name: 'home'; subject: Subject | null } | { name: 'lesson'; lessonId: string; subject: Subject }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home', subject: null })
  const { progress, recordChallenge, completeLesson } = useProgress()

  if (screen.name === 'lesson') {
    return (
      <Lesson
        lessonId={screen.lessonId}
        onChallengePassed={recordChallenge}
        onComplete={completeLesson}
        onExit={() => setScreen({ name: 'home', subject: screen.subject })}
      />
    )
  }

  return (
    <Home
      progress={progress}
      subject={screen.subject}
      onSelectSubject={(subject) => setScreen({ name: 'home', subject })}
      onSelectLesson={(lessonId) =>
        screen.subject && setScreen({ name: 'lesson', lessonId, subject: screen.subject })
      }
    />
  )
}

export default App
