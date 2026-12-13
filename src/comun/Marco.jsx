import { Banknote, KeyRound, LayoutGrid, LockKeyhole, LogOut, ReceiptText, Settings } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { cerrarSesion, useSesion } from '../auth/sesion.js'

const MAPA = { a: '/', texto: 'Casilleros', Icono: LayoutGrid, exacto: true }
const ENLACES_ESTUDIANTE = [MAPA, { a: '/mi-casillero', texto: 'Mi casillero', Icono: KeyRound }]
const ENLACES_ADMIN = [
  MAPA,
  { a: '/caja', texto: 'Caja', Icono: Banknote },
  { a: '/alquileres', texto: 'Alquileres', Icono: KeyRound },
  { a: '/pagos', texto: 'Pagos', Icono: ReceiptText },
  { a: '/ajustes', texto: 'Ajustes', Icono: Settings },
]

/** Cabecera común. En el celular la navegación baja al alcance del pulgar. */
export default function Marco() {
  const { usuario, esAdmin } = useSesion()
  const enlaces = esAdmin ? ENLACES_ADMIN : ENLACES_ESTUDIANTE

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <header className="sobre-petroleo bg-petroleo pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <LockKeyhole size={22} className="text-laton" aria-hidden />
            Casilleros
          </Link>
          <nav aria-label="Principal" className="hidden h-full gap-1 md:flex">
            {enlaces.map(({ a, texto, exacto }) => (
              <NavLink
                key={a}
                to={a}
                end={exacto}
                className="my-3 flex items-center rounded-lg px-3.5 font-medium text-petroleo-claro hover:text-white aria-[current=page]:bg-petroleo-hondo aria-[current=page]:text-white"
              >
                {texto}
              </NavLink>
            ))}
          </nav>
          <p className="ml-auto min-w-0 truncate text-petroleo-claro md:max-lg:invisible">{usuario.nombres}</p>
          <button
            type="button"
            onClick={cerrarSesion}
            className="-mr-2 flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 font-medium hover:text-laton"
          >
            <LogOut size={20} aria-hidden />
            Salir
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-borde bg-panel pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {enlaces.map(({ a, texto, Icono, exacto }) => (
          <NavLink
            key={a}
            to={a}
            end={exacto}
            className="flex h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-medium text-tinta-suave aria-[current=page]:font-semibold aria-[current=page]:text-petroleo"
          >
            <Icono size={22} aria-hidden />
            {texto}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
