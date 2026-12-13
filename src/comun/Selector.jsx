import { useId } from 'react'

export default function Selector({ etiqueta, className = '', children, ...resto }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {etiqueta}
      </label>
      <select id={id} className="h-12 w-full rounded-lg border border-borde-fuerte bg-panel px-3" {...resto}>
        {children}
      </select>
    </div>
  )
}
