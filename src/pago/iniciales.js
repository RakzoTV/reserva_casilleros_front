/** Ids de los pagos iniciales: el primero de cada alquiler. Necesita la lista completa de sus pagos. */
export function idsIniciales(pagos) {
  const primeros = new Map()
  for (const p of pagos) primeros.set(p.idAlquiler, Math.min(p.idPago, primeros.get(p.idAlquiler) ?? Infinity))
  return new Set(primeros.values())
}
