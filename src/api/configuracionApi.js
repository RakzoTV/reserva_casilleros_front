import cliente from './cliente.js'

/** { montoMora, precioCandado } */
export function obtenerConfiguracion(signal) {
  return cliente.get('/configuracioncobro', { signal })
}

export function guardarConfiguracion({ montoMora, precioCandado }) {
  return cliente.put('/configuracioncobro', { montoMora, precioCandado })
}
