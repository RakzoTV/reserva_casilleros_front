import { useState } from 'react'
import Boton from './Boton.jsx'
import Campo from './Campo.jsx'

/**
 * Acción que no se puede deshacer: primero muestra sus consecuencias y pide el motivo en el mismo lugar.
 * `alConfirmar(motivo)` puede fallar con ErrorApi; el mensaje se muestra aquí.
 */
export default function ConMotivo({ abrir, aviso, confirmar, opcional = false, alConfirmar }) {
  const [abierto, setAbierto] = useState(false)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="min-h-11 font-semibold text-error underline underline-offset-4"
      >
        {abrir}
      </button>
    )
  }

  async function enviar(evento) {
    evento.preventDefault()
    const motivo = new FormData(evento.currentTarget).get('motivo').trim()
    if (!motivo && !opcional) {
      setError('Escribe el motivo')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      await alConfirmar(motivo)
      setAbierto(false)
    } catch (fallo) {
      setError(fallo.errores?.motivo ?? fallo.message)
    }
    setEnviando(false)
  }

  return (
    <form onSubmit={enviar} noValidate className="w-full space-y-4 rounded-lg bg-error-fondo p-4">
      <p>{aviso}</p>
      <Campo etiqueta="Motivo" name="motivo" maxLength={255} opcional={opcional} autoFocus autoComplete="off" error={error} />
      <div className="flex flex-wrap gap-3">
        <Boton type="submit" variante="peligro" cargando={enviando}>
          {confirmar}
        </Boton>
        <Boton variante="secundario" onClick={() => setAbierto(false)} disabled={enviando}>
          Volver
        </Boton>
      </div>
    </form>
  )
}
