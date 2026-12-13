/** Opciones excluyentes: [[valor, texto], ...] */
export default function Filtro({ etiqueta, opciones, valor, alCambiar }) {
  return (
    <div role="group" aria-label={etiqueta} className="flex min-w-max rounded-lg border border-borde-fuerte bg-panel p-1">
      {opciones.map(([v, texto]) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === valor}
          onClick={() => alCambiar(v)}
          className="min-h-9.5 flex-1 rounded-md px-2 font-medium sm:px-3 whitespace-nowrap text-tinta-suave hover:text-tinta aria-pressed:bg-petroleo aria-pressed:text-white"
        >
          {texto}
        </button>
      ))}
    </div>
  )
}
