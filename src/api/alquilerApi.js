import cliente from './cliente.js'
import { conClave } from './idempotencia.js'

/** Solo el admin indica el estudiante: en ese caso se cobra en caja y se entrega el candado. */
export function crearAlquiler({ idCasillero, idMetodoPago, idEstudiante }, clave) {
  return cliente.post('/alquiler', { idCasillero, idMetodoPago, idEstudiante }, conClave(clave))
}

export function listarAlquileres(signal) {
  return cliente.get('/alquiler', { signal })
}

export function obtenerAlquiler(idAlquiler, signal) {
  return cliente.get(`/alquiler/${idAlquiler}`, { signal })
}

export function liberarAlquiler(idAlquiler, motivo) {
  return cliente.post(`/alquiler/${idAlquiler}/liberacion`, { motivo })
}

export function obtenerMiAlquiler(signal) {
  return cliente.get('/alquiler/mio', { signal })
}

export function obtenerDeuda(idAlquiler, signal) {
  return cliente.get(`/alquiler/${idAlquiler}/deuda`, { signal })
}
