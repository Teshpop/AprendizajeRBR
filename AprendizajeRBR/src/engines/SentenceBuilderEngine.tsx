import { useState } from 'react'
import type { EngineProps, SentenceBuilderData } from '@/types'
import styles from './SentenceBuilderEngine.module.css'

// PROVISIONAL: lo reemplaza feature/engine-sentence-builder.
// No arrastra cláusulas ni valida el orden: solo simula resultados para probar la integración.
function SentenceBuilderEngine({ data, mode, locked, onChange }: EngineProps<SentenceBuilderData>) {
  const [simulated, setSimulated] = useState<boolean | null>(null)

  function simulate(correct: boolean) {
    setSimulated(correct)
    onChange({ ready: true, correct })
  }

  return (
    <div data-engine="sentence-builder" className={styles.panel}>
      <p className={styles.heading}>Motor provisional: sentence-builder</p>
      <p className={styles.slots}>Ranuras: {data.answer.length}</p>
      <p>
        Piezas: <span lang="en">{data.pieces.join(' · ')}</span>
      </p>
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

export default SentenceBuilderEngine
