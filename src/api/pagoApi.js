import cliente from './cliente.js'
import { conClave } from './idempotencia.js'

export function listarPagos(signal) {
  return cliente.get('/pago', { signal })
}

export function listarPagosDeEstudiante(idEstudiante, signal) {
  return cliente.get('/pago', { params: { idEstudiante }, signal })
}

export function confirmarPago(idPago) {
  return cliente.post(`/pago/${idPago}/confirmacion`)
}

export function anularPago(idPago, motivo) {
  return cliente.post(`/pago/${idPago}/anulacion`, { motivo })
}

export function registrarPago({ idAlquiler, idMetodoPago, monto }, clave) {
  return cliente.post('/pago', { idAlquiler, idMetodoPago, monto }, conClave(clave))
}
