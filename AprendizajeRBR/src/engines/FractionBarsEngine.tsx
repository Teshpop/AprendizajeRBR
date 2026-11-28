import { useState } from 'react'
import type { EngineProps, FractionBarsData } from '@/types'

// PROVISIONAL: lo reemplaza feature/engine-fraction-bars.
// No arrastra piezas ni suma fracciones: solo simula resultados para probar la integración.
function FractionBarsEngine({ data, mode, locked, onChange }: EngineProps<FractionBarsData>) {
  const [simulated, setSimulated] = useState<boolean | null>(null)

  function simulate(correct: boolean) {
    setSimulated(correct)
    onChange({ ready: true, correct })
  }

  return (
    <div data-engine="fraction-bars" className="rounded-xl border-2 border-dashed border-slate-400 bg-white p-4">
      <p className="font-semibold">Motor provisional: fraction-bars</p>
      <p className="mt-2">
        Meta: {data.target.num}/{data.target.den}
      </p>
      <p>Piezas: {data.pieces.map(({ num, den }) => `${num}/${den}`).join(' · ')}</p>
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

export default FractionBarsEngine
