import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { guardarConfiguracion, obtenerConfiguracion } from '../api/configuracionApi.js'
import { activarMetodoPago, listarMetodosPago } from '../api/metodoPagoApi.js'
import { cambiarPrecioZona, listarZonas } from '../api/zonaApi.js'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import Campo from '../comun/Campo.jsx'
import { PANEL } from '../comun/estilos.js'
import { leerMonto, montoEditable } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'

const MONTO_INVALIDO = 'Escribe un monto con 2 decimales como máximo'

/** Precios, mora, candado y métodos de pago (CU-13). */
export default function AjustesPage() {
  const consultar = useCallback(async (signal) => {
    const [zonas, configuracion, metodos] = await Promise.all(
      [listarZonas, obtenerConfiguracion, listarMetodosPago].map((f) => f(signal)),
    )
    return { zonas, configuracion, metodos }
  }, [])
  const { datos, error, recargar } = useDatos(consultar)

  if (!datos && error) {
    return (
      <Aviso titulo="No se pudieron cargar los ajustes" texto={error.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (!datos) return <div role="status" aria-label="Cargando" className="mx-auto h-96 max-w-4xl animate-pulse rounded-xl bg-borde" />

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold">Ajustes</h1>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <Seccion titulo="Precio mensual por zona" nota="El precio nuevo vale para las próximas cuotas, no para las ya emitidas.">
          {datos.zonas.map((z) => (
            <PrecioZona key={z.idZona} zona={z} alGuardar={recargar} />
          ))}
        </Seccion>
        <div className="space-y-6">
          <Seccion titulo="Mora y candado">
            <Cobro configuracion={datos.configuracion} alGuardar={recargar} />
          </Seccion>
          <Seccion titulo="Métodos de pago" nota="Los estudiantes solo ven los activos.">
            {datos.metodos.map((m) => (
              <Metodo key={m.idMetodoPago} metodo={m} alGuardar={recargar} />
            ))}
          </Seccion>
        </div>
      </div>
    </div>
  )
}

function Seccion({ titulo, nota, children }) {
  return (
    <section className={PANEL}>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {nota && <p className="mt-1 text-sm text-tinta-suave">{nota}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

/** Envío con errores por campo. `accion` devuelve el mensaje de éxito o lanza ErrorApi. */
function useEnvio(alGuardar) {
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)

  async function enviar(accion) {
    setEnviando(true)
    setErrores({})
    let guardado = false
    try {
      const mensaje = await accion()
      await alGuardar()
      toast.success(mensaje)
      guardado = true
    } catch (fallo) {
      setErrores(fallo.errores ?? {})
      if (Object.keys(fallo.errores ?? {}).length === 0) toast.error(fallo.message)
    }
    setEnviando(false)
    return guardado
  }
  return { errores, setErrores, enviando, enviar }
}

function PrecioZona({ zona, alGuardar }) {
  const [texto, setTexto] = useState(null)
  const { errores, setErrores, enviando, enviar } = useEnvio(alGuardar)

  async function guardar(evento) {
    evento.preventDefault()
    const precio = leerMonto(texto)
    if (precio === null) return setErrores({ precioMensual: MONTO_INVALIDO })
    const guardado = await enviar(async () => {
      await cambiarPrecioZona(zona.idZona, precio)
      return `Precio de ${zona.nombre} actualizado`
    })
    if (guardado) setTexto(null)
  }

  return (
    <form onSubmit={guardar} noValidate className="flex items-start gap-3">
      <Campo
        etiqueta={`${zona.nombre}, en Bs`}
        inputMode="decimal"
        autoComplete="off"
        value={texto ?? montoEditable(zona.precioMensual)}
        onChange={(e) => setTexto(e.target.value)}
        error={errores.precioMensual}
        className="min-w-0 flex-1 tabular-nums"
      />
      <Boton type="submit" variante="secundario" cargando={enviando} disabled={texto === null} className="mt-7.5 shrink-0">
        Guardar
      </Boton>
    </form>
  )
}

function Cobro({ configuracion, alGuardar }) {
  const { errores, setErrores, enviando, enviar } = useEnvio(alGuardar)

  function guardar(evento) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const montoMora = leerMonto(datos.get('montoMora'))
    const precioCandado = leerMonto(datos.get('precioCandado'))
    if (montoMora === null || precioCandado === null) {
      return setErrores({
        montoMora: montoMora === null ? MONTO_INVALIDO : undefined,
        precioCandado: precioCandado === null ? MONTO_INVALIDO : undefined,
      })
    }
    enviar(async () => {
      await guardarConfiguracion({ montoMora, precioCandado })
      return 'Mora y candado actualizados'
    })
  }

  return (
    <form onSubmit={guardar} noValidate className="space-y-4 tabular-nums">
      <Campo
        etiqueta="Mora por cuota atrasada, en Bs"
        name="montoMora"
        inputMode="decimal"
        autoComplete="off"
        defaultValue={montoEditable(configuracion.montoMora)}
        error={errores.montoMora}
      />
      <Campo
        etiqueta="Candado, en Bs"
        name="precioCandado"
        inputMode="decimal"
        autoComplete="off"
        defaultValue={montoEditable(configuracion.precioCandado)}
        error={errores.precioCandado}
      />
      <Boton type="submit" variante="secundario" cargando={enviando}>
        Guardar
      </Boton>
    </form>
  )
}

function Metodo({ metodo, alGuardar }) {
  const { enviando, enviar } = useEnvio(alGuardar)
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-medium">{metodo.nombre}</p>
        <p className="text-sm text-tinta-suave">{metodo.activo ? 'Activo' : 'Desactivado'}</p>
      </div>
      <Boton
        variante="secundario"
        cargando={enviando}
        aria-label={`${metodo.activo ? 'Desactivar' : 'Activar'} ${metodo.nombre}`}
        onClick={() =>
          enviar(async () => {
            await activarMetodoPago(metodo.idMetodoPago, !metodo.activo)
            return `${metodo.nombre} ${metodo.activo ? 'desactivado' : 'activado'}`
          })
        }
      >
        {metodo.activo ? 'Desactivar' : 'Activar'}
      </Boton>
    </div>
  )
}
