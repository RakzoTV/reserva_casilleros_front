import { useMemo, useState } from 'react'
import { listarPagos } from '../api/pagoApi.js'
import Buscador from '../comun/Buscador.jsx'
import Filtro from '../comun/Filtro.jsx'
import Listado from '../comun/Listado.jsx'
import { sinTildes } from '../comun/formato.js'
import { useDatos } from '../comun/useDatos.js'
import AnularPago from './AnularPago.jsx'
import FilaPago from './FilaPago.jsx'
import { idsIniciales } from './iniciales.js'

const ESTADOS = [
  ['', 'Todos'],
  ['CONFIRMADO', 'Pagados'],
  ['PENDIENTE', 'Pendientes'],
  ['ANULADO', 'Anulados'],
]

export default function PagosPage() {
  const consulta = useDatos(listarPagos, { cada: 15_000 })
  const [texto, setTexto] = useState('')
  const [estado, setEstado] = useState('')

  const iniciales = useMemo(() => idsIniciales(consulta.datos ?? []), [consulta.datos])
  const buscado = sinTildes(texto.trim())
  const pagos = (consulta.datos ?? []).filter(
    (p) =>
      (!estado || p.estado === estado) &&
      (sinTildes(`${p.nombres} ${p.paterno}`).includes(buscado) || String(p.numeroCasillero) === buscado),
  )

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-5 text-2xl font-bold">Pagos</h1>
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto]">
        <Buscador etiqueta="Nombre o número de casillero" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <Filtro etiqueta="Estado del pago" opciones={ESTADOS} valor={estado} alCambiar={setEstado} />
        </div>
      </div>
      <Listado consulta={consulta} items={pagos} vacio={texto || estado ? 'Ningún pago coincide con la búsqueda.' : 'Todavía no hay pagos.'}>
        {(p) => (
          <FilaPago key={p.idPago} pago={p} inicial={iniciales.has(p.idPago)} conEstudiante>
            <AnularPago pago={p} inicial={iniciales.has(p.idPago)} alAnular={consulta.recargar} />
          </FilaPago>
        )}
      </Listado>
    </div>
  )
}
