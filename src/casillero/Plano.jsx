import { bolivianos } from '../comun/formato.js'
import { ALTO, ANCHO, LUGARES, PAREDES, ROTULOS, coloresDeZona } from './plano.js'

/** Vista desde arriba del piso: se elige un estante para ver sus casilleros. */
export default function Plano({ estantes, libres, elegido, alElegir }) {
  const colores = coloresDeZona(estantes)
  const zonas = [...new Map(estantes.map((e) => [e.idZona, e])).values()]

  const boton = (e, clase, estilo) => {
    const n = libres.get(e.idEstante) ?? 0
    return (
      <button
        key={e.codigo}
        type="button"
        className={clase}
        style={{ '--zona': colores[e.idZona], ...estilo }}
        aria-pressed={e === elegido}
        aria-label={`Estante ${e.codigo}, zona ${e.zona}, ${n} ${n === 1 ? 'libre' : 'libres'}`}
        onClick={() => alElegir(e)}
      >
        <span className="text-center">
          <span className="block text-lg leading-none font-bold">{e.codigo}</span>
          <span className="mt-0.5 block text-xs leading-none font-medium tabular-nums">{n === 0 ? 'lleno' : `${n} libres`}</span>
        </span>
      </button>
    )
  }

  return (
    <div>
      <div className="relative mx-auto w-full max-w-sm" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}>
        <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="absolute inset-0 size-full" aria-hidden>
          <g fill="none" stroke="var(--color-tinta)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            {PAREDES.map((puntos) => (
              <polyline key={puntos} points={puntos} />
            ))}
          </g>
          {ROTULOS.map(({ texto, x, y, giro }) => (
            <text
              key={texto}
              transform={`translate(${x} ${y}) rotate(${giro})`}
              textAnchor="middle"
              fontSize="21"
              fontWeight="600"
              fill="var(--color-tinta-suave)"
            >
              {texto}
            </text>
          ))}
        </svg>
        {estantes
          .filter((e) => LUGARES[e.codigo])
          .map((e) => {
            const { x, y, ancho, alto } = LUGARES[e.codigo]
            return boton(e, 'estante', {
              left: `${(x / ANCHO) * 100}%`,
              top: `${(y / ALTO) * 100}%`,
              width: `${(ancho / ANCHO) * 100}%`,
              height: `${(alto / ALTO) * 100}%`,
            })
          })}
      </div>

      <ul className="mx-auto mt-5 max-w-sm space-y-1.5">
        {zonas.map((z) => (
          <li key={z.idZona} className="flex items-center gap-2.5">
            <span className="estante static! size-5 rounded-sm!" style={{ '--zona': colores[z.idZona] }} aria-hidden />
            {z.zona}
            <span className="ml-auto font-medium tabular-nums">{bolivianos(z.precioMensual)} al mes</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
