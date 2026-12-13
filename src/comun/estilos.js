const BOTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-center font-semibold ' +
  'transition-[transform,background-color] duration-150 ease-salida active:scale-[0.97] ' +
  'disabled:pointer-events-none disabled:opacity-60'

const VARIANTES = {
  primario: 'bg-laton text-tinta hover:bg-laton-fuerte',
  secundario: 'border border-borde-fuerte bg-panel text-tinta hover:bg-fondo',
  peligro: 'bg-error text-white hover:bg-error-fuerte',
}

export const PANEL = 'rounded-xl border border-borde bg-panel p-5'
export const LISTA = 'divide-y divide-borde rounded-xl border border-borde bg-panel px-5'
export const ENLACE = 'font-semibold text-petroleo underline underline-offset-4'

/** Misma apariencia para <button> y <Link>. */
export function claseBoton(variante = 'primario', extra = '') {
  return `${BOTON} ${VARIANTES[variante]} ${extra}`
}
