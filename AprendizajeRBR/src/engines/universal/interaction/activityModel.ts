import type { Board, ZoneSpec } from '@/engines/universal/board/board'
import type { EngineState, UniversalActivity } from '@/types'
import type { ZoneOrientation } from './zoneNavigator'

/**
 * Lo que cada tipo de actividad aporta a la infraestructura compartida: sus zonas,
 * su validación y los nombres que usan los anuncios. Son funciones puras.
 */
export interface ActivityModel<TActivity extends UniversalActivity> {
  zones: (activity: TActivity) => ZoneSpec[]
  /** `correct` implica siempre `ready`. */
  evaluate: (activity: TActivity, board: Board) => EngineState
  /** Nombre de una pieza dentro de una frase, p. ej. «Evaporación» o «la pieza 1/4». */
  describePiece: (activity: TActivity, id: string) => string
  /** Nombre de una zona de respuesta, p. ej. «la ranura 2 de 3» o «tu barra». */
  zoneName: (activity: TActivity, zone: number) => string
  /** Disposición de las zonas: decide qué flechas las recorren con el teclado. */
  orientation: (activity: TActivity) => ZoneOrientation
  /** Instrucciones de teclado para lectores de pantalla; describen esa disposición. */
  instructions: (activity: TActivity) => string
}
