import cliente from './cliente.js'

export function listarCasilleros(signal) {
  return cliente.get('/casillero', { signal })
}

export function crearCasillero({ numero, idZona }) {
  return cliente.post('/casillero', { numero, idZona })
}

/** Aparta el casillero 5 minutos. Repetirlo no reinicia el tiempo. Solo el admin indica el estudiante. */
export function bloquearCasillero(idCasillero, idEstudiante) {
  return cliente.post(`/casillero/${idCasillero}/bloqueo`, idEstudiante && { idEstudiante })
}
