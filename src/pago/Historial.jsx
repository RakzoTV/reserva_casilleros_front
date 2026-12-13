import { LISTA } from '../comun/estilos.js'
import FilaPago from './FilaPago.jsx'
import { idsIniciales } from './iniciales.js'

/** Pagos del más reciente al más antiguo (CU-08). `accion(pago, inicial)` agrega controles a cada fila. */
export default function Historial({ titulo = 'Tus pagos', pagos, accion }) {
  const iniciales = idsIniciales(pagos)
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{titulo}</h2>
      <ul className={LISTA}>
        {pagos.map((p) => (
          <FilaPago key={p.idPago} pago={p} inicial={iniciales.has(p.idPago)}>
            {accion?.(p, iniciales.has(p.idPago))}
          </FilaPago>
        ))}
      </ul>
    </section>
  )
}
