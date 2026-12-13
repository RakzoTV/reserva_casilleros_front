import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { iniciarSesion } from '../api/authApi.js'
import Boton from '../comun/Boton.jsx'
import Campo from '../comun/Campo.jsx'
import MarcoAcceso from './MarcoAcceso.jsx'
import { guardarSesion } from './sesion.js'

export default function LoginPage() {
  const lugar = useLocation()
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()
    const datos = Object.fromEntries(new FormData(evento.currentTarget))
    setEnviando(true)
    setError(null)
    try {
      // Al guardar la sesión, la ruta redirige sola
      guardarSesion(await iniciarSesion(datos))
    } catch (fallo) {
      setError(fallo)
      setEnviando(false)
    }
  }

  const porCampo = error?.errores ?? {}
  const general = error && Object.keys(porCampo).length === 0

  return (
    <MarcoAcceso titulo="Inicia sesión">
      <form onSubmit={entrar} noValidate className="space-y-5">
        {general && (
          <p role="alert" className="rounded-lg bg-error-fondo px-4 py-3 font-medium text-error">
            {error.message}
          </p>
        )}
        <Campo
          etiqueta="Correo"
          name="correo"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={porCampo.correo}
        />
        <Campo etiqueta="Contraseña" name="password" type="password" autoComplete="current-password" error={porCampo.password} />
        <Boton type="submit" cargando={enviando} className="w-full">
          Entrar
        </Boton>
      </form>
      <p className="mt-6 text-tinta-suave">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" state={lugar.state} className="font-semibold text-petroleo underline underline-offset-4">
          Regístrate
        </Link>
      </p>
    </MarcoAcceso>
  )
}
