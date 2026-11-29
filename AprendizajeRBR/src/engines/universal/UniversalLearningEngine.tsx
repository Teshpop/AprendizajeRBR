import type { EngineProps, UniversalActivity } from '@/types'
import ActivityErrorBoundary from './ActivityErrorBoundary'
import ValidatedActivity from './ValidatedActivity'

/**
 * Motor universal (experimental): valida la actividad declarada en JSON y la
 * muestra aislada, de modo que un fallo no afecte al resto de la aplicación.
 */
function UniversalLearningEngine(props: EngineProps<UniversalActivity>) {
  return (
    <ActivityErrorBoundary onChange={props.onChange}>
      <ValidatedActivity {...props} />
    </ActivityErrorBoundary>
  )
}

export default UniversalLearningEngine
