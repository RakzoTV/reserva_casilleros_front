import { Banknote, QrCode } from 'lucide-react'

export default function ElegirMetodo({ metodos, elegido, alElegir, disabled, titulo = '¿Cómo quieres pagar?' }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-3 font-semibold">{titulo}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {metodos.map((m) => {
          const Icono = m.requiereConfirmacion ? Banknote : QrCode
          const activo = m.idMetodoPago === elegido.idMetodoPago
          return (
            <label
              key={m.idMetodoPago}
              className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-petroleo ${
                activo ? 'border-petroleo bg-petroleo/6' : 'border-borde bg-panel'
              }`}
            >
              <Icono size={24} className="shrink-0 text-petroleo" aria-hidden />
              <span className="flex-1 font-semibold">{m.requiereConfirmacion ? `${m.nombre}, en caja` : m.nombre}</span>
              <input
                type="radio"
                name="metodo"
                checked={activo}
                onChange={() => alElegir(m.idMetodoPago)}
                className="size-5 outline-none"
              />
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
