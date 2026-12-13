import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { nuevaClave } from '../api/idempotencia.js'
import { listarMetodosPago } from '../api/metodoPagoApi.js'
import { registrarPago } from '../api/pagoApi.js'
import Boton from '../comun/Boton.jsx'
import Campo from '../comun/Campo.jsx'
import { bolivianos, leerMonto, montoEditable } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'
import ElegirMetodo from './ElegirMetodo.jsx'
import QrSimulado from './QrSimulado.jsx'

/** Pago total o parcial de mensualidades (CU-05). Con `enCaja` cobra el admin y el pago queda confirmado. */
export default function PagarDeuda({ alquiler, total, alPagar, enCaja = false }) {
  const { datos: todos, error: errorMetodos, recargar } = useDatos(listarMetodosPago)
  const metodos = todos?.filter((m) => m.activo)
  // null = no lo editó: sigue al total aunque la deuda cambie
  const [texto, setTexto] = useState(null)
  const [metodoId, setMetodoId] = useState(null)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const intento = useRef({ firma: null, clave: null })

  if (errorMetodos && !metodos) {
    return (
      <p>
        {errorMetodos.message}.{' '}
        <button type="button" onClick={recargar} className="font-semibold text-petroleo underline underline-offset-4">
          Reintentar
        </button>
      </p>
    )
  }
  if (!metodos) return <div className="h-64 animate-pulse rounded-xl bg-borde" />
  if (metodos.length === 0) return <p>No hay métodos de pago disponibles. Consulta con el administrador.</p>

  const metodo = metodos.find((m) => m.idMetodoPago === metodoId) ?? metodos[0]
  const generaCodigo = metodo.requiereConfirmacion && !enCaja
  const accion = enCaja ? 'Cobrar' : 'Pagar'
  const monto = texto === null ? total : leerMonto(texto)
  const valido = monto !== null && monto > 0 && monto <= total

  // El mismo pago reintentado usa la misma clave; si cambia el monto o el método, es otro pago
  function claveDelIntento() {
    const firma = `${monto}|${metodo.idMetodoPago}`
    if (intento.current.firma !== firma) intento.current = { firma, clave: nuevaClave() }
    return intento.current.clave
  }

  async function pagar(evento) {
    evento.preventDefault()
    if (!valido) {
      setError(monto > total ? `El monto no puede superar la deuda: ${bolivianos(total)}` : 'Escribe un monto mayor que cero, con 2 decimales como máximo')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      await registrarPago(
        { idAlquiler: alquiler.idAlquiler, idMetodoPago: metodo.idMetodoPago, monto },
        claveDelIntento(),
      )
      intento.current = { firma: null, clave: null }
      setTexto(null)
      toast.success(generaCodigo ? 'Código generado. Muéstralo en caja' : `Pago registrado: ${bolivianos(monto)}`)
    } catch (fallo) {
      setError(fallo.errores?.monto ?? fallo.message)
    }
    await alPagar()
    setEnviando(false)
  }

  return (
    <form onSubmit={pagar} noValidate className="space-y-5">
      <Campo
        etiqueta="Monto a pagar, en Bs"
        inputMode="decimal"
        autoComplete="off"
        value={texto ?? montoEditable(total)}
        onChange={(e) => {
          setTexto(e.target.value)
          setError(null)
        }}
        disabled={enviando}
        error={error}
        ayuda="Puede ser una parte. Se cubre primero la cuota más antigua."
        className="max-w-xs tabular-nums"
      />
      <ElegirMetodo metodos={metodos} elegido={metodo} alElegir={setMetodoId} disabled={enviando} />
      {enCaja && metodo.requiereConfirmacion ? (
        <p>Recibe el dinero antes de cobrar: el pago queda confirmado en el momento.</p>
      ) : generaCodigo ? (
        <p className="max-w-prose">
          Recibirás un código para pagar en caja. Vale 2 días hábiles, y tu deuda baja cuando confirmen el pago.
        </p>
      ) : (
        <QrSimulado concepto={`Casillero ${alquiler.numeroCasillero} | ${valido ? bolivianos(monto) : ''}`} />
      )}
      <Boton type="submit" cargando={enviando} className="w-full sm:w-auto">
        {generaCodigo ? 'Generar código de pago' : valido ? `${accion} ${bolivianos(monto)}` : accion}
      </Boton>
    </form>
  )
}
