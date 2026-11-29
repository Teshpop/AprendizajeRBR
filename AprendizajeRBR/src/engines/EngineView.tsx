import type { ReactElement } from 'react'
import type { EngineViewProps } from '@/types'
import FractionBarsEngine from './fractions/FractionBarsEngine'
import SentenceBuilderEngine from './sentences/SentenceBuilderEngine'
import UniversalLearningEngine from './universal/UniversalLearningEngine'

/**
 * Registro de engines. El tipo de retorno obliga a cubrir todos los engines
 * declarados en `Lesson`.
 */
function EngineView({ lesson, mode, challengeIndex, locked, onChange }: EngineViewProps): ReactElement {
  const shared = { mode, locked, onChange }

  switch (lesson.engine) {
    case 'fraction-bars': {
      const { data } = mode === 'explore' ? lesson.explore : lesson.challenges[challengeIndex]
      return <FractionBarsEngine {...shared} data={data} />
    }
    case 'sentence-builder': {
      const { data } = mode === 'explore' ? lesson.explore : lesson.challenges[challengeIndex]
      return <SentenceBuilderEngine {...shared} data={data} />
    }
    case 'universal': {
      const { data } = mode === 'explore' ? lesson.explore : lesson.challenges[challengeIndex]
      return <UniversalLearningEngine {...shared} data={data} />
    }
  }
}

export default EngineView
