import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { obtenerDeuda, obtenerMiAlquiler } from '../api/alquilerApi.js'
import { listarPagos } from '../api/pagoApi.js'
import Puerta from '../casillero/Puerta.jsx'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import { claseBoton } from '../comun/estilos.js'
import { aFecha, bolivianos, dia } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'
import Codigo from '../pago/Codigo.jsx'
import Deuda from '../pago/Deuda.jsx'
import Historial from '../pago/Historial.jsx'
import PagarDeuda from '../pago/PagarDeuda.jsx'

// Se refresca para que el cambio se vea cuando el admin cobra o entrega el candado
const REFRESCO = { cada: 10_000 }

const ESTADO_TEXTO = {
  RESERVADO: 'Reservado, falta pagar',
  ACTIVO: 'Alquilado',
  FINALIZADO: 'Alquiler terminado con deuda pendiente',
}

export default function MiCasilleroPage() {
  const { datos: alquiler, error, cargando, recargar } = useDatos(obtenerMiAlquiler, REFRESCO)
  const { datos: pagos, recargar: recargarPagos } = useDatos(listarPagos, REFRESCO)

  if (cargando) return <Esqueleto />
  if (error?.estado === 404) {
    return (
      <div className="mx-auto max-w-4xl">
        <Aviso titulo="No tienes un casillero alquilado" texto="Elige uno libre en el mapa y quedará a tu nombre al pagar.">
          <Link to="/" className={claseBoton()}>
            Ver casilleros libres
          </Link>
        </Aviso>
        {pagos?.length > 0 && <Historial pagos={pagos} />}
      </div>
    )
  }
  if (!alquiler) {
    return (
      <Aviso titulo="No se pudo cargar tu casillero" texto={error.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }

  const reservado = alquiler.estado === 'RESERVADO'
  const dibujo = reservado ? 'RESERVADO' : 'LIBRE'
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center gap-5">
        <div className="casillero w-20 shrink-0" data-estado={dibujo} aria-hidden>
          <Puerta numero={alquiler.numeroCasillero} estado={dibujo} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Casillero {alquiler.numeroCasillero}</h1>
          <p className="text-tinta-suave">{alquiler.estante && `Estante ${alquiler.estante}, `}zona {alquiler.zona}</p>
          <p className="mt-1 font-medium">{ESTADO_TEXTO[alquiler.estado]}</p>
        </div>
      </div>

      <CodigoInicial alquiler={alquiler} />
      {!reservado && (
        <Mensualidades
          key={alquiler.idAlquiler}
          alquiler={alquiler}
          pagos={pagos}
          alPagar={() => Promise.all([recargarPagos(), recargar()])}
        />
      )}
      {pagos?.length > 0 && <Historial pagos={pagos} />}
    </div>
  )
}

/** Código para pagar la reserva o, ya pagada, para recoger el candado. */
function CodigoInicial({ alquiler }) {
  const { pagoInicial } = alquiler
  const codigo = (tipo) => pagoInicial.codigos.find((c) => c.tipo === tipo)?.valor

  if (alquiler.estado === 'RESERVADO') {
    return (
      <Codigo valor={codigo('PAGO')} titulo="Paga en caja con este código">
        Debes pagar <strong>{bolivianos(pagoInicial.monto)}</strong> hasta el final del{' '}
        <strong>{dia(alquiler.venceReserva)}</strong>. Después, el casillero queda libre para otra persona.
      </Codigo>
    )
  }
  if (alquiler.estado === 'ACTIVO' && !alquiler.candadoEntregado) {
    return (
      <Codigo valor={codigo('RECOJO')} titulo="Recoge tu candado con este código">
        Muéstralo en caja para que te entreguen el candado. Es tuyo y se usa una sola vez.
      </Codigo>
    )
  }
  return null
}

function Mensualidades({ alquiler, pagos, alPagar }) {
  const { idAlquiler } = alquiler
  const consultarDeuda = useCallback((signal) => obtenerDeuda(idAlquiler, signal), [idAlquiler])
  const { datos: deuda, error, recargar } = useDatos(consultarDeuda, REFRESCO)

  if (!deuda && error) {
    return (
      <section className="rounded-xl border border-borde bg-panel p-5">
        <p>{error.message}</p>
        <Boton variante="secundario" onClick={recargar} className="mt-4">
          Reintentar
        </Boton>
      </section>
    )
  }
  if (!deuda || !pagos) return <div className="h-28 animate-pulse rounded-xl bg-borde" />
  if (deuda.total === 0) {
    return (
      <section className="rounded-xl border border-borde bg-panel p-5">
        <h2 className="text-lg font-semibold">Estás al día</h2>
        {alquiler.fechaInicio && (
          <p className="mt-1">
            Tu cuota se emite el día {aFecha(alquiler.fechaInicio).getDate()} de cada mes y tienes 5 días para pagarla sin mora.
          </p>
        )}
      </section>
    )
  }

  // Mientras haya un pago en caja pendiente y vigente, el backend no acepta otro
  const pendiente = pagos.find(
    (p) => p.idAlquiler === idAlquiler && p.estado === 'PENDIENTE' && aFecha(p.limitePendiente) > new Date(),
  )
  return (
    <>
      <Deuda deuda={deuda} />
      {pendiente ? (
        <Codigo valor={pendiente.codigos.find((c) => c.tipo === 'PAGO').valor} titulo="Paga en caja con este código">
          Muéstralo y paga <strong>{bolivianos(pendiente.monto)}</strong> hasta el final del{' '}
          <strong>{dia(pendiente.limitePendiente)}</strong>. Tu deuda baja cuando confirmen el pago.
        </Codigo>
      ) : (
        <PagarDeuda alquiler={alquiler} total={deuda.total} alPagar={() => Promise.all([recargar(), alPagar()])} />
      )}
    </>
  )
}

function Esqueleto() {
  return (
    <div role="status" className="mx-auto max-w-4xl">
      <span className="sr-only">Cargando tu casillero</span>
      <div className="flex items-center gap-5">
        <div className="aspect-[5/7] w-20 animate-pulse rounded-[5px] bg-borde" />
        <div className="h-9 w-48 animate-pulse rounded bg-borde" />
      </div>
      <div className="mt-8 h-56 animate-pulse rounded-xl bg-borde" />
    </div>
  )
}
