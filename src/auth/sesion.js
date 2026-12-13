import { useSyncExternalStore } from 'react'

// { token, usuario } o null. Se guarda en el navegador para que recargar no cierre la sesión.
const CLAVE = 'casilleros.sesion'
const oyentes = new Set()
let actual = leer()

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE))
  } catch {
    return null
  }
}

function avisar() {
  oyentes.forEach((oyente) => oyente())
}

// Cerrar sesión en una pestaña la cierra en las demás
window.addEventListener('storage', (evento) => {
  if (evento.key === CLAVE || evento.key === null) {
    actual = leer()
    avisar()
  }
})

function suscribir(oyente) {
  oyentes.add(oyente)
  return () => oyentes.delete(oyente)
}

export function obtenerSesion() {
  return actual
}

export function guardarSesion(sesion) {
  actual = sesion
  localStorage.setItem(CLAVE, JSON.stringify(sesion))
  avisar()
}

export function cerrarSesion() {
  actual = null
  localStorage.removeItem(CLAVE)
  avisar()
}

export function useSesion() {
  const sesion = useSyncExternalStore(suscribir, obtenerSesion)
  return {
    usuario: sesion?.usuario ?? null,
    esAdmin: sesion?.usuario.rol === 'ADMIN',
  }
}
