import type { RefObject } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

/** Sin preferencia de movimiento reducido: solo entonces se anima. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

/**
 * Entrada escalonada de los elementos con `data-reveal` dentro de `scope`.
 * Se repite cada vez que cambia algún valor de `dependencies` (p. ej., el paso).
 */
function useReveal(scope: RefObject<HTMLElement | null>, dependencies: unknown[] = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-reveal]', {
          y: 24,
          scale: 0.97,
          // `opacity` y no `autoAlpha`: con `visibility: hidden` no se podría mover el foco
          // al título del paso mientras dura la animación.
          opacity: 0,
          duration: 0.5,
          ease: 'back.out(1.6)',
          stagger: 0.07,
          // Sin estilos residuales: un `transform` fijo en un contenedor afectaría al arrastre.
          clearProps: 'transform,opacity',
        })
      })
      return () => mm.revert()
    },
    { scope, dependencies, revertOnUpdate: true },
  )
}

export default useReveal
