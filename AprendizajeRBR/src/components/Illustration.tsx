import type { ReactNode, Ref } from 'react'

// Brillo de arcilla: una elipse blanca translúcida arriba a la izquierda de cada forma.
const shine = (cx: number, cy: number, rx: number, ry: number) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={0.35} transform={`rotate(-30 ${cx} ${cy})`} />
)

const fill = (color: string) => ({ fill: color })

const illustrations = {
  // Pizza de fracciones: 1/2, 1/4 y dos octavos.
  fractions: (
    <>
      <circle cx="104" cy="20" r="9" style={fill('var(--color-accent)')} />
      <circle cx="14" cy="102" r="6" fill="#fff" opacity={0.8} />
      <g stroke="#fff" strokeWidth={4} strokeLinejoin="round">
        <path d="M60 60 L60 16 A44 44 0 0 1 60 104 Z" style={fill('var(--frac-2)')} />
        <path d="M60 60 L60 104 A44 44 0 0 1 16 60 Z" style={fill('var(--frac-4)')} />
        <path d="M60 60 L16 60 A44 44 0 0 1 28.89 28.89 Z" style={fill('var(--frac-8)')} />
        <path d="M60 60 L28.89 28.89 A44 44 0 0 1 60 16 Z" style={fill('var(--frac-6)')} />
      </g>
      {shine(42, 34, 14, 6)}
      {shine(78, 40, 8, 4)}
    </>
  ),
  // Dos globos de diálogo.
  sentences: (
    <>
      <circle cx="108" cy="18" r="7" style={fill('var(--color-accent)')} />
      <path d="M28 56 L22 78 L46 58 Z" style={fill('var(--color-english)')} />
      <rect x="10" y="14" width="78" height="46" rx="20" style={fill('var(--color-english)')} />
      <rect x="25" y="29" width="46" height="7" rx="3.5" fill="#fff" />
      <rect x="25" y="42" width="28" height="7" rx="3.5" fill="#fff" />
      {shine(30, 22, 12, 5)}
      <path d="M92 98 L100 116 L78 100 Z" style={fill('var(--color-math)')} />
      <rect x="36" y="62" width="74" height="40" rx="20" style={fill('var(--color-math)')} />
      <rect x="51" y="75" width="42" height="7" rx="3.5" fill="#fff" />
      <rect x="51" y="87" width="24" height="7" rx="3.5" fill="#fff" opacity={0.75} />
      {shine(54, 68, 10, 4)}
    </>
  ),
  // Medalla para el Resumen.
  medal: (
    <>
      <path d="M44 72 L32 114 L47 106 L55 118 L63 80 Z" style={fill('var(--color-math)')} />
      <path d="M76 72 L88 114 L73 106 L65 118 L57 80 Z" style={fill('var(--color-error)')} />
      <circle cx="60" cy="52" r="38" style={fill('var(--color-hint)')} />
      <circle cx="60" cy="52" r="28" style={fill('var(--color-accent)')} />
      <path
        d="M60 32 L65 45.12 L79.02 45.82 L68.08 54.63 L71.76 68.18 L60 60.5 L48.24 68.18 L51.92 54.63 L40.98 45.82 L55 45.12 Z"
        fill="#fff"
        strokeLinejoin="round"
      />
      {shine(42, 30, 12, 5)}
      <circle cx="16" cy="24" r="6" fill="#fff" opacity={0.8} />
      <circle cx="104" cy="96" r="8" style={fill('var(--color-english)')} />
    </>
  ),
} satisfies Record<string, ReactNode>

export type IllustrationName = keyof typeof illustrations

interface IllustrationProps {
  name: IllustrationName
  className?: string
  ref?: Ref<SVGSVGElement>
}

/** Ilustración decorativa en SVG; escala al ancho de su contenedor. */
function Illustration({ name, className, ref }: IllustrationProps) {
  return (
    <svg ref={ref} viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={className}>
      {illustrations[name]}
    </svg>
  )
}

export default Illustration
