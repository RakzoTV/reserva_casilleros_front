// Último casillero que este usuario apartó. El mapa solo dice BLOQUEADO, sin decir por quién:
// con esto puede volver a su pago. Si ya venció o no era suyo, el backend lo rechaza.
let id = null

export function recordarApartado(idCasillero) {
  id = idCasillero
}

export function esMiApartado(idCasillero) {
  return id === idCasillero
}
