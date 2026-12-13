import { useState } from 'react'
import { registrarEstudiante } from '../api/estudianteApi.js'
import Boton from '../comun/Boton.jsx'
import Campo from '../comun/Campo.jsx'

/** Alta de un estudiante (CU-01). `alCrear(estudiante, datos)` recibe la cuenta y lo que se escribió. */
export default function FormularioEstudiante({ textoBoton, alCrear }) {
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  async function registrar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const datos = Object.fromEntries(new FormData(formulario))
    setEnviando(true)
    setError(null)
    try {
      const estudiante = await registrarEstudiante(datos)
      await alCrear(estudiante, datos)
    } catch (fallo) {
      setError(fallo)
      setEnviando(false)
      const primero = Array.from(formulario.elements).find((e) => fallo.errores?.[e.name])
      primero?.focus()
    }
  }

  const porCampo = error?.errores ?? {}
  const general = error && Object.keys(porCampo).length === 0

  return (
    <form onSubmit={registrar} noValidate className="space-y-5">
      <Campo etiqueta="Nombres" name="nombres" autoComplete="given-name" error={porCampo.nombres} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Apellido paterno" name="paterno" autoComplete="family-name" error={porCampo.paterno} />
        <Campo etiqueta="Apellido materno" name="materno" error={porCampo.materno} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Registro universitario" name="registro" autoComplete="off" error={porCampo.registro} />
        <Campo etiqueta="Teléfono" name="telefono" type="tel" autoComplete="tel" opcional error={porCampo.telefono} />
      </div>
      <Campo etiqueta="Correo" name="correo" type="email" autoComplete="username" autoCapitalize="none" error={porCampo.correo} />
      <Campo
        etiqueta="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        ayuda="Entre 6 y 36 caracteres"
        error={porCampo.password}
      />
      {general && (
        <p role="alert" className="rounded-lg bg-error-fondo px-4 py-3 font-medium text-error">
          {error.message}
        </p>
      )}
      <Boton type="submit" cargando={enviando} className="w-full">
        {textoBoton}
      </Boton>
    </form>
  )
}
