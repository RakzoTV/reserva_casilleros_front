import { bolivianos } from '../comun/formato.js'
import { ESTADOS } from './estados.js'
import Puerta from './Puerta.jsx'

const LEYENDA = [
  ['LIBRE', 'Libre', 'bg-libre'],
  ['RESERVADO', 'Apartado', 'bg-apartado'],
  ['OCUPADO', 'Ocupado', 'bg-ocupado'],
  ['INHABILITADO', 'Fuera de servicio', 'border border-dashed border-borde-fuerte'],
]

/** El estante visto de frente. Si no entra a lo ancho, se desplaza de costado como un mueble largo. */
export default function Estante({ estante, casilleros, elegidoId, alElegir }) {
  return (
    <section aria-labelledby="titulo-estante">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h2 id="titulo-estante" className="text-xl font-bold">
          Estante {estante.codigo}
        </h2>
        <p>
          {estante.zona}, <span className="font-medium tabular-nums">{bolivianos(estante.precioMensual)} al mes</span>
        </p>
      </div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {LEYENDA.map(([estado, texto, color]) => {
          const { Icono } = ESTADOS[estado]
          return (
            <li key={estado} className="flex items-center gap-2">
              <span className={`grid size-5 place-items-center rounded-sm ${color}`} aria-hidden>
                {Icono && <Icono size={11} strokeWidth={2.75} />}
              </span>
              {texto}
            </li>
          )
        })}
      </ul>

      <div className="-mx-4 overflow-x-auto overscroll-x-contain sm:-mx-6 lg:mx-0">
        <div className="w-max min-w-full px-4 py-2 sm:px-6 lg:px-2">
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${estante.columnas}, minmax(3.25rem, 1fr))` }}
          >
            {casilleros.map((c) => (
              <button
                key={c.idCasillero}
                type="button"
                className="casillero"
                style={{ gridRow: c.fila ?? undefined, gridColumn: c.columna ?? undefined }}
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
        </div>
      </div>
    </section>
  )
}
