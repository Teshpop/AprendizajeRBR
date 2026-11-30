// Reglas pedagógicas de una lección universal. El esquema (`validateActivity`) dice si
// una actividad se puede dibujar; estas reglas dicen si se puede leer y resolver bien.
// Las usan las pruebas del repositorio y la validación del contenido que suben los usuarios.
import { sum, toRatio } from '@/engines/fractions/fractionMath'
import type { Fraction, UniversalActivity } from '@/types'

export const MAX_TEXT_LENGTH = 80
/** Denominadores con color propio en las barras. */
export const LEGIBLE_DENOMINATORS = [1, 2, 3, 4, 6, 8, 12]

/** Recibe actividades ya validadas: la de exploración y las de los retos. */
export function getPedagogicalIssues(activities: UniversalActivity[]): string[] {
  const issues: string[] = []
  if (new Set(activities.map((activity) => activity.type)).size > 1) {
    issues.push('la exploración y los retos usan tipos de actividad distintos')
  }
  for (const activity of activities) {
    if (activity.type === 'ordering') {
      if (activity.validation.answer.length < 2) issues.push('hay menos de 2 ranuras')
      if (activity.elements.some((element) => element.text.length > MAX_TEXT_LENGTH)) {
        issues.push(`hay textos de más de ${MAX_TEXT_LENGTH} caracteres`)
      }
    } else {
      const pieces: Fraction[] = activity.elements.map((element) => element.fraction)
      const { target } = activity.validation
      if (toRatio(target) > 2) issues.push('la meta vale más de 2')
      if (toRatio(sum(pieces)) > 3) issues.push('las piezas suman más de 3')
      if ([...pieces, target].some(({ den }) => !LEGIBLE_DENOMINATORS.includes(den))) {
        issues.push('hay denominadores sin color propio')
      }
    }
  }
  return issues
}
