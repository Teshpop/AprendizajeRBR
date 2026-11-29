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
  // Átomo sobre un disco claro, para que se distinga sobre cualquier fondo.
  atom: (
    <>
      <circle cx="108" cy="18" r="7" style={fill('var(--color-accent)')} />
      <circle cx="60" cy="60" r="48" fill="#fff" />
      <g fill="none" strokeWidth={5}>
        <ellipse cx="60" cy="60" rx="40" ry="15" style={{ stroke: 'var(--color-math)' }} />
        <ellipse cx="60" cy="60" rx="40" ry="15" transform="rotate(60 60 60)" style={{ stroke: 'var(--color-english)' }} />
        <ellipse cx="60" cy="60" rx="40" ry="15" transform="rotate(120 60 60)" style={{ stroke: 'var(--color-science)' }} />
      </g>
      <circle cx="60" cy="60" r="13" style={fill('var(--color-accent)')} />
      <circle cx="100" cy="60" r="7" style={fill('var(--color-error)')} />
      <circle cx="40" cy="25.4" r="7" style={fill('var(--color-hint)')} />
      <circle cx="40" cy="94.6" r="7" style={fill('var(--frac-8)')} />
      {shine(55, 54, 6, 3)}
      {shine(36, 36, 12, 5)}
      <circle cx="14" cy="102" r="6" fill="#fff" opacity={0.8} />
    </>
  ),
  // Ventana de un editor: líneas de código sangradas.
  code: (
    <>
      <circle cx="108" cy="16" r="7" style={fill('var(--color-accent)')} />
      <rect x="10" y="22" width="100" height="80" rx="18" fill="#fff" />
      <path d="M10 44 V40 A18 18 0 0 1 28 22 H92 A18 18 0 0 1 110 40 V44 Z" style={fill('var(--color-text)')} />
      <circle cx="27" cy="33" r="4" style={fill('var(--color-error)')} />
      <circle cx="40" cy="33" r="4" style={fill('var(--color-hint)')} />
      <circle cx="53" cy="33" r="4" style={fill('var(--color-success)')} />
      <rect x="23" y="53" width="38" height="8" rx="4" style={fill('var(--color-programming)')} />
      <rect x="35" y="67" width="50" height="8" rx="4" style={fill('var(--color-math)')} />
      <rect x="35" y="81" width="30" height="8" rx="4" style={fill('var(--color-english)')} />
      <rect x="71" y="81" width="22" height="8" rx="4" style={fill('var(--color-hint)')} />
      {shine(26, 56, 8, 3)}
      <circle cx="14" cy="108" r="6" fill="#fff" opacity={0.8} />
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
