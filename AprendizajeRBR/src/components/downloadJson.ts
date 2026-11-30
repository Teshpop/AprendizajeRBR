/** Descarga `data` como archivo JSON con sangría, sin pasar por ningún servidor. */
export function downloadJson(fileName: string, data: unknown) {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  // Revocar en el mismo instante del clic cancela la descarga en algunos navegadores.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
