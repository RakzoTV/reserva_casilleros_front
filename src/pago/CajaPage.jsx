import { CircleCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { buscarCodigo, entregarCandado } from '../api/codigoApi.js'
import { confirmarPago, listarPagos } from '../api/pagoApi.js'
import Boton from '../comun/Boton.jsx'
import { PANEL } from '../comun/estilos.js'
import { aFecha, bolivianos, dia } from '../comun/formato.js'
import Listado from '../comun/Listado.jsx'
import { useDatos } from '../comun/useDatos.js'

/** Cobros y entregas con el código que muestra el estudiante (CU-09 y CU-10). */
export default function CajaPage() {
  const [parametros] = useSearchParams()
  const inicial = parametros.get('codigo')
  const [texto, setTexto] = useState(inicial ?? '')
  const [pago, setPago] = useState(null)
  const [error, setError] = useState(null)
  const [buscando, setBuscando] = useState(false)
  const campo = useRef(null)
  const consulta = useDatos(listarPagos, { cada: 15_000 })
  const pendientes = (consulta.datos ?? []).filter((p) => p.estado === 'PENDIENTE' && aFecha(p.limitePendiente) > new Date())

  async function buscar(valor) {
    const codigo = valor.replace(/\s/g, '').toUpperCase()
    setPago(null)
    if (!codigo) {
      setError('Escribe el código')
      return
    }
    setTexto(codigo)
    setError(null)
    setBuscando(true)
    try {
      setPago(await buscarCodigo(codigo))
    } catch (fallo) {
      setError(fallo.message)
    }
    setBuscando(false)
  }

  // Al llegar desde un alquiler, el código ya viene en la dirección
  useEffect(() => {
    if (inicial) buscar(inicial)
  }, [inicial])

  function otro() {
    setPago(null)
    setTexto('')
    campo.current.focus()
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-5 text-2xl font-bold">Caja</h1>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          buscar(texto)
        }}
      >
        <label htmlFor="codigo" className="mb-1.5 block font-medium">
          Código del estudiante
        </label>
        <div className="flex gap-3">
          <input
            id="codigo"
            ref={campo}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'codigo-error' : undefined}
            className={`h-14 w-full min-w-0 max-w-xs rounded-lg border bg-panel px-4 text-xl font-semibold tracking-[0.08em] uppercase ${
              error ? 'border-error' : 'border-borde-fuerte'
            }`}
          />
          <Boton type="submit" cargando={buscando} className="min-h-14">
            Buscar
          </Boton>
        </div>
        {error && (
          <p id="codigo-error" role="alert" className="mt-2 font-medium text-error">
            {error}
          </p>
        )}
      </form>

      {pago && (
        <Atencion
          key={pago.idPago}
          pago={pago}
          alCambiar={(nuevo) => {
            setPago(nuevo)
            consulta.recargar()
          }}
          otro={otro}
        />
      )}

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Esperan pagar en caja</h2>
        <Listado consulta={consulta} items={pendientes} vacio="Nadie tiene un pago en caja pendiente.">
          {(p) => (
            <li key={p.idPago} className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {p.nombres} {p.paterno}
                </p>
                <p className="text-sm text-tinta-suave">
                  Casillero {p.numeroCasillero}, hasta el {dia(p.limitePendiente)}
                </p>
              </div>
              <Boton
                variante="secundario"
                className="shrink-0"
                onClick={() => {
                  buscar(p.codigos.find((c) => c.tipo === 'PAGO').valor)
                  window.scrollTo({ top: 0 })
                }}
              >
                Cobrar {bolivianos(p.monto)}
              </Boton>
            </li>
          )}
        </Listado>
      </section>
    </div>
  )
}

function Atencion({ pago, alCambiar, otro }) {
  const [enviando, setEnviando] = useState(false)
  const recojo = pago.codigos.find((c) => c.tipo === 'RECOJO')
  const vencido = pago.estado === 'PENDIENTE' && aFecha(pago.limitePendiente) < new Date()
  const porCobrar = pago.estado === 'PENDIENTE' && !vencido
  const porEntregar = pago.estado === 'CONFIRMADO' && recojo && !recojo.usado

  async function ejecutar(accion, mensaje) {
    setEnviando(true)
    try {
      alCambiar(await accion())
      toast.success(mensaje)
    } catch (fallo) {
      toast.error(fallo.message)
    }
    setEnviando(false)
  }

  let situacion = 'El pago ya está confirmado.'
  if (pago.estado === 'ANULADO') situacion = 'Este pago fue anulado. El código ya no sirve.'
  else if (vencido) situacion = 'El plazo para pagar venció. El estudiante debe generar otro código.'
  else if (porCobrar) situacion = `Recibe ${bolivianos(pago.monto)} y confirma el pago.`
  else if (porEntregar) situacion = 'El pago está confirmado. Entrega el candado.'
  else if (recojo) situacion = 'El pago está confirmado y el candado ya fue entregado.'
  const terminado = pago.estado === 'CONFIRMADO' && !porEntregar

  return (
    <section aria-live="polite" className={`mt-6 ${PANEL}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-xl font-bold break-words">
            {pago.nombres} {pago.paterno}
          </h2>
          <p className="text-tinta-suave">Casillero {pago.numeroCasillero}</p>
        </div>
        <p className="text-2xl font-bold tabular-nums">{bolivianos(pago.monto)}</p>
      </div>
      <p className="mt-4 flex items-center gap-2 font-medium">
        {terminado && <CircleCheck size={20} className="shrink-0 text-libre" aria-hidden />}
        {situacion}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {porCobrar && (
          <Boton cargando={enviando} onClick={() => ejecutar(() => confirmarPago(pago.idPago), 'Pago confirmado')}>
            Confirmar pago de {bolivianos(pago.monto)}
          </Boton>
        )}
        {porEntregar && (
          <Boton cargando={enviando} onClick={() => ejecutar(() => entregarCandado(recojo.valor), 'Candado entregado')}>
            Entregar candado
          </Boton>
        )}
        <Boton variante="secundario" onClick={otro} disabled={enviando}>
          Atender a otro
        </Boton>
      </div>
    </section>
  )
}
