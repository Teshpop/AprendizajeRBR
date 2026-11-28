import { useMemo, type ReactElement } from 'react'
import type { EngineProps, UniversalActivity } from '@/types'
import FractionCompositionActivity from './activities/FractionCompositionActivity'
import OrderingActivity from './activities/OrderingActivity'
import ConfigError from './ConfigError'
import { validateActivity } from './schema/validateActivity'

/**
 * Valida `data` y elige la actividad. El `switch` es cerrado: el tipo de retorno
 * obliga a cubrir todos los tipos de actividad.
 */
function ValidatedActivity({ data, ...props }: EngineProps<UniversalActivity>): ReactElement {
  // En la exploración no se evalúa, así que no se exige que haya solución.
  const requireSolution = props.mode === 'challenge'
  const result = useMemo(() => validateActivity(data, { requireSolution }), [data, requireSolution])

  if (!result.ok) return <ConfigError issues={result.issues} />

  const { activity } = result
  switch (activity.type) {
    case 'ordering':
      return <OrderingActivity {...props} data={activity} />
    case 'fraction-composition':
      return <FractionCompositionActivity {...props} data={activity} />
  }
}

export default ValidatedActivity
