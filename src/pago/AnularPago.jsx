import { toast } from 'sonner'
import { anularPago } from '../api/pagoApi.js'
import ConMotivo from '../comun/ConMotivo.jsx'
import { bolivianos } from '../comun/formato.js'

/** CU-11. Anular el pago inicial cancela el alquiler. */
export default function AnularPago({ pago, inicial, alAnular }) {
  if (pago.estado === 'ANULADO') return null

  async function anular(motivo) {
    await anularPago(pago.idPago, motivo)
    toast.success(inicial ? `Alquiler cancelado. El casillero ${pago.numeroCasillero} quedó libre` : 'Pago anulado')
    await alAnular()
  }

  const devolver = pago.estado === 'CONFIRMADO' ? ' Recuerda devolver el dinero en persona.' : ''
  return (
    <ConMotivo
      abrir="Anular"
      aviso={
        inicial
          ? `Se cancelará el alquiler con todos sus pagos y el casillero ${pago.numeroCasillero} quedará libre. Solo se puede si el candado no se entregó.${devolver}`
          : `Se anulará el pago de ${bolivianos(pago.monto)}, sin borrarlo, y se recalculará la deuda.${devolver}`
      }
      confirmar={inicial ? 'Anular y cancelar alquiler' : 'Anular pago'}
      alConfirmar={anular}
    />
  )
}
