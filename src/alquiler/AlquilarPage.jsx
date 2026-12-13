import { ArrowLeft } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { crearAlquiler } from '../api/alquilerApi.js'
import { bloquearCasillero } from '../api/casilleroApi.js'
import { nuevaClave } from '../api/idempotencia.js'
import { listarMetodosPago } from '../api/metodoPagoApi.js'
import { recordarApartado } from '../casillero/apartado.js'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import { claseBoton } from '../comun/estilos.js'
import { bolivianos, minutos } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'
import ElegirMetodo from '../pago/ElegirMetodo.jsx'
import QrSimulado from '../pago/QrSimulado.jsx'

export default function AlquilarPage() {
  const { id } = useParams()
  const navegar = useNavigate()
  // Vuelve al estante donde estaba
  const mapa = useLocation().state?.desde ?? '/'
  const { datos: metodos, error: errorMetodos, recargar } = useDatos(listarMetodosPago)
  const [bloqueo, setBloqueo] = useState(null)
  const [error, setError] = useState(null)
  const [metodoId, setMetodoId] = useState(null)
  const [enviando, setEnviando] = useState(false)
  // La misma clave en cada reintento: si la respuesta se perdió, no se crea otro alquiler
  const [clave] = useState(nuevaClave)

  // Repetir el bloqueo no reinicia los 5 minutos, así que recargar la página es seguro
  const apartar = useCallback(async () => {
    try {
      const datos = await bloquearCasillero(id)
      setBloqueo({ ...datos, limite: Date.now() + datos.segundosRestantes * 1000 })
      setError(null)
      recordarApartado(datos.idCasillero)
    } catch (fallo) {
      setError(fallo)
    }
  }, [id])

  useEffect(() => {
    apartar()
  }, [apartar])

  const segundos = useSegundosHasta(bloqueo?.limite)
  const metodo = metodos?.find((m) => m.idMetodoPago === metodoId) ?? metodos?.[0]

  async function pagar() {
    setEnviando(true)
    try {
      await crearAlquiler({ idCasillero: Number(id), idMetodoPago: metodo.idMetodoPago }, clave)
      toast.success(metodo.requiereConfirmacion ? 'Casillero reservado' : 'Pago recibido. El casillero es tuyo')
      navegar('/mi-casillero', { replace: true })
    } catch (fallo) {
      toast.error(fallo.message)
      setEnviando(false)
    }
  }

  if (error) {
    return (
      <Aviso titulo="No se pudo apartar el casillero" texto={error.message}>
        <Link to={mapa} className={claseBoton()}>
          Volver al mapa
        </Link>
        <Link to="/mi-casillero" className={claseBoton('secundario')}>
          Ver mi casillero
        </Link>
      </Aviso>
    )
  }
  if (errorMetodos && !metodos) {
    return (
      <Aviso titulo="No se pudieron cargar los métodos de pago" texto={errorMetodos.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (!bloqueo || !metodos) return <Esqueleto />
  if (segundos === 0) {
    return (
      <Aviso titulo="Se acabó el tiempo" texto={`El casillero ${bloqueo.numero} dejó de estar apartado para ti.`}>
        <Boton onClick={apartar}>Intentar apartarlo otra vez</Boton>
        <Link to={mapa} className={claseBoton('secundario')}>
          Volver al mapa
        </Link>
      </Aviso>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link to={mapa} className="-ml-1 inline-flex min-h-11 items-center gap-1.5 font-medium text-petroleo">
        <ArrowLeft size={18} aria-hidden />
        Elegir otro
      </Link>
      <div className="mt-1 mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="text-2xl font-bold">Paga el casillero {bloqueo.numero}</h1>
        <p
          role="timer"
          className={`rounded-lg px-3 py-1.5 font-medium tabular-nums ${
            segundos < 60 ? 'bg-error-fondo text-error' : 'bg-petroleo text-white'
          }`}
        >
          Apartado por {minutos(segundos)}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_20rem] md:items-start">
        <section className="md:order-2 rounded-xl border border-borde bg-panel p-5">
          <h2 className="font-semibold">Pago inicial</h2>
          <dl className="mt-3 space-y-2 tabular-nums">
            <Linea etiqueta="Primer mes" valor={bloqueo.precioMensual} />
            <Linea etiqueta="Candado, queda para ti" valor={bloqueo.precioCandado} />
            <div className="border-t border-borde pt-3 text-lg font-bold">
              <Linea etiqueta="Total" valor={bloqueo.totalInicial} />
            </div>
          </dl>
        </section>

        <section>
          {metodos.length === 0 ? (
            <p>No hay métodos de pago disponibles. Consulta con el administrador.</p>
          ) : (
            <>
              <ElegirMetodo metodos={metodos} elegido={metodo} alElegir={setMetodoId} disabled={enviando} />

              <div className="mt-6">
                {metodo.requiereConfirmacion ? (
                  <p className="max-w-prose">
                    Te guardamos el casillero 2 días hábiles. Recibirás un código: muéstralo en caja y paga ahí{' '}
                    {bolivianos(bloqueo.totalInicial)}.
                  </p>
                ) : (
                  <QrSimulado concepto={`Casillero ${bloqueo.numero} | ${bolivianos(bloqueo.totalInicial)}`} />
                )}
                <Boton onClick={pagar} cargando={enviando} className="mt-6 w-full sm:w-auto">
                  {metodo.requiereConfirmacion ? 'Reservar y pagar en caja' : `Pagar ${bolivianos(bloqueo.totalInicial)}`}
                </Boton>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function Linea({ etiqueta, valor }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{etiqueta}</dt>
      <dd>{bolivianos(valor)}</dd>
    </div>
  )
}

/** Segundos que faltan, calculados contra el reloj: no se atrasa si el navegador duerme la pestaña. */
function useSegundosHasta(limite) {
  const [ahora, setAhora] = useState(Date.now)
  useEffect(() => {
    if (!limite) return
    const actualizar = () => setAhora(Date.now())
    actualizar()
    const reloj = setInterval(actualizar, 500)
    return () => clearInterval(reloj)
  }, [limite])
  return limite ? Math.max(0, Math.ceil((limite - ahora) / 1000)) : null
}

function Esqueleto() {
  return (
    <div role="status" className="mx-auto max-w-4xl">
      <span className="sr-only">Apartando el casillero</span>
      <div className="mt-12 mb-6 h-9 w-64 animate-pulse rounded bg-borde" />
      <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
        <div className="h-44 animate-pulse rounded-xl bg-borde md:order-2" />
        <div className="h-44 animate-pulse rounded-xl bg-borde" />
      </div>
    </div>
  )
}
