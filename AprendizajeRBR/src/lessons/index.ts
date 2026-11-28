// Barrel + lista de lecciones: importa cada JSON y agrégalo a `lessons`.
import type { Lesson } from '@/types'
import firstConditional from './first-conditional.json'
import fractions from './fractions.json'

// Al importar un JSON, `engine` se tipa como `string`, por eso se aplica el tipo aquí.
// La forma real de cada lección se comprueba en lessons.test.ts.
export const lessons = [fractions, firstConditional] as Lesson[]
