import cliente from './cliente.js'

export function listarZonas(signal) {
  return cliente.get('/zona', { signal })
}

export function cambiarPrecioZona(idZona, precioMensual) {
  return cliente.patch(`/zona/${idZona}`, { precioMensual })
}
