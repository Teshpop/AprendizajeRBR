import type { Subject } from '@/types'
import type { IconName } from './Icon'
import type { IllustrationName } from './Illustration'

interface SubjectInfo {
  label: string
  /** Frase corta que presenta la materia en la Home. */
  tagline: string
  icon: IconName
  illustration: IllustrationName
}

/** Datos visuales de cada materia. Cada componente añade su propia clase de color. */
export const subjectInfo: Record<Subject, SubjectInfo> = {
  matematicas: {
    label: 'Matemáticas',
    tagline: 'Piezas, barras y números que encajan.',
    icon: 'fractions',
    illustration: 'fractions',
  },
  ingles: {
    label: 'Inglés',
    tagline: 'Arma frases moviendo cada parte.',
    icon: 'sentences',
    illustration: 'sentences',
  },
  ciencias: {
    label: 'Ciencias',
    tagline: 'Ordena los procesos de la naturaleza.',
    icon: 'atom',
    illustration: 'atom',
  },
  programacion: {
    label: 'Programación',
    tagline: 'Pon cada instrucción en su lugar.',
    icon: 'code',
    illustration: 'code',
  },
}

/** Orden en que se muestran las materias. */
export const subjectOrder: Subject[] = ['matematicas', 'ingles', 'ciencias', 'programacion']
