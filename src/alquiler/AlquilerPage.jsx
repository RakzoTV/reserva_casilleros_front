import { ArrowLeft } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { liberarAlquiler, obtenerAlquiler, obtenerDeuda } from '../api/alquilerApi.js'
import { listarPagosDeEstudiante } from '../api/pagoApi.js'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import ConMotivo from '../comun/ConMotivo.jsx'
import { ENLACE, PANEL } from '../comun/estilos.js'
import { aFecha, bolivianos, dia, diaCompleto } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'
import AnularPago from '../pago/AnularPago.jsx'
import Deuda from '../pago/Deuda.jsx'
import Historial from '../pago/Historial.jsx'
import PagarDeuda from '../pago/PagarDeuda.jsx'
import { ESTADO_ALQUILER } from './estados.js'

/** Todo lo que el admin puede hacer con un alquiler: cobrar, anular pagos y liberar (CU-05, 07, 08, 11 y 14). */
export default function AlquilerPage() {
  const { id } = useParams()
  // Alquiler, deuda y pagos se leen juntos para que la pantalla nunca mezcle momentos distintos
  const consultar = useCallback(
    async (signal) => {
      const [alquiler, deuda] = await Promise.all([obtenerAlquiler(id, signal), obtenerDeuda(id, signal)])
      const pagos = await listarPagosDeEstudiante(alquiler.idEstudiante, signal)
      return { alquiler, deuda, pagos: pagos.filter((p) => p.idAlquiler === alquiler.idAlquiler) }
    },
    [id],
  )
  const { datos, error, recargar } = useDatos(consultar, { cada: 15_000 })

  if (!datos && error) {
    return (
      <Aviso titulo="No se pudo cargar el alquiler" texto={error.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (!datos) return <div role="status" aria-label="Cargando" className="mx-auto h-96 max-w-4xl animate-pulse rounded-xl bg-borde" />

  const { alquiler, deuda, pagos } = datos
  const pendiente = pagos.find((p) => p.estado === 'PENDIENTE' && aFecha(p.limitePendiente) > new Date())

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link to="/alquileres" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 font-medium text-petroleo">
          <ArrowLeft size={18} aria-hidden />
          Alquileres
        </Link>
        <h1 className="mt-1 text-2xl font-bold break-words">
          {alquiler.nombres} {alquiler.paterno}
        </h1>
        <p className="text-tinta-suave">
          Registro {alquiler.registro}. Casillero {alquiler.numeroCasillero}
          {alquiler.estante && `, estante ${alquiler.estante}`}, zona {alquiler.zona}
        </p>
        <p className="mt-1 font-medium">
          {ESTADO_ALQUILER[alquiler.estado]}
          {alquiler.fechaInicio && `, desde el ${diaCompleto(alquiler.fechaInicio)}`}
          {alquiler.estado === 'ACTIVO' && !alquiler.candadoEntregado && '. Falta entregar el candado'}
        </p>
      </div>

      {pendiente && (
        <section className={PANEL}>
          <h2 className="text-lg font-semibold">Tiene un pago en caja pendiente</h2>
          <p className="mt-1">
            Debe pagar {bolivianos(pendiente.monto)} hasta el {dia(pendiente.limitePendiente)}.{' '}
            <Link to={`/caja?codigo=${pendiente.codigos.find((c) => c.tipo === 'PAGO').valor}`} className={ENLACE}>
              Cobrarlo en caja
            </Link>
          </p>
        </section>
      )}

      {deuda.total > 0 && (
        <>
          <Deuda deuda={deuda} titulo="Deuda" />
          {!pendiente && <PagarDeuda alquiler={alquiler} total={deuda.total} alPagar={recargar} enCaja />}
        </>
      )}
      {deuda.total === 0 && alquiler.estado === 'ACTIVO' && (
        <section className={PANEL}>
          <h2 className="text-lg font-semibold">Está al día</h2>
          <p className="mt-1">Su cuota se emite el día {aFecha(alquiler.fechaInicio).getDate()} de cada mes.</p>
        </section>
      )}

      <Historial
        titulo="Pagos"
        pagos={pagos}
        accion={(p, inicial) => <AnularPago pago={p} inicial={inicial} alAnular={recargar} />}
      />

      {alquiler.estado === 'ACTIVO' && <Liberar alquiler={alquiler} deuda={deuda} alLiberar={recargar} />}
    </div>
  )
}

function Liberar({ alquiler, deuda, alLiberar }) {
  async function liberar(motivo) {
    await liberarAlquiler(alquiler.idAlquiler, motivo)
    toast.success(`El casillero ${alquiler.numeroCasillero} quedó libre`)
    await alLiberar()
  }

  return (
    <section className={PANEL}>
      <h2 className="text-lg font-semibold">Liberar el casillero</h2>
      <p className="mt-1 mb-3 max-w-prose">Termina el alquiler. Se puede si no hay deuda o si tiene 2 cuotas vencidas.</p>
      <ConMotivo
        abrir={`Liberar el casillero ${alquiler.numeroCasillero}`}
        aviso={
          deuda.total > 0
            ? `El alquiler terminará y la deuda de ${bolivianos(deuda.total)} se conservará. El estudiante no podrá alquilar otro casillero hasta pagarla.`
            : 'El alquiler terminará y otro estudiante podrá tomar el casillero.'
        }
        confirmar="Liberar casillero"
        opcional
        alConfirmar={liberar}
      />
    </section>
  )
}
