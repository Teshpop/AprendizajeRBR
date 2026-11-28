import { useState } from 'react'
import { Home, Lesson } from '@/pages'

// Navegación por estado: el MVP no usa router.
type Screen = { name: 'home' } | { name: 'lesson'; lessonId: string }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  if (screen.name === 'lesson') {
    return <Lesson lessonId={screen.lessonId} onExit={() => setScreen({ name: 'home' })} />
  }

  return <Home onSelectLesson={(lessonId) => setScreen({ name: 'lesson', lessonId })} />
}

export default App
