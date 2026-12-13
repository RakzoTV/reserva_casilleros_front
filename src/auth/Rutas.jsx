import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSesion } from './sesion.js'

export function RequiereSesion() {
  const { usuario } = useSesion()
  const lugar = useLocation()
  return usuario ? <Outlet /> : <Navigate to="/entrar" state={{ desde: lugar.pathname }} replace />
}

export function SoloSinSesion() {
  const { usuario } = useSesion()
  const lugar = useLocation()
  return usuario ? <Navigate to={lugar.state?.desde ?? '/'} replace /> : <Outlet />
}

export function SoloAdmin() {
  const { esAdmin } = useSesion()
  return esAdmin ? <Outlet /> : <Navigate to="/" replace />
}

export function SoloEstudiante() {
  const { esAdmin } = useSesion()
  return esAdmin ? <Navigate to="/" replace /> : <Outlet />
}
