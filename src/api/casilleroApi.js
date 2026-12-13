import cliente from './cliente.js'

export function listarCasilleros(signal) {
  return cliente.get('/casillero', { signal })
}

/** Lo deja fuera de servicio. Solo el admin, y solo si está libre. */
export function inhabilitarCasillero(idCasillero, motivo) {
  return cliente.post(`/casillero/${idCasillero}/inhabilitacion`, { motivo })
}

export function habilitarCasillero(idCasillero) {
  return cliente.post(`/casillero/${idCasillero}/habilitacion`)
}

/** Aparta el casillero 5 minutos. Repetirlo no reinicia el tiempo. Solo el admin indica el estudiante. */
export function bloquearCasillero(idCasillero, idEstudiante) {
  return cliente.post(`/casillero/${idCasillero}/bloqueo`, idEstudiante && { idEstudiante })
}
