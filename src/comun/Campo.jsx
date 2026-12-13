import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

export default function Campo({ etiqueta, error, ayuda, opcional = false, type = 'text', className = '', ...resto }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const esPassword = type === 'password'
  const nota = error ?? ayuda

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {etiqueta}
        {opcional && <span className="font-normal text-tinta-suave"> (opcional)</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={esPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={nota ? `${id}-nota` : undefined}
          className={`h-12 w-full rounded-lg border bg-panel px-3.5 ${esPassword ? 'pr-13' : ''} ${
            error ? 'border-error' : 'border-borde-fuerte'
          }`}
          {...resto}
        />
        {esPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-tinta-suave hover:text-tinta"
          >
            {visible ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
          </button>
        )}
      </div>
      {nota && (
        <p id={`${id}-nota`} className={`mt-1.5 text-sm ${error ? 'font-medium text-error' : 'text-tinta-suave'}`}>
          {nota}
        </p>
      )}
    </div>
  )
}
