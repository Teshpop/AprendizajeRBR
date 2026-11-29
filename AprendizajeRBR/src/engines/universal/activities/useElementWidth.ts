import { useCallback, useState } from 'react'

/** Mide el ancho de un elemento y lo actualiza al cambiar el tamaño de la pantalla. */
export function useElementWidth() {
  const [width, setWidth] = useState(0)
  const ref = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}
