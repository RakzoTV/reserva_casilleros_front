import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { iniciarSesion } from '../api/authApi.js'
import { ENLACE } from '../comun/estilos.js'
import FormularioEstudiante from './FormularioEstudiante.jsx'
import MarcoAcceso from './MarcoAcceso.jsx'
import { guardarSesion } from './sesion.js'

export default function RegistroPage() {
  const lugar = useLocation()
  const navegar = useNavigate()

  async function entrar(_, datos) {
    try {
      guardarSesion(await iniciarSesion(datos))
      toast.success('Tu cuenta está lista. Elige tu casillero')
    } catch {
      // La cuenta ya existe: repetir el registro daría "correo repetido"
      toast.success('Tu cuenta está lista. Inicia sesión')
      navegar('/entrar', { state: lugar.state })
    }
  }

  return (
    <MarcoAcceso titulo="Crea tu cuenta">
      <FormularioEstudiante textoBoton="Crear cuenta" alCrear={entrar} />
      <p className="mt-6 text-tinta-suave">
        ¿Ya tienes cuenta?{' '}
        <Link to="/entrar" state={lugar.state} className={ENLACE}>
          Inicia sesión
        </Link>
      </p>
    </MarcoAcceso>
  )
}
