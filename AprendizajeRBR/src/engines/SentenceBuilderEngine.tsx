import { useState } from 'react'
import type { EngineProps, SentenceBuilderData } from '@/types'

// PROVISIONAL: lo reemplaza feature/engine-sentence-builder.
// No arrastra cláusulas ni valida el orden: solo simula resultados para probar la integración.
function SentenceBuilderEngine({ data, mode, locked, onChange }: EngineProps<SentenceBuilderData>) {
  const [simulated, setSimulated] = useState<boolean | null>(null)

  function simulate(correct: boolean) {
    setSimulated(correct)
    onChange({ ready: true, correct })
  }

  return (
    <div data-engine="sentence-builder" className="rounded-xl border-2 border-dashed border-slate-400 bg-white p-4">
      <p className="font-semibold">Motor provisional: sentence-builder</p>
      <p className="mt-2">Ranuras: {data.answer.length}</p>
      <p>
        Piezas: <span lang="en">{data.pieces.join(' · ')}</span>
      </p>
      {mode === 'challenge' && (
        <div className="mt-4 flex flex-wrap gap-2">
          {[true, false].map((correct) => (
            <button
              key={String(correct)}
              type="button"
              disabled={locked}
              aria-pressed={simulated === correct}
              onClick={() => simulate(correct)}
              className="min-h-11 rounded-lg border border-slate-400 px-4 aria-pressed:bg-slate-200 disabled:opacity-50"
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
