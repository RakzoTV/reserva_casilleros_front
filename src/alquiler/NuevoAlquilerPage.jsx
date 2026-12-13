import { ArrowLeft } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { crearAlquiler, listarAlquileres } from '../api/alquilerApi.js'
import { bloquearCasillero, listarCasilleros } from '../api/casilleroApi.js'
import { obtenerConfiguracion } from '../api/configuracionApi.js'
import { listarEstantes } from '../api/estanteApi.js'
import { listarEstudiantes } from '../api/estudianteApi.js'
import { nuevaClave } from '../api/idempotencia.js'
import { listarMetodosPago } from '../api/metodoPagoApi.js'
import FormularioEstudiante from '../auth/FormularioEstudiante.jsx'
import Aviso from '../comun/Aviso.jsx'
import Boton from '../comun/Boton.jsx'
import Buscador from '../comun/Buscador.jsx'
import { ENLACE, LISTA, PANEL } from '../comun/estilos.js'
import { bolivianos, sinTildes } from '../comun/formato.js'
import Selector from '../comun/Selector.jsx'
import { useDatos } from '../comun/useDatos.js'
import ElegirMetodo from '../pago/ElegirMetodo.jsx'
import { esVigente } from './estados.js'

const MAX_RESULTADOS = 6

/** Alquiler en caja (CU-04): el admin elige al estudiante y el casillero, cobra y entrega el candado. */
export default function NuevoAlquilerPage() {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const [estudiante, setEstudiante] = useState(null)
  const [casilleroId, setCasilleroId] = useState(parametros.get('casillero') ?? '')
  const [metodoId, setMetodoId] = useState(null)
  const [enviando, setEnviando] = useState(false)
  // Si algo falla después de apartarlo, sigue en la lista para reintentar
  const [apartadoId, setApartadoId] = useState(null)
  const intento = useRef({ firma: null, clave: null })

  const consultar = useCallback(async (signal) => {
    const [estudiantes, alquileres, casilleros, metodos, configuracion, estantes] = await Promise.all(
      [listarEstudiantes, listarAlquileres, listarCasilleros, listarMetodosPago, obtenerConfiguracion, listarEstantes].map((f) => f(signal)),
    )
    return {
      estudiantes,
      ocupados: new Map(alquileres.filter(esVigente).map((a) => [a.idEstudiante, a.numeroCasillero])),
      casilleros,
      metodos: metodos.filter((m) => m.activo),
      configuracion,
      estantes,
    }
  }, [])
  const { datos, error, recargar } = useDatos(consultar)

  if (!datos && error) {
    return (
      <Aviso titulo="No se pudo preparar el alquiler" texto={error.message}>
        <Boton onClick={recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (!datos) return <div role="status" aria-label="Cargando" className="mx-auto h-96 max-w-4xl animate-pulse rounded-xl bg-borde" />

  const libres = datos.casilleros.filter(
    (c) => c.estado === 'LIBRE' || (c.estado === 'BLOQUEADO' && c.idCasillero === apartadoId),
  )
  const casillero = libres.find((c) => String(c.idCasillero) === casilleroId)
  const metodo = datos.metodos.find((m) => m.idMetodoPago === metodoId) ?? datos.metodos.at(-1)
  const total = casillero && casillero.precioMensual + datos.configuracion.precioCandado

  async function cobrar() {
    const firma = `${estudiante.idEstudiante}|${casilleroId}|${metodo.idMetodoPago}`
    if (intento.current.firma !== firma) intento.current = { firma, clave: nuevaClave() }
    setEnviando(true)
    try {
      const bloqueo = await bloquearCasillero(casillero.idCasillero, estudiante.idEstudiante)
      setApartadoId(casillero.idCasillero)
      if (bloqueo.totalInicial !== total) {
        await recargar()
        throw new Error(`El precio cambió: ahora son ${bolivianos(bloqueo.totalInicial)}. Revisa y cobra de nuevo`)
      }
      const alquiler = await crearAlquiler(
        { idCasillero: casillero.idCasillero, idMetodoPago: metodo.idMetodoPago, idEstudiante: estudiante.idEstudiante },
        intento.current.clave,
      )
      toast.success(`Casillero ${alquiler.numeroCasillero} alquilado. Entrega el candado`)
      navegar(`/alquileres/${alquiler.idAlquiler}`, { replace: true })
    } catch (fallo) {
      toast.error(fallo.message)
      recargar()
      setEnviando(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/alquileres" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 font-medium text-petroleo">
        <ArrowLeft size={18} aria-hidden />
        Alquileres
      </Link>
      <h1 className="mt-1 mb-6 text-2xl font-bold">Alquilar en caja</h1>

      <div className="space-y-8">
        <ElegirEstudiante
          estudiantes={datos.estudiantes}
          ocupados={datos.ocupados}
          elegido={estudiante}
          alElegir={setEstudiante}
          alCrear={recargar}
          disabled={enviando}
        />

        {libres.length === 0 ? (
          <p>No hay casilleros libres.</p>
        ) : (
          <Selector
            etiqueta="Casillero"
            value={casillero ? casilleroId : ''}
            onChange={(e) => setCasilleroId(e.target.value)}
            disabled={enviando}
            className="max-w-md"
          >
            <option value="">Elige uno libre</option>
            {datos.estantes.map((e) => (
              <optgroup key={e.idEstante} label={`Estante ${e.codigo}, ${e.zona}, ${bolivianos(e.precioMensual)}`}>
                {libres
                  .filter((c) => c.idEstante === e.idEstante)
                  .map((c) => (
                    <option key={c.idCasillero} value={c.idCasillero}>
                      {c.numero}, estante {e.codigo}, {bolivianos(c.precioMensual)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Selector>
        )}

        {datos.metodos.length === 0 ? (
          <p>No hay métodos de pago activos. Activa uno en Ajustes.</p>
        ) : (
          <ElegirMetodo metodos={datos.metodos} elegido={metodo} alElegir={setMetodoId} disabled={enviando} titulo="¿Cómo paga?" />
        )}

        {estudiante && casillero && metodo && (
          <section className={PANEL}>
            <dl className="space-y-2 tabular-nums">
              {[
                ['Primer mes', casillero.precioMensual],
                ['Candado', datos.configuracion.precioCandado],
              ].map(([texto, valor]) => (
                <div key={texto} className="flex justify-between gap-4">
                  <dt>{texto}</dt>
                  <dd>{bolivianos(valor)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-borde pt-3 text-lg font-bold">
                <dt>Total</dt>
                <dd>{bolivianos(total)}</dd>
              </div>
            </dl>
            <p className="mt-4">
              Al cobrar, el casillero {casillero.numero} queda a nombre de {estudiante.nombres} {estudiante.paterno} y el
              candado se registra como entregado.
            </p>
            <Boton onClick={cobrar} cargando={enviando} className="mt-4 w-full sm:w-auto">
              Cobrar {bolivianos(total)} y entregar candado
            </Boton>
          </section>
        )}
      </div>
    </div>
  )
}

function ElegirEstudiante({ estudiantes, ocupados, elegido, alElegir, alCrear, disabled }) {
  const [texto, setTexto] = useState('')
  const [registrando, setRegistrando] = useState(false)

  if (elegido) {
    return (
      <section className={`${PANEL} flex flex-wrap items-center justify-between gap-3`}>
        <div className="min-w-0">
          <h2 className="font-semibold break-words">
            {elegido.nombres} {elegido.paterno} {elegido.materno}
          </h2>
          <p className="text-tinta-suave">Registro {elegido.registro}</p>
        </div>
        <Boton variante="secundario" onClick={() => alElegir(null)} disabled={disabled}>
          Cambiar
        </Boton>
      </section>
    )
  }
  if (registrando) {
    return (
      <section className={PANEL}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Registrar estudiante</h2>
          <button type="button" onClick={() => setRegistrando(false)} className={`min-h-11 ${ENLACE}`}>
            Buscar uno existente
          </button>
        </div>
        <FormularioEstudiante
          textoBoton="Registrar estudiante"
          alCrear={(nuevo) => {
            toast.success('Estudiante registrado')
            alElegir(nuevo)
            alCrear()
          }}
        />
      </section>
    )
  }

  const buscado = sinTildes(texto.trim())
  const hallados = buscado
    ? estudiantes.filter((e) => sinTildes(`${e.nombres} ${e.paterno} ${e.materno ?? ''} ${e.registro}`).includes(buscado))
    : []
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="font-semibold">Estudiante</h2>
        <button type="button" onClick={() => setRegistrando(true)} className={`min-h-11 ${ENLACE}`}>
          Registrar uno nuevo
        </button>
      </div>
      <Buscador etiqueta="Nombre o registro universitario" value={texto} onChange={(e) => setTexto(e.target.value)} />
      {buscado && hallados.length === 0 && <p className="mt-3 text-tinta-suave">Nadie coincide con la búsqueda.</p>}
      {hallados.length > 0 && (
        <ul className={`mt-3 ${LISTA}`}>
          {hallados.slice(0, MAX_RESULTADOS).map((e) => (
            <li key={e.idEstudiante} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {e.nombres} {e.paterno} {e.materno}
                </p>
                <p className="text-sm text-tinta-suave">Registro {e.registro}</p>
              </div>
              {ocupados.has(e.idEstudiante) ? (
                <p className="shrink-0 text-sm text-tinta-suave">Ya tiene el {ocupados.get(e.idEstudiante)}</p>
              ) : (
                <Boton variante="secundario" className="shrink-0" onClick={() => alElegir(e)}>
                  Elegir
                </Boton>
              )}
            </li>
          ))}
          {hallados.length > MAX_RESULTADOS && (
            <li className="py-3 text-sm text-tinta-suave">Hay {hallados.length - MAX_RESULTADOS} más. Escribe algo más preciso.</li>
          )}
        </ul>
      )}
    </section>
  )
}
