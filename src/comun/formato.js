const monto = new Intl.NumberFormat('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const corta = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'long' })
const completa = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'long', year: 'numeric' })
const fecha = new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long' })

/** 40 -> "40,00 Bs" */
export function bolivianos(valor) {
  return `${monto.format(valor)} Bs`
}

/** "2026-12-15T23:59:59" o "2026-12-15" -> "martes, 15 de diciembre". El backend ya envía la hora de Bolivia. */
export function dia(valor) {
  return fecha.format(aFecha(valor))
}

/** "15 de diciembre" */
export function diaCorto(valor) {
  return corta.format(aFecha(valor))
}

/** "15 de diciembre de 2026" */
export function diaCompleto(valor) {
  return completa.format(aFecha(valor))
}

export function aFecha(valor) {
  return new Date(valor.length === 10 ? `${valor}T00:00:00` : valor)
}

/** 85.5 -> "85,50", para escribirlo en un campo */
export function montoEditable(valor) {
  return valor.toFixed(2).replace('.', ',')
}

/** Acepta coma o punto y hasta 2 decimales; si no se entiende, devuelve null */
export function leerMonto(texto) {
  const limpio = texto.trim().replace(',', '.')
  return /^\d{1,8}(\.\d{1,2})?$/.test(limpio) ? Number(limpio) : null
}

/** Para buscar sin distinguir mayúsculas ni tildes */
export function sinTildes(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/** 95 -> "1:35" */
export function minutos(segundos) {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
}
