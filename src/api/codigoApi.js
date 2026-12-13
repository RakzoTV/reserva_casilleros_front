import cliente from './cliente.js'

/** Devuelve el pago al que pertenece el código. */
export function buscarCodigo(valor) {
  return cliente.get(`/codigo/${encodeURIComponent(valor)}`)
}

export function entregarCandado(valor) {
  return cliente.post(`/codigo/${encodeURIComponent(valor)}/entrega`)
}
