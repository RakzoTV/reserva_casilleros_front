import cliente from './cliente.js'

export function listarEstudiantes(signal) {
  return cliente.get('/estudiante', { signal })
}

/** Devuelve el estudiante creado. Lo usan el registro público y el admin. */
export function registrarEstudiante(datos) {
  return cliente.post('/estudiante', datos)
}
