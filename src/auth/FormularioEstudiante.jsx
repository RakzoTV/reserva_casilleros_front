import { useRef, useState } from 'react'
import { registrarEstudiante } from '../api/estudianteApi.js'
import Boton from '../comun/Boton.jsx'
import Campo from '../comun/Campo.jsx'
import { errorDe, erroresDe } from './validarEstudiante.js'

/** Alta de un estudiante (CU-01). `alCrear(estudiante, datos)` recibe la cuenta y lo que se escribió. */
export default function FormularioEstudiante({ textoBoton, alCrear }) {
  const [porCampo, setPorCampo] = useState({})
  const [general, setGeneral] = useState(null)
  const [enviando, setEnviando] = useState(false)
  // Campos ya terminados: se revisan completos en cada cambio. En los demás solo se avisa de caracteres no permitidos
  const terminados = useRef(new Set())

  function revisar({ name, value }) {
    const mensaje = errorDe(name, value, !terminados.current.has(name))
    setPorCampo((previos) => ({ ...previos, [name]: mensaje }))
  }

  function alSalir({ target, relatedTarget }) {
    // Solo al pasar a otro campo: si va a un botón o enlace, el aviso lo movería justo antes del clic
    if (!target.name || !target.value || !relatedTarget?.name) return
    terminados.current.add(target.name)
    revisar(target)
  }

  function mostrarErrores(formulario, errores) {
    setPorCampo(errores)
    for (const campo of Object.keys(errores)) terminados.current.add(campo)
    Array.from(formulario.elements)
      .find((e) => errores[e.name])
      ?.focus()
  }

  async function registrar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const datos = Object.fromEntries(new FormData(formulario))
    setGeneral(null)
    const errores = erroresDe(datos)
    if (Object.keys(errores).length > 0) return mostrarErrores(formulario, errores)

    setEnviando(true)
    try {
      const estudiante = await registrarEstudiante(datos)
      await alCrear(estudiante, datos)
    } catch (fallo) {
      setEnviando(false)
      const delServidor = fallo.errores ?? {}
      if (Object.keys(delServidor).length === 0) setGeneral(fallo.message)
      mostrarErrores(formulario, delServidor)
    }
  }

  return (
    <form
      onSubmit={registrar}
      onChange={({ target }) => revisar(target)}
      onBlur={alSalir}
      noValidate
      className="space-y-5"
    >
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
          {general}
        </p>
      )}
      <Boton type="submit" cargando={enviando} className="w-full">
        {textoBoton}
      </Boton>
    </form>
  )
}
