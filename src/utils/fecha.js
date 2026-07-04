// El backend guarda y devuelve las fechas en UTC (LocalDateTime sin offset, ej:
// "2026-06-19T18:45:35"). Si se lo pasamos directo a `new Date(...)`, JS lo
// interpreta como hora LOCAL del navegador en vez de UTC, y la fecha queda
// desfasada (en Argentina, 3hs adelantada/atrasada según el caso).
// Esta función fuerza la interpretación correcta como UTC antes de convertir
// a la hora local del usuario.

export function parseFechaUTC(isoString) {
  if (!isoString) return null
  const tieneOffset = /Z$|[+-]\d{2}:\d{2}$/.test(isoString)
  return new Date(tieneOffset ? isoString : `${isoString}Z`)
}

export function formatFechaHora(isoString, locale = 'es-AR') {
  const fecha = parseFechaUTC(isoString)
  return fecha ? fecha.toLocaleString(locale) : '-'
}

export function formatFecha(isoString, locale = 'es-AR') {
  const fecha = parseFechaUTC(isoString)
  return fecha ? fecha.toLocaleDateString(locale) : '-'
}

export function formatHora(isoString, locale = 'es-AR') {
  const fecha = parseFechaUTC(isoString)
  return fecha ? fecha.toLocaleString(locale, { hour: '2-digit', minute: '2-digit' }) : ''
}
