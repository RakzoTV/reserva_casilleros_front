import cliente from './cliente.js'

export function listarEstantes(signal) {
  return cliente.get('/estante', { signal })
}
