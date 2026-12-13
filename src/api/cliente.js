import axios from 'axios'
import { cerrarSesion, obtenerSesion } from '../auth/sesion.js'

/** Error con el formato del backend: mensaje general y, si hay, un mensaje por campo. */
export class ErrorApi extends Error {
  constructor(estado, mensaje, errores = {}) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.estado = estado
    this.errores = errores
  }
}

/** Único punto de salida hacia el backend. Solo lo usan los archivos de esta carpeta. */
const cliente = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8081/api' })

cliente.interceptors.request.use((config) => {
  const token = obtenerSesion()?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Las funciones de la API devuelven directamente los datos y fallan siempre con ErrorApi
cliente.interceptors.response.use(
  (respuesta) => respuesta.data,
  (error) => {
    if (axios.isCancel(error)) throw error
    const { response, config } = error
    if (!response) {
      throw new ErrorApi(0, 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo')
    }

    // El token venció o dejó de servir. Solo si sigue siendo el mismo: pudo iniciar otra sesión mientras tanto
    const token = obtenerSesion()?.token
    if (response.status === 401 && token && config.headers.Authorization === `Bearer ${token}`) cerrarSesion()
    throw new ErrorApi(
      response.status,
      response.data?.mensaje ?? 'El servidor no pudo responder. Intenta de nuevo en un momento',
      response.data?.errores,
    )
  },
)

export default cliente
