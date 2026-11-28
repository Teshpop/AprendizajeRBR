import { useState } from 'react'
import type { EngineProps, FractionBarsData } from '@/types'
import styles from './FractionBarsEngine.module.css'

// PROVISIONAL: lo reemplaza feature/engine-fraction-bars.
// No arrastra piezas ni suma fracciones: solo simula resultados para probar la integración.
function FractionBarsEngine({ data, mode, locked, onChange }: EngineProps<FractionBarsData>) {
  const [simulated, setSimulated] = useState<boolean | null>(null)

  function simulate(correct: boolean) {
    setSimulated(correct)
    onChange({ ready: true, correct })
  }

  return (
    <div data-engine="fraction-bars" className={styles.panel}>
      <p className={styles.heading}>Motor provisional: fraction-bars</p>
      <p className={styles.target}>
        Meta: {data.target.num}/{data.target.den}
      </p>
      <p>Piezas: {data.pieces.map(({ num, den }) => `${num}/${den}`).join(' · ')}</p>
      {mode === 'challenge' && (
        <div className={styles.actions}>
          {[true, false].map((correct) => (
            <button
              key={String(correct)}
              type="button"
              disabled={locked}
              aria-pressed={simulated === correct}
              onClick={() => simulate(correct)}
              className="button"
            >
              {correct ? 'Simular correcta' : 'Simular incorrecta'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default FractionBarsEngine
