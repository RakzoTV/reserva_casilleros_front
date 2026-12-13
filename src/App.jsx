import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import AjustesPage from './ajustes/AjustesPage.jsx'
import AlquilarPage from './alquiler/AlquilarPage.jsx'
import AlquilerPage from './alquiler/AlquilerPage.jsx'
import AlquileresPage from './alquiler/AlquileresPage.jsx'
import MiCasilleroPage from './alquiler/MiCasilleroPage.jsx'
import NuevoAlquilerPage from './alquiler/NuevoAlquilerPage.jsx'
import LoginPage from './auth/LoginPage.jsx'
import RegistroPage from './auth/RegistroPage.jsx'
import { RequiereSesion, SoloAdmin, SoloEstudiante, SoloSinSesion } from './auth/Rutas.jsx'
import MapaPage from './casillero/MapaPage.jsx'
import Marco from './comun/Marco.jsx'
import CajaPage from './pago/CajaPage.jsx'
import PagosPage from './pago/PagosPage.jsx'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<SoloSinSesion />}>
          <Route path="/entrar" element={<LoginPage />} />
          <Route path="/registro" element={<RegistroPage />} />
        </Route>
        <Route element={<RequiereSesion />}>
          <Route element={<Marco />}>
            <Route index element={<MapaPage />} />
            <Route element={<SoloEstudiante />}>
              <Route path="/alquilar/:id" element={<AlquilarPage />} />
              <Route path="/mi-casillero" element={<MiCasilleroPage />} />
            </Route>
            <Route element={<SoloAdmin />}>
              <Route path="/caja" element={<CajaPage />} />
              <Route path="/alquileres" element={<AlquileresPage />} />
              <Route path="/alquileres/nuevo" element={<NuevoAlquilerPage />} />
              <Route path="/alquileres/:id" element={<AlquilerPage />} />
              <Route path="/pagos" element={<PagosPage />} />
              <Route path="/ajustes" element={<AjustesPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-center" richColors toastOptions={{ style: { fontFamily: 'inherit', fontSize: '0.95rem' } }} />
    </>
  )
}
