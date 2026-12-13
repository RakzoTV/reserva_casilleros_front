import { Search } from 'lucide-react'

export default function Buscador({ etiqueta, ...resto }) {
  return (
    <label className="relative block">
      <span className="sr-only">{etiqueta}</span>
      <Search size={20} className="absolute top-3.5 left-3.5 text-tinta-suave" aria-hidden />
      <input
        type="search"
        placeholder={etiqueta}
        autoComplete="off"
        className="h-12 w-full rounded-lg border border-borde-fuerte bg-panel pr-3 pl-11 placeholder:text-tinta-suave"
        {...resto}
      />
    </label>
  )
}
