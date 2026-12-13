import cliente from './cliente.js'

/** Devuelve { token, usuario } */
export function iniciarSesion({ correo, password }) {
  return cliente.post('/auth/login', { correo, password })
}
