import { useCallback, useEffect, useState } from 'react'

/**
 * Lee datos con una función de la carpeta api, que recibe la señal para cancelar: useDatos(listarCasilleros).
 * Si la función se crea en el componente, debe ir en useCallback. Con `cada` (ms) la vuelve a leer mientras la pestaña esté visible.
 * Si una recarga falla, conserva los datos anteriores.
 */
export function useDatos(consulta, { cada } = {}) {
  const [estado, setEstado] = useState({ datos: null, error: null, cargando: true })

  const cargar = useCallback(
    async (signal) => {
      try {
        const datos = await consulta(signal)
        setEstado({ datos, error: null, cargando: false })
      } catch (error) {
        if (signal?.aborted) return
        setEstado((previo) => ({ ...previo, error, cargando: false }))
      }
    },
    [consulta],
  )

  useEffect(() => {
    const control = new AbortController()
    cargar(control.signal)
    const refrescar = () => {
      if (!document.hidden) cargar(control.signal)
    }
    const reloj = cada && setInterval(refrescar, cada)
    if (cada) document.addEventListener('visibilitychange', refrescar)
    return () => {
      control.abort()
      clearInterval(reloj)
      document.removeEventListener('visibilitychange', refrescar)
    }
  }, [cargar, cada])

  return { ...estado, recargar: () => cargar() }
}
