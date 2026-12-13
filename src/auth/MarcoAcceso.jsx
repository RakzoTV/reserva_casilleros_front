import { LockKeyhole } from 'lucide-react'
import Puerta from '../casillero/Puerta.jsx'

const PUERTAS = ['OCUPADO', 'LIBRE', 'LIBRE', 'OCUPADO', 'LIBRE', 'RESERVADO', 'LIBRE', 'LIBRE', 'OCUPADO', 'LIBRE', 'OCUPADO', 'LIBRE']
const ABIERTA = 6

/** Registro y login: una fila de casilleros acompaña al formulario. */
export default function MarcoAcceso({ titulo, children }) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[2fr_3fr]">
      <div className="bg-petroleo px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-5 text-white sm:px-8 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <p className="flex items-center gap-2 text-xl font-bold">
          <LockKeyhole size={22} className="text-laton" aria-hidden />
          Casilleros
        </p>
        <div className="mt-5 grid grid-cols-6 gap-2 lg:mx-auto lg:w-full lg:max-w-sm lg:grid-cols-4 lg:gap-3" aria-hidden>
          {PUERTAS.map((estado, i) => (
            <div
              key={i}
              className={`casillero ${i >= 6 ? 'max-lg:hidden' : ''}`}
              data-estado={estado}
              data-elegido={i === ABIERTA}
            >
              <Puerta numero={i + 1} estado={estado} />
            </div>
          ))}
        </div>
        <p className="hidden max-w-xs text-lg text-petroleo-claro lg:block">
          Elige tu casillero en el mapa, paga y recoge tu candado con un código.
        </p>
      </div>
      <main className="flex flex-1 justify-center px-4 py-8 sm:px-8 lg:items-center">
        <div className="w-full max-w-md">
          <h1 className="mb-6 text-3xl font-bold">{titulo}</h1>
          {children}
        </div>
      </main>
    </div>
  )
}
