import { ESTADOS } from './estados.js'

/** Dibujo de la puerta. Va dentro de un elemento con la clase "casillero" y su data-estado. */
export default function Puerta({ numero, estado }) {
  const { Icono } = ESTADOS[estado]
  return (
    <span className="casillero-puerta">
      <span className="casillero-rejilla" />
      <span className="text-lg leading-none font-bold tabular-nums">{numero}</span>
      <span className="grid h-4 place-items-center">
        {Icono ? <Icono size={14} strokeWidth={2.5} /> : <span className="h-2.5 w-1 rounded-full bg-current opacity-70" />}
      </span>
    </span>
  )
}
