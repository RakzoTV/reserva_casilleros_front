import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { listarAlquileres } from '../api/alquilerApi.js'
import { bloquearCasillero, habilitarCasillero, inhabilitarCasillero } from '../api/casilleroApi.js'
import { esVigente } from '../alquiler/estados.js'
import Boton from '../comun/Boton.jsx'
import ConMotivo from '../comun/ConMotivo.jsx'
import { claseBoton } from '../comun/estilos.js'
import { bolivianos } from '../comun/formato.js'
import { esMiApartado } from './apartado.js'
import { ESTADOS } from './estados.js'

/** Casillero elegido y lo que se puede hacer con él. En el celular queda fijo abajo. */
export default function Detalle({ casillero, esAdmin, recargar }) {
  const libre = casillero.estado === 'LIBRE'
  const mio = casillero.estado === 'BLOQUEADO' && esMiApartado(casillero.idCasillero)
  return (
    <aside
      aria-live="polite"
      className="entra-desde-abajo fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 rounded-t-2xl border-t border-borde bg-panel p-5 max-lg:max-h-[calc(100dvh-8rem)] max-lg:overflow-y-auto shadow-[0_-8px_24px_oklch(0.25_0.03_220/0.14)] md:bottom-0 lg:static lg:mt-5 lg:rounded-xl lg:border lg:shadow-none"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div>
          <h3 className="text-xl font-bold">Casillero {casillero.numero}</h3>
          <p className="text-tinta-suave">
            {mio ? 'Apartado para ti' : ESTADOS[casillero.estado].texto}. {bolivianos(casillero.precioMensual)} al mes
          </p>
          {casillero.motivoInhabilitado && (
            <p className="max-w-prose wrap-anywhere">Motivo: {casillero.motivoInhabilitado}</p>
          )}
        </div>
        <div className="w-full sm:w-72">
          {esAdmin ? (
            <AccionAdmin key={casillero.idCasillero} casillero={casillero} recargar={recargar} />
          ) : libre || mio ? (
            <BotonAlquilar
              key={casillero.idCasillero}
              casillero={casillero}
              texto={mio ? 'Continuar con el pago' : `Alquilar el ${casillero.numero}`}
              recargar={recargar}
            />
          ) : (
            <p className="flex min-h-12 items-center">Elige uno libre para alquilar.</p>
          )}
        </div>
      </div>
    </aside>
  )
}

function AccionAdmin({ casillero, recargar }) {
  const navegar = useNavigate()
  const [buscando, setBuscando] = useState(false)

  if (casillero.estado === 'LIBRE') {
    return (
      <div className="space-y-2">
        <Link to={`/alquileres/nuevo?casillero=${casillero.idCasillero}`} className={claseBoton('primario', 'w-full')}>
          Alquilar en caja
        </Link>
        <ConMotivo
          abrir="Inhabilitar"
          aviso="Nadie podrá alquilarlo hasta que lo habilites otra vez."
          confirmar="Inhabilitar casillero"
          alConfirmar={async (motivo) => {
            await inhabilitarCasillero(casillero.idCasillero, motivo)
            await recargar()
            toast.success(`Casillero ${casillero.numero} fuera de servicio`)
          }}
        />
      </div>
    )
  }
  if (casillero.estado === 'INHABILITADO') return <BotonHabilitar casillero={casillero} recargar={recargar} />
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

function BotonHabilitar({ casillero, recargar }) {
  const [enviando, setEnviando] = useState(false)

  async function habilitar() {
    setEnviando(true)
    try {
      await habilitarCasillero(casillero.idCasillero)
      toast.success(`Casillero ${casillero.numero} habilitado`)
    } catch (error) {
      toast.error(error.message)
    }
    await recargar()
    setEnviando(false)
  }

  return (
    <Boton onClick={habilitar} cargando={enviando} className="w-full">
      Habilitar
    </Boton>
  )
}

function BotonAlquilar({ casillero, texto, recargar }) {
  const navegar = useNavigate()
  const lugar = useLocation()
  const [enviando, setEnviando] = useState(false)

  async function apartar() {
    setEnviando(true)
    try {
      await bloquearCasillero(casillero.idCasillero)
      navegar(`/alquilar/${casillero.idCasillero}`, { state: { desde: lugar.pathname + lugar.search } })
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
      <p className="mt-2 hidden text-sm text-tinta-suave lg:block">Se aparta 5 minutos para que pagues.</p>
    </>
  )
}
