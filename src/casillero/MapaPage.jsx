import { ArrowLeft } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { listarCasilleros } from '../api/casilleroApi.js'
import { listarEstantes } from '../api/estanteApi.js'
import { useSesion } from '../auth/sesion.js'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import { useDatos } from '../comun/useDatos.js'
import Detalle from './Detalle.jsx'
import Estante from './Estante.jsx'
import Plano from './Plano.jsx'

const REFRESCO = { cada: 10_000 }

/**
 * Plano del piso y, al elegir un estante, sus casilleros (CU-03). En escritorio se ven juntos;
 * en el celular, uno a la vez. El estante va en la dirección para que el botón "atrás" vuelva al plano.
 */
export default function MapaPage() {
  const { esAdmin } = useSesion()
  const [parametros, setParametros] = useSearchParams()
  const [elegidoId, setElegidoId] = useState(null)
  const consultar = useCallback(async (signal) => {
    const [estantes, casilleros] = await Promise.all([listarEstantes(signal), listarCasilleros(signal)])
    return { estantes, casilleros }
  }, [])
  const { datos, error, recargar } = useDatos(consultar, REFRESCO)

  const libres = useMemo(() => {
    const cuenta = new Map()
    for (const c of datos?.casilleros ?? []) {
      if (c.estado === 'LIBRE') cuenta.set(c.idEstante, (cuenta.get(c.idEstante) ?? 0) + 1)
    }
    return cuenta
  }, [datos])

  if (!datos && error) {
    return (
      <Aviso titulo="No se pudo cargar el plano" texto={error.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (!datos) return <Esqueleto />

  const estante = datos.estantes.find((e) => e.codigo === parametros.get('estante'))
  const casilleros = estante ? datos.casilleros.filter((c) => c.idEstante === estante.idEstante) : []
  const elegido = casilleros.find((c) => c.idCasillero === elegidoId)

  function elegirEstante(nuevo) {
    setElegidoId(null)
    setParametros(nuevo ? { estante: nuevo.codigo } : {})
    window.scrollTo(0, 0)
  }

  return (
    <div className="lg:grid lg:grid-cols-[20rem_1fr] lg:items-start lg:gap-10">
      <div className={estante ? 'max-lg:hidden' : ''}>
        <h1 className="text-2xl font-bold">{esAdmin ? 'Casilleros' : 'Elige tu casillero'}</h1>
        <p className="mt-1 mb-5 text-tinta-suave">Toca un estante del plano para ver sus casilleros.</p>
        <Plano estantes={datos.estantes} libres={libres} elegido={estante} alElegir={elegirEstante} />
      </div>

      {estante ? (
        <div className={`min-w-0 ${elegido ? 'max-lg:pb-48' : ''}`}>
          <button
            type="button"
            onClick={() => elegirEstante(null)}
            className="mb-1 -ml-1 inline-flex min-h-11 items-center gap-1.5 font-medium text-petroleo lg:hidden"
          >
            <ArrowLeft size={18} aria-hidden />
            Ver el plano
          </button>
          <Estante estante={estante} casilleros={casilleros} elegidoId={elegidoId} alElegir={setElegidoId} />
          {elegido && <Detalle casillero={elegido} esAdmin={esAdmin} recargar={recargar} />}
        </div>
      ) : (
        <p className="hidden min-h-96 place-items-center rounded-xl border border-dashed border-borde-fuerte p-8 text-center text-tinta-suave lg:grid">
          Aquí verás los casilleros del estante que elijas.
        </p>
      )}
    </div>
  )
}

function Esqueleto() {
  return (
    <div role="status" className="lg:grid lg:grid-cols-[20rem_1fr] lg:gap-10">
      <span className="sr-only">Cargando el plano</span>
      <div>
        <div className="mb-5 h-14 w-60 animate-pulse rounded bg-borde" />
        <div className="mx-auto aspect-[560/825] w-full max-w-sm animate-pulse rounded-xl bg-borde" />
      </div>
      <div className="hidden min-h-96 animate-pulse rounded-xl bg-borde lg:block" />
    </div>
  )
}
