import { useState } from 'react'
import Aviso from './Aviso.jsx'
import Boton from './Boton.jsx'
import { LISTA } from './estilos.js'

const POR_PAGINA = 30

/** Estados comunes de un listado del admin: cargando, error, vacío y "ver más". */
export default function Listado({ consulta, items, vacio, children }) {
  const [visibles, setVisibles] = useState(POR_PAGINA)

  if (!consulta.datos && consulta.error) {
    return (
      <Aviso titulo="No se pudo cargar la lista" texto={consulta.error.message}>
        <Boton onClick={consulta.recargar}>Reintentar</Boton>
      </Aviso>
    )
  }
  if (!consulta.datos) return <div role="status" aria-label="Cargando" className="h-72 animate-pulse rounded-xl bg-borde" />
  if (items.length === 0) return <p className="py-10 text-center text-tinta-suave">{vacio}</p>
  return (
    <>
      <ul className={LISTA}>{items.slice(0, visibles).map(children)}</ul>
      {items.length > visibles && (
        <div className="mt-4 text-center">
          <Boton variante="secundario" onClick={() => setVisibles(visibles + POR_PAGINA)}>
            Ver más ({items.length - visibles})
          </Boton>
        </div>
      )}
    </>
  )
}
