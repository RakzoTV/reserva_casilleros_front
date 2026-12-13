import cliente from './cliente.js'

export function activarMetodoPago(idMetodoPago, activo) {
  return cliente.patch(`/metodopago/${idMetodoPago}`, { activo })
}

/** El admin recibe todos; el estudiante, solo los activos. */
export function listarMetodosPago(signal) {
  return cliente.get('/metodopago', { signal })
}
