import { LoaderCircle } from 'lucide-react'
import { claseBoton } from './estilos.js'

export default function Boton({ variante, cargando = false, disabled, className, children, type = 'button', ...resto }) {
  return (
    <button
      type={type}
      className={claseBoton(variante, className)}
      disabled={disabled || cargando}
      aria-busy={cargando}
      {...resto}
    >
      {cargando && <LoaderCircle size={18} className="animate-spin [animation-duration:600ms]" aria-hidden />}
      {children}
    </button>
  )
}
