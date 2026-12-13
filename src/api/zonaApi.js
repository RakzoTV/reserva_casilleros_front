import cliente from './cliente.js'

export function listarZonas(signal) {
  return cliente.get('/zona', { signal })
}

export function crearZona({ nombre, precioMensual }) {
  return cliente.post('/zona', { nombre, precioMensual })
}

export function cambiarPrecioZona(idZona, precioMensual) {
  return cliente.patch(`/zona/${idZona}`, { precioMensual })
}
