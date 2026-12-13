import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { listarAlquileres } from '../api/alquilerApi.js'
import Buscador from '../comun/Buscador.jsx'
import { claseBoton } from '../comun/estilos.js'
import Filtro from '../comun/Filtro.jsx'
import { diaCompleto, sinTildes } from '../comun/formato.js'
import Listado from '../comun/Listado.jsx'
import { useDatos } from '../comun/useDatos.js'
import { ESTADO_ALQUILER, esVigente } from './estados.js'

export default function AlquileresPage() {
  const consulta = useDatos(listarAlquileres, { cada: 15_000 })
  const [texto, setTexto] = useState('')
  const [cuales, setCuales] = useState('vigentes')

  const buscado = sinTildes(texto.trim())
  const alquileres = (consulta.datos ?? []).filter(
    (a) =>
      (cuales === 'todos' || esVigente(a)) &&
      (sinTildes(`${a.nombres} ${a.paterno} ${a.registro}`).includes(buscado) || String(a.numeroCasillero) === buscado),
  )

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Alquileres</h1>
        <Link to="/alquileres/nuevo" className={claseBoton()}>
          Alquilar en caja
        </Link>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]">
        <Buscador etiqueta="Nombre, registro o casillero" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <Filtro
          etiqueta="Qué alquileres mostrar"
          opciones={[
            ['vigentes', 'Vigentes'],
            ['todos', 'Todos'],
          ]}
          valor={cuales}
          alCambiar={setCuales}
        />
      </div>
      <Listado
        consulta={consulta}
        items={alquileres}
        vacio={texto ? 'Ningún alquiler coincide con la búsqueda.' : 'Todavía no hay alquileres.'}
      >
        {(a) => (
          <li key={a.idAlquiler}>
            <Link to={`/alquileres/${a.idAlquiler}`} className="-mx-5 flex items-center gap-4 px-5 py-3.5 hover:bg-fondo">
              <span className="w-9 shrink-0 text-center text-xl font-bold tabular-nums">{a.numeroCasillero}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium break-words">
                  {a.nombres} {a.paterno}
                </span>
                <span className="block text-sm text-tinta-suave">
                  {ESTADO_ALQUILER[a.estado]}
                  {a.fechaInicio && `, desde el ${diaCompleto(a.fechaInicio)}`}
                  {a.estado === 'ACTIVO' && !a.candadoEntregado && '. Falta entregar el candado'}
                </span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-tinta-suave" aria-hidden />
            </Link>
          </li>
        )}
      </Listado>
    </div>
  )
}
