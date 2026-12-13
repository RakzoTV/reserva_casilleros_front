import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { listarAlquileres } from '../api/alquilerApi.js'
import { bloquearCasillero, listarCasilleros } from '../api/casilleroApi.js'
import { esVigente } from '../alquiler/estados.js'
import { useSesion } from '../auth/sesion.js'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import { claseBoton } from '../comun/estilos.js'
import { bolivianos } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'
import { esMiApartado } from './apartado.js'
import { ESTADOS } from './estados.js'
import Puerta from './Puerta.jsx'

const REFRESCO = 10_000
const LEYENDA = [
  ['LIBRE', 'Libre'],
  ['RESERVADO', 'Apartado'],
  ['OCUPADO', 'Ocupado'],
]

export default function MapaPage() {
  const { esAdmin } = useSesion()
  const { datos: casilleros, error, cargando, recargar } = useDatos(listarCasilleros, { cada: REFRESCO })
  const [elegidoId, setElegidoId] = useState(null)

  const zonas = useMemo(() => {
    const grupos = new Map()
    for (const casillero of casilleros ?? []) {
      if (!grupos.has(casillero.idZona)) grupos.set(casillero.idZona, [])
      grupos.get(casillero.idZona).push(casillero)
    }
    return [...grupos.values()]
  }, [casilleros])
  const elegido = casilleros?.find((c) => c.idCasillero === elegidoId)

  if (cargando) return <Esqueleto />
  if (!casilleros) {
    return (
      <Aviso titulo="No se pudo cargar el mapa" texto={error.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (casilleros.length === 0) {
    return <Aviso titulo="Aún no hay casilleros" texto="Cuando el administrador los registre, aparecerán aquí." />
  }

  return (
    <div className="lg:grid lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-8">
      <div className={elegido ? 'max-lg:pb-52' : ''}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h1 className="text-2xl font-bold">{esAdmin ? 'Casilleros' : 'Elige tu casillero'}</h1>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {LEYENDA.map(([estado, texto]) => (
              <li key={estado} className="flex items-center gap-2">
                <Muestra estado={estado} />
                {texto}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-8">
          {zonas.map((zona) => (
            <Zona key={zona[0].idZona} casilleros={zona} elegidoId={elegidoId} alElegir={setElegidoId} />
          ))}
        </div>
      </div>

      <Detalle casillero={elegido} esAdmin={esAdmin} recargar={recargar} />
    </div>
  )
}

function Muestra({ estado }) {
  const { Icono } = ESTADOS[estado]
  const color = { LIBRE: 'bg-libre', RESERVADO: 'bg-apartado', OCUPADO: 'bg-ocupado' }[estado]
  return (
    <span className={`grid size-5 place-items-center rounded-sm ${color}`} aria-hidden>
      {Icono && <Icono size={11} strokeWidth={2.75} />}
    </span>
  )
}

function Zona({ casilleros, elegidoId, alElegir }) {
  const { zona, precioMensual } = casilleros[0]
  const libres = casilleros.filter((c) => c.estado === 'LIBRE').length
  return (
    <section aria-label={`Zona ${zona}`}>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h2 className="text-lg font-semibold">{zona}</h2>
        <p className="font-medium tabular-nums">{bolivianos(precioMensual)} al mes</p>
        <p className="ml-auto text-sm text-tinta-suave tabular-nums">
          {libres === 0 ? 'Sin libres' : `${libres} ${libres === 1 ? 'libre' : 'libres'}`}
        </p>
      </div>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 sm:gap-2.5">
        {casilleros.map((c) => (
          <button
            key={c.idCasillero}
            type="button"
            className="casillero"
            data-estado={c.estado}
            data-elegido={c.idCasillero === elegidoId}
            aria-pressed={c.idCasillero === elegidoId}
            aria-label={`Casillero ${c.numero}, ${ESTADOS[c.estado].texto.toLowerCase()}`}
            onClick={() => alElegir(c.idCasillero === elegidoId ? null : c.idCasillero)}
          >
            <Puerta numero={c.numero} estado={c.estado} />
          </button>
        ))}
      </div>
    </section>
  )
}

/** En escritorio está siempre al costado; en el celular aparece abajo al elegir un casillero. */
function Detalle({ casillero, esAdmin, recargar }) {
  if (!casillero) {
    return (
      <aside className="hidden rounded-xl border border-borde bg-panel p-6 text-tinta-suave lg:sticky lg:top-8 lg:block">
        Toca un casillero para ver su precio y su estado.
      </aside>
    )
  }
  const libre = casillero.estado === 'LIBRE'
  const mio = casillero.estado === 'BLOQUEADO' && esMiApartado(casillero.idCasillero)
  return (
    <aside
      aria-live="polite"
      className="entra-desde-abajo fixed inset-x-0 z-10 rounded-t-2xl border-t border-borde bg-panel p-5 shadow-[0_-8px_24px_oklch(0.25_0.03_220/0.14)] lg:sticky lg:top-8 lg:rounded-xl lg:border lg:p-6 lg:shadow-none bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0"
    >
      <div className="mx-auto flex max-w-6xl items-start justify-between gap-4 lg:block">
        <div>
          <h2 className="text-xl font-bold">Casillero {casillero.numero}</h2>
          <p className="text-tinta-suave">
            Zona {casillero.zona}. {mio ? 'Apartado para ti' : ESTADOS[casillero.estado].texto}
          </p>
        </div>
        <p className="text-right lg:mt-4 lg:text-left">
          <span className="block text-xl font-bold tabular-nums">{bolivianos(casillero.precioMensual)}</span>
          <span className="text-sm text-tinta-suave">al mes</span>
        </p>
      </div>
      {esAdmin ? (
        <div className="mx-auto mt-4 max-w-6xl">
          <AccionAdmin key={casillero.idCasillero} casillero={casillero} />
        </div>
      ) : (
        <div className="mx-auto mt-4 max-w-6xl">
          {libre || mio ? (
            <BotonAlquilar key={casillero.idCasillero} casillero={casillero} texto={mio ? 'Continuar con el pago' : `Alquilar el ${casillero.numero}`} recargar={recargar} />
          ) : (
            <p className="flex min-h-12 items-center">Elige uno libre para alquilar.</p>
          )}
        </div>
      )}
    </aside>
  )
}

function AccionAdmin({ casillero }) {
  const navegar = useNavigate()
  const [buscando, setBuscando] = useState(false)

  if (casillero.estado === 'LIBRE') {
    return (
      <Link to={`/alquileres/nuevo?casillero=${casillero.idCasillero}`} className={claseBoton('primario', 'w-full')}>
        Alquilar en caja
      </Link>
    )
  }
  if (casillero.estado === 'BLOQUEADO') return <p>Si no paga en 5 minutos, vuelve a quedar libre.</p>

  async function verAlquiler() {
    setBuscando(true)
    try {
      const alquiler = (await listarAlquileres()).find((a) => a.numeroCasillero === casillero.numero && esVigente(a))
      if (alquiler) return navegar(`/alquileres/${alquiler.idAlquiler}`)
      toast.error('El casillero acaba de quedar libre')
    } catch (error) {
      toast.error(error.message)
    }
    setBuscando(false)
  }

  return (
    <Boton variante="secundario" onClick={verAlquiler} cargando={buscando} className="w-full">
      Ver el alquiler
    </Boton>
  )
}

function BotonAlquilar({ casillero, texto, recargar }) {
  const navegar = useNavigate()
  const [enviando, setEnviando] = useState(false)

  async function apartar() {
    setEnviando(true)
    try {
      await bloquearCasillero(casillero.idCasillero)
      navegar(`/alquilar/${casillero.idCasillero}`)
    } catch (error) {
      toast.error(error.message)
      recargar()
      setEnviando(false)
    }
  }

  return (
    <>
      <Boton onClick={apartar} cargando={enviando} className="w-full">
        {texto}
      </Boton>
      <p className="mt-2 hidden text-sm text-tinta-suave lg:block">
        Se aparta 5 minutos para que pagues. Si ya tienes uno, míralo en{' '}
        <Link to="/mi-casillero" className="font-semibold text-petroleo underline underline-offset-4">
          Mi casillero
        </Link>
        .
      </p>
    </>
  )
}

function Esqueleto() {
  return (
    <div role="status" className="lg:mr-88">
      <span className="sr-only">Cargando casilleros</span>
      <div className="mb-6 h-8 w-52 animate-pulse rounded bg-borde" />
      <div className="space-y-8">
        {[0, 1, 2].map((zona) => (
          <div key={zona}>
            <div className="mb-3 h-7 w-40 animate-pulse rounded bg-borde" />
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 sm:gap-2.5">
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="aspect-[5/7] animate-pulse rounded-[5px] bg-borde" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
